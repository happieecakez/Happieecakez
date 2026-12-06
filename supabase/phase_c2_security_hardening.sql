-- ==============================================================================
-- HAPPIEE-CAKEZ — PHASE C2/C2A SUPABASE DATABASE SECURITY HARDENING
-- ==============================================================================
-- Purpose:
--   1. Harden schema `public` privileges (preserve USAGE, revoke CREATE from
--      PUBLIC, anon, and authenticated; do not modify unrelated schemas).
--   2. Replace over-broad `GRANT ALL` and `IN SCHEMA public`
--      `ALTER DEFAULT PRIVILEGES` with least-privilege explicit grants
--      (without modifying global default ACLs across unrelated schemas).
--   3. Revoke direct `anon` / `authenticated` INSERT on `public.enquiries` so
--      all enquiry submissions must pass through the rate-limited, Zod-validated
--      Next.js `/api/enquiries` endpoint (which uses `service_role`).
--   4. Preserve `INSERT`-only on `public.analytics_events` for `anon, authenticated`
--      because `lib/analytics/events.ts` (`recordServerEvent`) currently uses
--      `getSupabaseClient()` (anon key).
--   5. Harden `public.set_updated_at()` from `SECURITY DEFINER` (mutable
--      search_path and implicit timezone cast) to `SECURITY INVOKER` with
--      `SET search_path = pg_catalog` and `pg_catalog.now()`.
--   6. Restrict `happiee-media` Storage bucket to 5 MB (`5242880` bytes) and
--      raster MIME types only (removing `image/svg+xml`).
--
-- Operational Requirement (Future `public` Functions):
--   - PostgreSQL's built-in global default grants `EXECUTE` on newly created
--     functions to `PUBLIC` unless overridden. Because this script intentionally
--     does NOT modify global default privileges or unrelated schemas (`auth`,
--     `storage`, `extensions`, `realtime`, etc.), any future function created in
--     `public` (especially by a role other than `postgres`) MUST explicitly
--     review and restrict `EXECUTE` privileges (`REVOKE ALL ... FROM PUBLIC`).
--
-- Safety & Execution:
--   - PREPARATION ONLY: Review carefully before running in Supabase SQL Editor.
--   - Does NOT drop tables, truncate data, reset schemas, or touch `product_variants`
--     (which Phase C1 confirmed is not present in the live database).
--   - Wrapped in an explicit transaction (`BEGIN` ... `COMMIT`) for Steps 2–6;
--     `NOTIFY pgrst` and read-only verification queries run after `COMMIT`.
--   - Must be executed as `postgres` (or a role holding `postgres` membership)
--     in Supabase Dashboard -> SQL Editor.
-- ==============================================================================

-- ==============================================================================
-- 1. PREFLIGHT CHECKS (Execution Role, Object Ownership, Tables, Function, Bucket)
-- ==============================================================================
DO $$
DECLARE
  exec_role TEXT := current_user;
  missing_tables TEXT[];
  unexpected_owners TEXT[];
  rls_disabled_tables TEXT[];
  tbl TEXT;
  tbl_owner TEXT;
  tbl_rls BOOLEAN;
  fn_oid OID;
  fn_owner TEXT;
  fn_ret REGTYPE;
  storefront_tables TEXT[] := ARRAY[
    'categories',
    'products',
    'offers',
    'offer_products',
    'media',
    'homepage_settings',
    'site_settings',
    'customization_styles',
    'customization_flavours',
    'customization_toppings'
  ];
  expected_tables TEXT[] := ARRAY[
    'categories',
    'products',
    'offers',
    'offer_products',
    'enquiries',
    'media',
    'homepage_settings',
    'site_settings',
    'audit_logs',
    'analytics_events',
    'customization_styles',
    'customization_flavours',
    'customization_toppings'
  ];
