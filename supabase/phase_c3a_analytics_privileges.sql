-- ==============================================================================
-- Phase C3A — Analytics Events Privilege Hardening (PREPARATION ONLY - REV 3)
-- Project: Happiee-Cakez
-- Target:  public.analytics_events ONLY
-- Purpose: Remove direct and inherited/PUBLIC `INSERT` privilege on
--          `public.analytics_events` from `anon`, `authenticated`, and `PUBLIC`
--          after migrating `recordServerEvent()` in `lib/analytics/events.ts`
--          to `getSupabaseServerClient()`.
--
-- Scope & Safety:
--   - Modifies ONLY table privileges on `public.analytics_events`.
--   - Does NOT modify RLS policies, application code, other tables, functions,
--     or unrelated schemas.
--   - Preserves `SELECT, INSERT, UPDATE, DELETE` on `public.analytics_events`
--     for `service_role`.
--   - Preserves RLS enabled on `public.analytics_events` and existing
--     `service_role` RLS policy.
--   - Run AFTER deploying the Phase C3A application code with
--     `SUPABASE_SERVICE_ROLE_KEY` configured in the server environment.
--
-- Future Cleanup Consideration (OUT OF SCOPE FOR PHASE C3A):
--   - The existing permissive RLS policy `"Allow public insert analytics_events"`
--     (`FOR INSERT TO anon, authenticated WITH CHECK (true)`) is intentionally
--     NOT modified or dropped in Phase C3A. Once `INSERT` privileges are
--     revoked from `anon`, `authenticated`, and `PUBLIC`, PostgreSQL blocks
--     direct inserts at the privilege layer before RLS evaluation. Remove that
--     legacy RLS policy in a dedicated future RLS cleanup phase for defense
--     in depth.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. PREFLIGHT DIAGNOSTICS & SAFETY CHECKS (Before BEGIN)
-- ------------------------------------------------------------------------------

-- 1.1 Inspect table ownership and RLS flags
-- Expected:
--   owner_name IN ('postgres', 'supabase_admin')
--   rls_enabled = true
SELECT
  n.nspname AS schema_name,
  c.relname AS table_name,
  pg_catalog.pg_get_userbyid(c.relowner) AS owner_name,
  c.relrowsecurity AS rls_enabled,
  c.relforcerowsecurity AS force_rls
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname = 'analytics_events'
  AND c.relkind = 'r';

-- 1.2 Inspect explicit table-level grants (including PUBLIC)
-- Expected:
--   `service_role` has SELECT, INSERT, UPDATE, DELETE.
--   `anon` / `authenticated` may have INSERT (to be revoked in Section 2).
--   No unexpected SELECT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER for anon, authenticated, or PUBLIC.
SELECT grantee, privilege_type, is_grantable
FROM information_schema.table_privileges
WHERE table_schema = 'public'
  AND table_name = 'analytics_events'
ORDER BY grantee, privilege_type;

-- 1.3 Inspect explicit column-level grants (including PUBLIC)
-- Expected:
--   0 rows for anon, authenticated, or PUBLIC.
SELECT grantee, column_name, privilege_type, is_grantable
FROM information_schema.column_privileges
WHERE table_schema = 'public'
  AND table_name = 'analytics_events'
ORDER BY grantee, column_name, privilege_type;

-- 1.4 Inspect effective permissions via has_table_privilege / has_any_column_privilege
--     (PostgreSQL evaluates PUBLIC grants and inherited role memberships automatically)
-- Expected:
--   `service_role`: true for SELECT, INSERT, UPDATE, DELETE.
--   `anon` / `authenticated`: false for SELECT, UPDATE, DELETE; INSERT may be true pre-change.
SELECT
  r.role_name,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'SELECT') AS eff_select,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'INSERT') AS eff_insert,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'UPDATE') AS eff_update,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'DELETE') AS eff_delete,
  pg_catalog.has_any_column_privilege(r.role_name, 'public.analytics_events', 'INSERT') AS eff_col_insert
FROM (VALUES ('anon'), ('authenticated'), ('service_role')) AS r(role_name);

