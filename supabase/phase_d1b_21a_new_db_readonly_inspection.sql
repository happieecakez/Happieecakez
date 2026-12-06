-- ==============================================================================
-- Phase D1B-21A — READ-ONLY New Production Supabase Database Security Audit
-- Project:     Happiee-Cakez
-- Target Ref:  rashozkxmtsebfvlagcq
-- Safety:      100% READ-ONLY SELECT QUERIES — Safe to run in Supabase SQL Editor.
--              Does NOT execute INSERT, UPDATE, DELETE, ALTER, DROP, GRANT, or REVOKE.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. public.analytics_events existence and table structure
-- ------------------------------------------------------------------------------
SELECT
  t.table_schema,
  t.table_name,
  t.table_type
FROM information_schema.tables t
WHERE t.table_schema = 'public'
  AND t.table_name = 'analytics_events';

SELECT
  c.ordinal_position,
  c.column_name,
  c.data_type,
  c.udt_name,
  c.is_nullable,
  c.column_default
FROM information_schema.columns c
WHERE c.table_schema = 'public'
  AND c.table_name = 'analytics_events'
ORDER BY c.ordinal_position;

-- ------------------------------------------------------------------------------
-- 2. RLS enabled status and ownership on public.analytics_events
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 3. All RLS policies on public.analytics_events (roles, commands, expressions)
-- ------------------------------------------------------------------------------
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual AS using_expression,
  with_check AS with_check_expression
FROM pg_catalog.pg_policies
WHERE schemaname = 'public'
  AND tablename = 'analytics_events'
ORDER BY policyname;

-- ------------------------------------------------------------------------------
-- 4. Table-level privileges (explicit ACLs + effective privileges)
--    Roles checked: PUBLIC, anon, authenticated, service_role, postgres
-- ------------------------------------------------------------------------------
SELECT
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

SELECT
  r.role_name,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'SELECT') AS eff_select,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'INSERT') AS eff_insert,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'UPDATE') AS eff_update,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'DELETE') AS eff_delete,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'TRUNCATE') AS eff_truncate,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'REFERENCES') AS eff_references,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'TRIGGER') AS eff_trigger
FROM (VALUES ('anon'), ('authenticated'), ('service_role'), ('postgres')) AS r(role_name);

-- ------------------------------------------------------------------------------
-- 5. Column-level privileges on public.analytics_events
-- ------------------------------------------------------------------------------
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

SELECT
  grantor,
  grantee,
  column_name,
  privilege_type,
  is_grantable
FROM information_schema.role_column_grants
WHERE table_schema = 'public'
  AND table_name = 'analytics_events'
  AND grantee IN ('PUBLIC', 'anon', 'authenticated', 'service_role', 'postgres')
ORDER BY grantee, column_name, privilege_type;

-- ------------------------------------------------------------------------------
-- 6. Relevant sequences in public schema and their permissions
-- ------------------------------------------------------------------------------
SELECT
  n.nspname AS sequence_schema,
  s.relname AS sequence_name,
  pg_catalog.pg_get_userbyid(s.relowner) AS owner_name,
  r.role_name,
  pg_catalog.has_sequence_privilege(r.role_name, format('%I.%I', n.nspname, s.relname), 'USAGE') AS eff_usage,
  pg_catalog.has_sequence_privilege(r.role_name, format('%I.%I', n.nspname, s.relname), 'SELECT') AS eff_select,
  pg_catalog.has_sequence_privilege(r.role_name, format('%I.%I', n.nspname, s.relname), 'UPDATE') AS eff_update
FROM pg_catalog.pg_class s
JOIN pg_catalog.pg_namespace n ON n.oid = s.relnamespace
CROSS JOIN (VALUES ('anon'), ('authenticated'), ('service_role'), ('postgres')) AS r(role_name)
WHERE n.nspname = 'public'
  AND s.relkind = 'S'
ORDER BY s.relname, r.role_name;

-- ------------------------------------------------------------------------------
-- 7. Other publicly accessible tables in public schema with RLS disabled
-- ------------------------------------------------------------------------------
SELECT
  n.nspname AS schema_name,
  c.relname AS table_name,
  pg_catalog.pg_get_userbyid(c.relowner) AS owner_name,
  c.relrowsecurity AS rls_enabled,
  pg_catalog.has_table_privilege('anon', format('%I.%I', n.nspname, c.relname), 'SELECT') AS anon_select,
  pg_catalog.has_table_privilege('anon', format('%I.%I', n.nspname, c.relname), 'INSERT') AS anon_insert,
  pg_catalog.has_table_privilege('authenticated', format('%I.%I', n.nspname, c.relname), 'SELECT') AS auth_select,
  pg_catalog.has_table_privilege('authenticated', format('%I.%I', n.nspname, c.relname), 'INSERT') AS auth_insert
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind = 'r'
  AND c.relrowsecurity = false
ORDER BY c.relname;

-- ------------------------------------------------------------------------------
-- 8. Broad grants / default privileges / permissive policies affecting analytics
-- ------------------------------------------------------------------------------
SELECT
  grantor,
  grantee,
  table_schema,
  table_name,
  privilege_type,
  is_grantable
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name = 'analytics_events'
  AND grantee IN ('PUBLIC', 'anon', 'authenticated', 'service_role', 'postgres')
ORDER BY grantee, privilege_type;

SELECT
  pg_catalog.pg_get_userbyid(d.defaclrole) AS defacl_owner,
  COALESCE(n.nspname, 'ALL') AS schema_name,
  d.defaclobjtype AS object_type,
  CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE pg_catalog.pg_get_userbyid(acl.grantee) END AS grantee,
  acl.privilege_type
FROM pg_catalog.pg_default_acl d
LEFT JOIN pg_catalog.pg_namespace n ON n.oid = d.defaclnamespace
CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) acl
WHERE n.nspname = 'public' OR d.defaclnamespace = 0
ORDER BY defacl_owner, grantee, privilege_type;