BEGIN
  -- 1.1 Verify execution role is `postgres` (or member of `postgres`)
  IF exec_role <> 'postgres' AND NOT pg_has_role(exec_role, 'postgres', 'MEMBER') THEN
    RAISE EXCEPTION 'Preflight failed: current_user (%) must be "postgres" (or a member of "postgres") to alter default privileges and storage.buckets.', exec_role;
  END IF;

  -- 1.2 Verify expected Supabase roles exist
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    RAISE EXCEPTION 'Preflight failed: role "anon" does not exist.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    RAISE EXCEPTION 'Preflight failed: role "authenticated" does not exist.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    RAISE EXCEPTION 'Preflight failed: role "service_role" does not exist.';
  END IF;

  -- 1.3 Verify expected public tables exist and are owned by `postgres` (or current_user)
  FOREACH tbl IN ARRAY expected_tables LOOP
    IF to_regclass(format('public.%I', tbl)) IS NULL THEN
      missing_tables := array_append(missing_tables, tbl);
    ELSE
      SELECT tableowner INTO tbl_owner
      FROM pg_tables
      WHERE schemaname = 'public' AND tablename = tbl;

      IF tbl_owner IS DISTINCT FROM 'postgres' AND tbl_owner IS DISTINCT FROM exec_role THEN
        unexpected_owners := array_append(unexpected_owners, format('%s (owner=%s)', tbl, COALESCE(tbl_owner, 'unknown')));
      END IF;
    END IF;
  END LOOP;

  IF array_length(missing_tables, 1) IS NOT NULL THEN
    RAISE EXCEPTION 'Preflight failed: missing expected public tables: %', array_to_string(missing_tables, ', ');
  END IF;

  IF array_length(unexpected_owners, 1) IS NOT NULL THEN
    RAISE EXCEPTION 'Preflight failed: unexpected table ownership on: %', array_to_string(unexpected_owners, ', ');
  END IF;

  -- 1.4 Verify exact trigger function signature `public.set_updated_at()` exists and check ownership
  fn_oid := to_regprocedure('public.set_updated_at()');
  IF fn_oid IS NULL THEN
    RAISE EXCEPTION 'Preflight failed: exact function signature public.set_updated_at() not found.';
  END IF;

  SELECT pg_get_userbyid(p.proowner), p.prorettype
  INTO fn_owner, fn_ret
  FROM pg_proc p
  WHERE p.oid = fn_oid;

  IF fn_ret IS DISTINCT FROM 'pg_catalog.trigger'::regtype THEN
    RAISE EXCEPTION 'Preflight failed: public.set_updated_at() has unexpected return type (%).', fn_ret;
  END IF;
  IF fn_owner IS DISTINCT FROM 'postgres' AND fn_owner IS DISTINCT FROM exec_role THEN
    RAISE EXCEPTION 'Preflight failed: public.set_updated_at() has unexpected owner (%).', fn_owner;
  END IF;

  -- 1.5 Verify target storage bucket exists
  IF NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'happiee-media') THEN
    RAISE EXCEPTION 'Preflight failed: storage bucket "happiee-media" not found.';
  END IF;

  -- 1.6 Verify relrowsecurity = true for all 10 storefront tables before BEGIN
  FOREACH tbl IN ARRAY storefront_tables LOOP
    SELECT c.relrowsecurity INTO tbl_rls
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = tbl AND c.relkind = 'r';

    IF tbl_rls IS DISTINCT FROM true THEN
      rls_disabled_tables := array_append(rls_disabled_tables, tbl);
    END IF;
  END LOOP;

  IF array_length(rls_disabled_tables, 1) IS NOT NULL THEN
    RAISE EXCEPTION 'Preflight failed: RLS (relrowsecurity = true) is disabled on storefront table(s): %', array_to_string(rls_disabled_tables, ', ');
  END IF;
END
$$;

BEGIN;

-- ==============================================================================
-- 2. SCHEMA `public` & LEAST-PRIVILEGE TABLE/SEQUENCE/DEFAULT PRIVILEGES
-- ==============================================================================
-- 2.1 Harden schema `public`: remove CREATE from PUBLIC, anon, authenticated;
--     preserve USAGE for PostgREST roles and full schema rights for postgres.
REVOKE ALL ON SCHEMA public FROM PUBLIC, anon, authenticated;
GRANT USAGE, CREATE ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 2.2 Revoke blanket privileges previously granted on existing public objects
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM PUBLIC, anon, authenticated;
REVOKE ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC, anon, authenticated;