-- 1.5 Inspect role memberships for anon, authenticated, and service_role
-- Expected:
--   `anon` and `authenticated` must NOT be members of `service_role`, `postgres`,
--   or any role with `rolsuper = true` or `rolbypassrls = true`.
SELECT
  m_role.rolname AS member_role,
  g_role.rolname AS granted_role,
  g_role.rolsuper AS granted_is_superuser,
  g_role.rolbypassrls AS granted_bypassrls,
  am.admin_option
FROM pg_catalog.pg_auth_members am
JOIN pg_catalog.pg_roles m_role ON m_role.oid = am.member
JOIN pg_catalog.pg_roles g_role ON g_role.oid = am.roleid
WHERE m_role.rolname IN ('anon', 'authenticated', 'service_role')
ORDER BY member_role, granted_role;

-- 1.6 Inspect current RLS policies on `public.analytics_events`
-- Expected:
--   `Allow service role all analytics_events` (PERMISSIVE, ALL, {service_role}) exists.
--   Legacy `Allow public insert analytics_events` may exist (untouched in C3A).
SELECT policyname, permissive, roles, cmd, qual, with_check
FROM pg_catalog.pg_policies
WHERE schemaname = 'public'
  AND tablename = 'analytics_events'
ORDER BY policyname;

-- 1.7 Fail-fast preflight guard (aborts before BEGIN on any unexpected state)
DO $$
DECLARE
  v_owner text;
  v_rls_enabled boolean;
  v_has_service_policy boolean;
  v_unexpected_privs text;
  v_unexpected_col_privs text;
  v_unexpected_memberships text;
