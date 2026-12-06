-- ==============================================================================
-- Phase D1B-15D — Analytics Events Defense-in-Depth RLS & ACL Hardening
-- Project: Happiee-Cakez
-- Target:  public.analytics_events ONLY
-- Status:  PREPARATION ONLY — DO NOT EXECUTE WITHOUT REVIEW & APPROVAL
-- ==============================================================================
--
-- Security Issue Addressed:
--   1. Legacy permissive RLS policy "Allow public insert analytics_events"
--      (FOR INSERT TO anon, authenticated WITH CHECK (true)) remained on
--      public.analytics_events after Phase C3A revoked table-level INSERT
--      privileges. If any future grant or default privilege re-exposes INSERT,
--      that permissive RLS policy would allow unauthenticated writes.
--   2. Missing explicit deny-all RLS policies for INSERT, UPDATE, and DELETE
--      for anon and authenticated roles (defense-in-depth alongside table ACLs).
--
-- Assumptions & Prerequisites:
--   - Application server-side analytics (`lib/analytics/events.ts` and
--     `lib/data/analyticsStore.ts`) use `getSupabaseServerClient()` with
--     `SUPABASE_SERVICE_ROLE_KEY` (`service_role`), NOT `anon`.
--   - Script must be executed by `postgres` (or a role holding `postgres`
--     membership) in Supabase Dashboard -> SQL Editor.
--   - Does NOT modify unrelated tables, schemas, or customer data.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. READ-ONLY PREFLIGHT INSPECTION (ACLs, Column ACLs, RLS Policies)
-- ------------------------------------------------------------------------------

-- 1.1 Table-level ACLs via pg_class.relacl & aclexplode
SELECT
  n.nspname AS schema_name,
  c.relname AS table_name,
  c.relrowsecurity AS rls_enabled,
  c.relforcerowsecurity AS force_rls,
  COALESCE(pg_get_userbyid(acl.grantor), 'default') AS grantor,
  CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE pg_get_userbyid(acl.grantee) END AS grantee,
  acl.privilege_type,
  acl.is_grantable
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
LEFT JOIN LATERAL pg_catalog.aclexplode(c.relacl) acl ON true
WHERE n.nspname = 'public'
  AND c.relname = 'analytics_events'
  AND c.relkind = 'r'
ORDER BY grantee, privilege_type;

-- 1.2 Column-level ACLs via pg_attribute.attacl & information_schema.role_column_grants
SELECT
  a.attname AS column_name,
  CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE pg_get_userbyid(acl.grantee) END AS grantee,
  acl.privilege_type,
  acl.is_grantable
FROM pg_catalog.pg_attribute a
JOIN pg_catalog.pg_class c ON c.oid = a.attrelid
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
CROSS JOIN LATERAL pg_catalog.aclexplode(a.attacl) acl
WHERE n.nspname = 'public'
  AND c.relname = 'analytics_events'
  AND a.attnum > 0
  AND NOT a.attisdropped
ORDER BY a.attname, grantee, privilege_type;

SELECT grantee, column_name, privilege_type, is_grantable
FROM information_schema.role_column_grants
WHERE table_schema = 'public'
  AND table_name = 'analytics_events'
ORDER BY grantee, column_name, privilege_type;

-- 1.3 Table-level grants via information_schema.role_table_grants
SELECT grantee, privilege_type, is_grantable
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name = 'analytics_events'
ORDER BY grantee, privilege_type;

-- 1.4 Existing RLS policies via pg_policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_catalog.pg_policies
WHERE schemaname = 'public'
  AND tablename = 'analytics_events'
ORDER BY policyname;

-- ------------------------------------------------------------------------------
-- 2. TRANSACTIONAL DEFENSE-IN-DEPTH REMEDIATION
-- ------------------------------------------------------------------------------
BEGIN;

SET LOCAL lock_timeout = '5s';

-- Ensure RLS is enabled
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Enforce least-privilege table ACLs (server-side service_role only)
REVOKE ALL ON TABLE public.analytics_events FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.analytics_events TO service_role;

-- Remove legacy permissive public INSERT policy
DROP POLICY IF EXISTS "Allow public insert analytics_events" ON public.analytics_events;

-- Ensure explicit deny policies for anon & authenticated across all operations
DROP POLICY IF EXISTS "Deny public select analytics_events" ON public.analytics_events;
CREATE POLICY "Deny public select analytics_events"
  ON public.analytics_events FOR SELECT TO anon, authenticated
  USING (false);

DROP POLICY IF EXISTS "Deny public insert analytics_events" ON public.analytics_events;
CREATE POLICY "Deny public insert analytics_events"
  ON public.analytics_events FOR INSERT TO anon, authenticated
  WITH CHECK (false);

DROP POLICY IF EXISTS "Deny public update analytics_events" ON public.analytics_events;
CREATE POLICY "Deny public update analytics_events"
  ON public.analytics_events FOR UPDATE TO anon, authenticated
  USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Deny public delete analytics_events" ON public.analytics_events;
CREATE POLICY "Deny public delete analytics_events"
  ON public.analytics_events FOR DELETE TO anon, authenticated
  USING (false);

-- Preserve full access for trusted server-side service_role
DROP POLICY IF EXISTS "Allow service role all analytics_events" ON public.analytics_events;
CREATE POLICY "Allow service role all analytics_events"
  ON public.analytics_events FOR ALL TO service_role
  USING (true) WITH CHECK (true);

COMMIT;

-- ------------------------------------------------------------------------------
-- 3. POST-CHANGE VERIFICATION QUERIES
-- ------------------------------------------------------------------------------
SELECT
  r.role_name,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'SELECT') AS eff_select,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'INSERT') AS eff_insert,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'UPDATE') AS eff_update,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'DELETE') AS eff_delete
FROM (VALUES ('anon'), ('authenticated'), ('service_role')) AS r(role_name);

SELECT policyname, permissive, roles, cmd, qual, with_check
FROM pg_catalog.pg_policies
WHERE schemaname = 'public'
  AND tablename = 'analytics_events'
ORDER BY policyname;

-- ------------------------------------------------------------------------------
-- 4. ROLLBACK / RECOVERY STRATEGY (Only if direct client-side INSERT is ever needed)
-- ------------------------------------------------------------------------------
-- BEGIN;
-- DROP POLICY IF EXISTS "Deny public insert analytics_events" ON public.analytics_events;
-- CREATE POLICY "Allow public insert analytics_events"
--   ON public.analytics_events FOR INSERT TO anon, authenticated WITH CHECK (true);
-- GRANT INSERT ON TABLE public.analytics_events TO anon, authenticated;
-- COMMIT;