-- 2.3 Revoke schema-specific default privileges for `postgres` in `public` ONLY.
--     (Global default privileges and defaults for `auth`, `storage`,
--      `extensions`, `realtime`, and other schemas are intentionally NOT
--      altered. Because PostgreSQL's built-in global default grants `EXECUTE`
--      on new functions to `PUBLIC`, any future function created in `public`
--      — especially by roles other than `postgres` — MUST have its `EXECUTE`
--      privileges explicitly reviewed and restricted at creation time.)
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON SEQUENCES FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM PUBLIC, anon, authenticated;

-- 2.4 Least-privilege `service_role` grants (only DML + sequence usage needed by
--     server stores and API routes; avoids unnecessary TRUNCATE/TRIGGER/routine grants)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.categories,
  public.products,
  public.offers,
  public.offer_products,
  public.enquiries,
  public.media,
  public.homepage_settings,
  public.site_settings,
  public.audit_logs,
  public.analytics_events,
  public.customization_styles,
  public.customization_flavours,
  public.customization_toppings
TO service_role;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- 2.5 Public storefront tables: SELECT-only for anon and authenticated
--     (Underlying RLS policies continue to filter active rows where configured)
GRANT SELECT ON TABLE
  public.categories,
  public.products,
  public.offers,
  public.offer_products,
  public.media,
  public.homepage_settings,
  public.site_settings,
  public.customization_styles,
  public.customization_flavours,
  public.customization_toppings
TO anon, authenticated;

-- Private tables: NO privileges for anon or authenticated on `audit_logs` or `enquiries`.

-- 2.6 Analytics events: preserve INSERT-only for anon & authenticated while
--     `lib/analytics/events.ts` (`recordServerEvent`) still uses `getSupabaseClient()`.
GRANT INSERT ON TABLE public.analytics_events TO anon, authenticated;

-- ==============================================================================
-- 3. ENQUIRY WRITE PROTECTION (Route all enquiries through /api/enquiries)
-- ==============================================================================
DROP POLICY IF EXISTS "Allow anonymous insert for enquiries" ON public.enquiries;

DROP POLICY IF EXISTS "Deny public select enquiries" ON public.enquiries;
CREATE POLICY "Deny public select enquiries"
  ON public.enquiries FOR SELECT TO anon, authenticated USING (false);

DROP POLICY IF EXISTS "Deny public update enquiries" ON public.enquiries;
CREATE POLICY "Deny public update enquiries"
  ON public.enquiries FOR UPDATE TO anon, authenticated USING (false);

DROP POLICY IF EXISTS "Deny public delete enquiries" ON public.enquiries;
CREATE POLICY "Deny public delete enquiries"
  ON public.enquiries FOR DELETE TO anon, authenticated USING (false);

DROP POLICY IF EXISTS "Allow service role all enquiries" ON public.enquiries;
CREATE POLICY "Allow service role all enquiries"
  ON public.enquiries FOR ALL TO service_role USING (true) WITH CHECK (true);

-- ==============================================================================
-- 4. ANALYTICS EVENTS RLS CHECK (Preserve INSERT for current app compatibility)
-- ==============================================================================
DROP POLICY IF EXISTS "Allow public insert analytics_events" ON public.analytics_events;
CREATE POLICY "Allow public insert analytics_events"
  ON public.analytics_events FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Deny public select analytics_events" ON public.analytics_events;
CREATE POLICY "Deny public select analytics_events"
  ON public.analytics_events FOR SELECT TO anon, authenticated
  USING (false);

-- ==============================================================================
-- 5. HARDEN public.set_updated_at() TRIGGER FUNCTION
-- ==============================================================================
-- Note: `updated_at` on products, offers, and media is TIMESTAMPTZ.
-- The original `TIMEZONE('utc'::text, NOW())` returned TIMESTAMP WITHOUT TIME ZONE,
-- causing an implicit session-timezone conversion when assigned to TIMESTAMPTZ.
-- Using `pg_catalog.now()` directly returns TIMESTAMPTZ in UTC without implicit
-- session-timezone conversion, preserving signature, return type, and triggers.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog
AS $$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_updated_at() TO postgres, service_role;