BEGIN
  SELECT pg_catalog.pg_get_userbyid(c.relowner), c.relrowsecurity
  INTO v_owner, v_rls_enabled
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relname = 'analytics_events'
    AND c.relkind = 'r';

  IF v_rls_enabled IS NULL THEN
    RAISE EXCEPTION 'Preflight failed: table public.analytics_events does not exist.';
  END IF;

  IF v_owner NOT IN ('postgres', 'supabase_admin') THEN
    RAISE EXCEPTION 'Preflight failed: unexpected owner "%" on public.analytics_events (expected postgres or supabase_admin).', v_owner;
  END IF;

  IF NOT v_rls_enabled THEN
    RAISE EXCEPTION 'Preflight failed: RLS is NOT enabled on public.analytics_events.';
  END IF;

  -- Verify service_role holds full CRUD before any change
  IF NOT (
    pg_catalog.has_table_privilege('service_role', 'public.analytics_events', 'SELECT')
    AND pg_catalog.has_table_privilege('service_role', 'public.analytics_events', 'INSERT')
    AND pg_catalog.has_table_privilege('service_role', 'public.analytics_events', 'UPDATE')
    AND pg_catalog.has_table_privilege('service_role', 'public.analytics_events', 'DELETE')
  ) THEN
    RAISE EXCEPTION 'Preflight failed: service_role lacks full effective CRUD privileges on public.analytics_events.';
  END IF;

  -- Verify service_role permissive FOR ALL policy exists
  SELECT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'analytics_events'
      AND permissive = 'PERMISSIVE'
      AND 'service_role' = ANY(roles)
      AND cmd = 'ALL'
  ) INTO v_has_service_policy;

  IF NOT v_has_service_policy THEN
    RAISE EXCEPTION 'Preflight failed: no PERMISSIVE FOR ALL service_role RLS policy found on public.analytics_events.';
  END IF;

  -- Fail safely if anon or authenticated have unexpected effective SELECT, UPDATE, or DELETE access
  -- (accounts for PUBLIC grants and role memberships)
  IF pg_catalog.has_table_privilege('anon', 'public.analytics_events', 'SELECT')
     OR pg_catalog.has_table_privilege('anon', 'public.analytics_events', 'UPDATE')
     OR pg_catalog.has_table_privilege('anon', 'public.analytics_events', 'DELETE')
     OR pg_catalog.has_any_column_privilege('anon', 'public.analytics_events', 'SELECT')
     OR pg_catalog.has_any_column_privilege('anon', 'public.analytics_events', 'UPDATE') THEN
    RAISE EXCEPTION 'Preflight failed: anon has unexpected effective SELECT, UPDATE, or DELETE privilege on public.analytics_events. Aborting rather than broadly revoking privileges.';
  END IF;

  IF pg_catalog.has_table_privilege('authenticated', 'public.analytics_events', 'SELECT')
     OR pg_catalog.has_table_privilege('authenticated', 'public.analytics_events', 'UPDATE')
     OR pg_catalog.has_table_privilege('authenticated', 'public.analytics_events', 'DELETE')
     OR pg_catalog.has_any_column_privilege('authenticated', 'public.analytics_events', 'SELECT')
     OR pg_catalog.has_any_column_privilege('authenticated', 'public.analytics_events', 'UPDATE') THEN
    RAISE EXCEPTION 'Preflight failed: authenticated has unexpected effective SELECT, UPDATE, or DELETE privilege on public.analytics_events. Aborting rather than broadly revoking privileges.';
  END IF;

  -- Fail safely if anon, authenticated, or PUBLIC hold unexpected non-INSERT table privileges
  SELECT string_agg(format('%s:%s', grantee, privilege_type), ', ' ORDER BY grantee, privilege_type)
  INTO v_unexpected_privs
  FROM information_schema.table_privileges
  WHERE table_schema = 'public'
    AND table_name = 'analytics_events'
    AND grantee IN ('anon', 'authenticated', 'PUBLIC')
    AND privilege_type <> 'INSERT';

  IF v_unexpected_privs IS NOT NULL THEN
    RAISE EXCEPTION 'Preflight failed: unexpected table privileges found on public.analytics_events (%). Aborting rather than broadening revocations.', v_unexpected_privs;
  END IF;

  -- Fail safely if anon, authenticated, or PUBLIC hold unexpected column-level privileges
  SELECT string_agg(format('%s.%s:%s', grantee, column_name, privilege_type), ', ' ORDER BY grantee, column_name, privilege_type)
  INTO v_unexpected_col_privs
  FROM information_schema.column_privileges
  WHERE table_schema = 'public'
    AND table_name = 'analytics_events'
    AND grantee IN ('anon', 'authenticated', 'PUBLIC')
    AND privilege_type <> 'INSERT';

  IF v_unexpected_col_privs IS NOT NULL THEN
    RAISE EXCEPTION 'Preflight failed: unexpected column privileges found on public.analytics_events (%).', v_unexpected_col_privs;
  END IF;

  -- Fail safely if anon or authenticated inherit privileged/bypassrls/service_role memberships
  SELECT string_agg(format('%s->%s', m.rolname, g.rolname), ', ' ORDER BY m.rolname, g.rolname)
  INTO v_unexpected_memberships
  FROM pg_catalog.pg_auth_members am
  JOIN pg_catalog.pg_roles m ON m.oid = am.member
  JOIN pg_catalog.pg_roles g ON g.oid = am.roleid
  WHERE m.rolname IN ('anon', 'authenticated')
    AND (g.rolname IN ('service_role', 'postgres', 'supabase_admin') OR g.rolsuper OR g.rolbypassrls);

  IF v_unexpected_memberships IS NOT NULL THEN
    RAISE EXCEPTION 'Preflight failed: unexpected privileged role membership for anon/authenticated (%).', v_unexpected_memberships;
  END IF;
END
$$;

-- ------------------------------------------------------------------------------
-- 2. TRANSACTIONAL PRIVILEGE CHANGE & PRE-COMMIT ASSERTIONS
-- ------------------------------------------------------------------------------
BEGIN;

SET LOCAL lock_timeout = '5s';

-- Revoke INSERT privilege from PUBLIC, anon, and authenticated on public.analytics_events
REVOKE INSERT ON TABLE public.analytics_events FROM PUBLIC, anon, authenticated;

-- Explicitly ensure service_role retains SELECT, INSERT, UPDATE, DELETE
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.analytics_events TO service_role;

-- Transactional assertions: any failure raises an exception and rolls back the transaction
DO $$
DECLARE
  v_rls_enabled boolean;
  v_has_service_policy boolean;
