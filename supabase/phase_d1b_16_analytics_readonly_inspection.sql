-- ==============================================================================
-- Phase D1B-16 — READ-ONLY Supabase Analytics Permissions Inspection
-- Project: Happiee-Cakez
-- Target:  public.analytics_events ONLY
-- Safety:  100% READ-ONLY SELECT QUERIES — Safe to run in Supabase SQL Editor.
--          Does NOT execute INSERT, UPDATE, DELETE, ALTER, DROP, GRANT, or REVOKE.
-- ==============================================================================

-- 1. Table ownership, RLS flags, and table-level ACLs (pg_class.relacl + aclexplode)
SELECT
  n.nspname AS schema_name,
  c.relname AS table_name,
  pg_catalog.pg_get_userbyid(c.relowner) AS owner_name,
  c.relrowsecurity AS rls_enabled,
  c.relforcerowsecurity AS force_rls,
  COALESCE(pg_catalog.pg_get_userbyid(acl.grantor), 'default') AS grantor,
  CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE pg_catalog.pg_get_userbyid(acl.grantee) END AS grantee,
  acl.privilege_type,
  acl.is_grantable
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
LEFT JOIN LATERAL pg_catalog.aclexplode(c.relacl) acl ON true
WHERE n.nspname = 'public'
  AND c.relname = 'analytics_events'
  AND c.relkind = 'r'
ORDER BY grantee, privilege_type;

-- 2. Column-level ACLs (pg_attribute.attacl + aclexplode)
SELECT
  a.attname AS column_name,
  COALESCE(pg_catalog.pg_get_userbyid(acl.grantor), 'default') AS grantor,
  CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE pg_catalog.pg_get_userbyid(acl.grantee) END AS grantee,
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

-- 3. information_schema table-level privileges
SELECT grantor, grantee, privilege_type, is_grantable
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name = 'analytics_events'
ORDER BY grantee, privilege_type;

-- 4. information_schema column-level privileges
SELECT grantor, grantee, column_name, privilege_type, is_grantable
FROM information_schema.role_column_grants
WHERE table_schema = 'public'
  AND table_name = 'analytics_events'
ORDER BY grantee, column_name, privilege_type;

-- 5. Active RLS policies on public.analytics_events (pg_policies)
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_catalog.pg_policies
WHERE schemaname = 'public'
  AND tablename = 'analytics_events'
ORDER BY policyname;

-- 6. Effective privilege summary (evaluates PUBLIC + role inheritance)
SELECT
  r.role_name,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'SELECT') AS eff_select,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'INSERT') AS eff_insert,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'UPDATE') AS eff_update,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'DELETE') AS eff_delete,
  pg_catalog.has_any_column_privilege(r.role_name, 'public.analytics_events', 'INSERT') AS eff_col_insert
FROM (VALUES ('anon'), ('authenticated'), ('service_role')) AS r(role_name);