-- ==============================================================================
-- 6. HARDEN STORAGE BUCKET: happiee-media (5 MB limit, raster MIME types only)
-- ==============================================================================
UPDATE storage.buckets
SET
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
WHERE id = 'happiee-media';

COMMIT;

-- Reload PostgREST schema/privilege cache outside transaction
NOTIFY pgrst, 'reload schema';

-- ==============================================================================
-- 7. POST-CHANGE READ-ONLY VERIFICATION QUERIES
-- ==============================================================================
-- Run in Supabase SQL Editor after COMMIT. Queries against pg_roles,
-- pg_default_acl, pg_proc, and storage.buckets require SQL Editor privileges.

-- 7.1 Schema `public` privileges (verify CREATE=false and USAGE=true for anon/authenticated)
SELECT
  role_name,
  has_schema_privilege(role_name, 'public', 'USAGE') AS can_usage,
  has_schema_privilege(role_name, 'public', 'CREATE') AS can_create
FROM (VALUES ('public'), ('anon'), ('authenticated'), ('service_role'), ('postgres')) AS r(role_name);

-- 7.2 Global and schema-specific default privileges (`pg_default_acl`)
SELECT
  pg_get_userbyid(d.defaclrole) AS owner_role,
  COALESCE(n.nspname, '<GLOBAL>') AS schema_scope,
  CASE d.defaclobjtype
    WHEN 'r' THEN 'TABLE'
    WHEN 'S' THEN 'SEQUENCE'
    WHEN 'f' THEN 'FUNCTION'
    WHEN 'T' THEN 'TYPE'
    WHEN 'n' THEN 'SCHEMA'
    ELSE d.defaclobjtype::text
  END AS object_type,
  d.defaclacl AS acl
FROM pg_default_acl d
LEFT JOIN pg_namespace n ON n.oid = d.defaclnamespace
ORDER BY schema_scope, object_type;

-- 7.3 Table ownership & RLS status (`pg_tables`)
SELECT schemaname, tablename, tableowner, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 7.4 FORCE ROW LEVEL SECURITY check (`pg_class`)
SELECT
  n.nspname AS schema_name,
  c.relname AS table_name,
  c.relrowsecurity AS rls_enabled,
  c.relforcerowsecurity AS force_rls
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind = 'r'
ORDER BY c.relname;

-- 7.5 Active RLS policies (`pg_policies`)
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- 7.6 Table privileges (`information_schema.role_table_grants`)
SELECT grantee, table_name, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND grantee IN ('PUBLIC', 'anon', 'authenticated', 'service_role')
ORDER BY table_name, grantee, privilege_type;

-- 7.7 Routine / function privileges (`information_schema.role_routine_grants`)
SELECT grantee, routine_name, privilege_type
FROM information_schema.role_routine_grants
WHERE routine_schema = 'public'
  AND grantee IN ('PUBLIC', 'anon', 'authenticated', 'service_role')
ORDER BY routine_name, grantee, privilege_type;

-- 7.8 Role BYPASSRLS capabilities (`pg_roles`)
SELECT rolname, rolsuper, rolbypassrls
FROM pg_roles
WHERE rolname IN ('postgres', 'anon', 'authenticated', 'service_role')
ORDER BY rolname;

-- 7.9 Trigger function security & search_path (`pg_proc`)
SELECT
  n.nspname AS schema_name,
  p.proname AS function_name,
  p.prosecdef AS is_security_definer,
  p.proconfig AS function_config
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public' AND p.proname = 'set_updated_at';

-- 7.10 Storage bucket restrictions (`storage.buckets`)
SELECT id, name, public, file_size_limit, allowed_mime_types
FROM storage.buckets
WHERE id = 'happiee-media';

-- 7.11 Storage object policies (`pg_policies` on `storage.objects`)
SELECT policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'storage' AND tablename = 'objects'
ORDER BY policyname;