BEGIN
  -- Assert anon has no effective table-level or column-level INSERT access
  IF pg_catalog.has_table_privilege('anon', 'public.analytics_events', 'INSERT')
     OR pg_catalog.has_any_column_privilege('anon', 'public.analytics_events', 'INSERT') THEN
    RAISE EXCEPTION 'Assertion failed: anon still has effective INSERT privilege on public.analytics_events.';
  END IF;

  -- Assert authenticated has no effective table-level or column-level INSERT access
  IF pg_catalog.has_table_privilege('authenticated', 'public.analytics_events', 'INSERT')
     OR pg_catalog.has_any_column_privilege('authenticated', 'public.analytics_events', 'INSERT') THEN
    RAISE EXCEPTION 'Assertion failed: authenticated still has effective INSERT privilege on public.analytics_events.';
  END IF;

  -- Assert service_role retains all four CRUD privileges
  IF NOT (
    pg_catalog.has_table_privilege('service_role', 'public.analytics_events', 'SELECT')
    AND pg_catalog.has_table_privilege('service_role', 'public.analytics_events', 'INSERT')
    AND pg_catalog.has_table_privilege('service_role', 'public.analytics_events', 'UPDATE')
    AND pg_catalog.has_table_privilege('service_role', 'public.analytics_events', 'DELETE')
  ) THEN
    RAISE EXCEPTION 'Assertion failed: service_role does not retain SELECT, INSERT, UPDATE, DELETE on public.analytics_events.';
  END IF;

  -- Assert RLS remains enabled
  SELECT c.relrowsecurity
  INTO v_rls_enabled
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relname = 'analytics_events'
    AND c.relkind = 'r';

  IF v_rls_enabled IS NOT TRUE THEN
    RAISE EXCEPTION 'Assertion failed: RLS is not enabled on public.analytics_events.';
  END IF;

  -- Assert service_role RLS policy remains present
  SELECT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'analytics_events'
      AND permissive = 'PERMISSIVE'
      AND 'service_role' = ANY(roles)
      AND cmd = 'ALL'
  ) INTO v_has_service_policy;

  IF NOT v_has_service_policy THEN
    RAISE EXCEPTION 'Assertion failed: service_role PERMISSIVE FOR ALL RLS policy is missing on public.analytics_events.';
  END IF;
END
$$;

COMMIT;

-- ------------------------------------------------------------------------------
-- 3. POST-COMMIT READ-ONLY VERIFICATION QUERIES
-- ------------------------------------------------------------------------------

-- 3.1 Explicit table privileges
-- Expected:
--   0 rows for `anon`, `authenticated`, and `PUBLIC`.
--   4 rows for `service_role`: `DELETE`, `INSERT`, `SELECT`, `UPDATE`.
SELECT grantee, privilege_type, is_grantable
FROM information_schema.table_privileges
WHERE table_schema = 'public'
  AND table_name = 'analytics_events'
ORDER BY grantee, privilege_type;

-- 3.2 Effective table & column INSERT privileges
--     (Evaluated for anon, authenticated, and service_role; includes PUBLIC and inherited grants)
-- Expected:
--   `anon`:          eff_select=false, eff_insert=false, eff_update=false, eff_delete=false, eff_col_insert=false
--   `authenticated`: eff_select=false, eff_insert=false, eff_update=false, eff_delete=false, eff_col_insert=false
--   `service_role`:  eff_select=true,  eff_insert=true,  eff_update=true,  eff_delete=true,  eff_col_insert=true
SELECT
  r.role_name,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'SELECT') AS eff_select,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'INSERT') AS eff_insert,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'UPDATE') AS eff_update,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'DELETE') AS eff_delete,
  pg_catalog.has_any_column_privilege(r.role_name, 'public.analytics_events', 'INSERT') AS eff_col_insert
FROM (VALUES ('anon'), ('authenticated'), ('service_role')) AS r(role_name);

-- 3.3 RLS status check
-- Expected:
--   table_name = 'analytics_events', rls_enabled = true
SELECT c.relname AS table_name, c.relrowsecurity AS rls_enabled, c.relforcerowsecurity AS force_rls
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname = 'analytics_events'
  AND c.relkind = 'r';

-- 3.4 RLS policy check
-- Expected:
--   `Allow service role all analytics_events` (PERMISSIVE, ALL, {service_role}) remains present.
--   Existing public analytics INSERT policy remains untouched (documented for future cleanup).
SELECT policyname, permissive, roles, cmd, qual, with_check
FROM pg_catalog.pg_policies
WHERE schemaname = 'public'
  AND tablename = 'analytics_events'
ORDER BY policyname;
