-- ==============================================================================
-- Phase D1B-21B — New Database Analytics Security Remediation (PREPARATION ONLY)
-- Project:     Happiee-Cakez
-- Target Ref:  rashozkxmtsebfvlagcq
-- Target Obj:  public.analytics_events ONLY
-- Status:      PREPARATION ONLY — DO NOT EXECUTE WITHOUT REVIEW & APPROVAL
-- ==============================================================================
--
-- Execution Target Confirmation:
--   Before executing in Supabase Dashboard -> SQL Editor, confirm the active
--   project in the top-left project selector is:
--     Happiee-Cakez (Project Ref: rashozkxmtsebfvlagcq)
--
-- Background (D1B-21A Audit Findings on rashozkxmtsebfvlagcq):
--   - public.analytics_events exists with RLS enabled.
--   - Policy "Allow public insert analytics_events" (FOR INSERT TO anon,
--     authenticated WITH CHECK (true)) is active.
--   - Both anon and authenticated hold table-level AND column-level INSERT
--     privileges on public.analytics_events.
--   - Policy "Deny public select analytics_events" (USING (false)) and
--     "Allow service role all analytics_events" exist.
--   - service_role holds effective SELECT, INSERT, UPDATE, DELETE privileges.
--
-- Scope & Safety:
--   - Removes ONLY "Allow public insert analytics_events".
--   - Revokes ONLY INSERT (table-level and column-level across all 8 columns)
--     from PUBLIC, anon, and authenticated on public.analytics_events.
--   - Preserves service_role SELECT, INSERT, UPDATE, DELETE privileges and the
--     existing service_role RLS policy.
--   - Includes fail-fast transactional verification BEFORE COMMIT; any failed
--     assertion raises an exception and rolls back the transaction.
--   - Does NOT modify other tables, other policies, schemas, functions,
--     triggers, sequences, columns, or default privileges.
-- ==============================================================================

BEGIN;

SET LOCAL lock_timeout = '5s';

-- 1. Preflight check: confirm execution role and target table existence
DO $$
DECLARE
  v_exec_role TEXT := current_user;
  v_owner TEXT;
BEGIN
  IF v_exec_role <> 'postgres' AND NOT pg_has_role(v_exec_role, 'postgres', 'MEMBER') THEN
    RAISE EXCEPTION 'Aborted: current_user (%) must be "postgres" or a member of "postgres".', v_exec_role;
  END IF;

  SELECT tableowner INTO v_owner
  FROM pg_catalog.pg_tables
  WHERE schemaname = 'public'
    AND tablename = 'analytics_events';

  IF v_owner IS NULL THEN
    RAISE EXCEPTION 'Aborted: table public.analytics_events does not exist.';
  END IF;
END
$$;

-- 2. Policy-definition preflight check (fail-fast before DROP POLICY)
--    Verifies that "Allow public insert analytics_events" exists and matches
--    the audited D1B-21A definition before dropping it.
DO $$
DECLARE
  v_policy RECORD;
BEGIN
  SELECT
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    with_check
  INTO v_policy
  FROM pg_catalog.pg_policies
  WHERE schemaname = 'public'
    AND tablename = 'analytics_events'
    AND policyname = 'Allow public insert analytics_events';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Aborted: expected policy "Allow public insert analytics_events" on public.analytics_events was not found.';
  END IF;

  IF v_policy.permissive IS DISTINCT FROM 'PERMISSIVE' THEN
    RAISE EXCEPTION 'Aborted: policy "Allow public insert analytics_events" has unexpected permissive mode (%). Expected PERMISSIVE.', v_policy.permissive;
  END IF;

  IF v_policy.cmd IS DISTINCT FROM 'INSERT' THEN
    RAISE EXCEPTION 'Aborted: policy "Allow public insert analytics_events" has unexpected command (%). Expected INSERT.', v_policy.cmd;
  END IF;

  IF COALESCE(array_length(v_policy.roles, 1), 0) <> 2
     OR NOT (v_policy.roles @> ARRAY['anon', 'authenticated']::name[])
     OR NOT (v_policy.roles <@ ARRAY['anon', 'authenticated']::name[]) THEN
    RAISE EXCEPTION 'Aborted: policy "Allow public insert analytics_events" has unexpected roles (%). Expected {anon,authenticated}.', v_policy.roles;
  END IF;

  IF lower(btrim(COALESCE(v_policy.with_check, '')))
     NOT IN ('true', '(true)') THEN
    RAISE EXCEPTION
      'Aborted: policy "Allow public insert analytics_events" has unexpected WITH CHECK (%). Expected true.',
      v_policy.with_check;
  END IF;
END
$$;

-- 3. Remove the permissive public INSERT policy on public.analytics_events
--    Targeted policy: "Allow public insert analytics_events" (anon, authenticated)
DROP POLICY IF EXISTS "Allow public insert analytics_events" ON public.analytics_events;

-- 3. Revoke table-level INSERT privilege from PUBLIC, anon, and authenticated
--    Application analytics writes go exclusively through POST /api/analytics
--    using the server-side service_role client (lib/analytics/events.ts).
REVOKE INSERT ON TABLE public.analytics_events FROM PUBLIC, anon, authenticated;

-- 4. Explicitly revoke column-level INSERT privileges across all 8 columns
--    from PUBLIC, anon, and authenticated (revoking table-level INSERT does
--    not automatically strip separate column-level grants in PostgreSQL).
REVOKE INSERT (
  id,
  event_name,
  product_id,
  offer_id,
  page,
  source,
  metadata_safe,
  created_at
) ON TABLE public.analytics_events FROM PUBLIC, anon, authenticated;

-- 5. Fail-fast verification inside the transaction BEFORE COMMIT
--    Aborts and rolls back all changes if any security or availability check fails.
DO $$
DECLARE
  v_rls_enabled BOOLEAN;
  v_has_service_policy BOOLEAN;
  v_has_public_insert_policy BOOLEAN;
  v_has_public_table_insert BOOLEAN;
  v_has_public_col_insert BOOLEAN;
BEGIN
  -- 5a. Ensure anon and authenticated have no effective table-level INSERT
  --     (effective checks automatically include privileges inherited via PUBLIC)
  IF pg_catalog.has_table_privilege('anon', 'public.analytics_events', 'INSERT') THEN
    RAISE EXCEPTION 'Verification failed: role "anon" still retains effective table-level INSERT on public.analytics_events.';
  END IF;

  IF pg_catalog.has_table_privilege('authenticated', 'public.analytics_events', 'INSERT') THEN
    RAISE EXCEPTION 'Verification failed: role "authenticated" still retains effective table-level INSERT on public.analytics_events.';
  END IF;

  -- 5b. Ensure anon and authenticated have no effective column-level INSERT access
  IF pg_catalog.has_any_column_privilege('anon', 'public.analytics_events', 'INSERT') THEN
    RAISE EXCEPTION 'Verification failed: role "anon" still retains column-level INSERT on public.analytics_events.';
  END IF;

  IF pg_catalog.has_any_column_privilege('authenticated', 'public.analytics_events', 'INSERT') THEN
    RAISE EXCEPTION 'Verification failed: role "authenticated" still retains column-level INSERT on public.analytics_events.';
  END IF;

  -- 5c. Inspect direct PUBLIC (grantee OID 0) table-level INSERT grants via aclexplode
  --     NULL relacl uses acldefault('r', ...); empty 0-D relacl maps to NULL
  --     so aclexplode (STRICT) never receives a 0-dimensional array.
  SELECT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_class c
    JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
    CROSS JOIN LATERAL pg_catalog.aclexplode(
      CASE
        WHEN c.relacl IS NULL THEN pg_catalog.acldefault('r', c.relowner)
        WHEN pg_catalog.array_ndims(c.relacl) = 1 THEN c.relacl
        ELSE NULL
      END
    ) acl
    WHERE n.nspname = 'public'
      AND c.relname = 'analytics_events'
      AND c.relkind = 'r'
      AND acl.grantee = 0
      AND acl.privilege_type = 'INSERT'
  ) INTO v_has_public_table_insert;

  IF v_has_public_table_insert THEN
    RAISE EXCEPTION 'Verification failed: direct PUBLIC (grantee=0) table-level INSERT grant still exists on public.analytics_events.';
  END IF;

  -- 5d. Inspect direct PUBLIC (grantee OID 0) column-level INSERT grants via aclexplode
  --     Inspect explicit attacl only when non-NULL and 1-dimensional; empty 0-D
  --     attacl (after REVOKE) maps to NULL so aclexplode never throws 22023.
  SELECT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_attribute a
    JOIN pg_catalog.pg_class c ON c.oid = a.attrelid
    JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
    CROSS JOIN LATERAL pg_catalog.aclexplode(
      CASE
        WHEN a.attacl IS NOT NULL AND pg_catalog.array_ndims(a.attacl) = 1 THEN a.attacl
        ELSE NULL
      END
    ) acl
    WHERE n.nspname = 'public'
      AND c.relname = 'analytics_events'
      AND a.attnum > 0
      AND NOT a.attisdropped
      AND a.attacl IS NOT NULL
      AND acl.grantee = 0
      AND acl.privilege_type = 'INSERT'
  ) INTO v_has_public_col_insert;

  IF v_has_public_col_insert THEN
    RAISE EXCEPTION 'Verification failed: direct PUBLIC (grantee=0) column-level INSERT grant still exists on public.analytics_events.';
  END IF;

  -- 5e. Ensure service_role retains SELECT, INSERT, UPDATE, and DELETE
  IF NOT (
    pg_catalog.has_table_privilege('service_role', 'public.analytics_events', 'SELECT')
    AND pg_catalog.has_table_privilege('service_role', 'public.analytics_events', 'INSERT')
    AND pg_catalog.has_table_privilege('service_role', 'public.analytics_events', 'UPDATE')
    AND pg_catalog.has_table_privilege('service_role', 'public.analytics_events', 'DELETE')
  ) THEN
    RAISE EXCEPTION 'Verification failed: "service_role" lost one or more required privileges (SELECT, INSERT, UPDATE, DELETE) on public.analytics_events.';
  END IF;

  -- 5f. Ensure RLS remains enabled on public.analytics_events
  SELECT c.relrowsecurity INTO v_rls_enabled
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relname = 'analytics_events'
    AND c.relkind = 'r';

  IF COALESCE(v_rls_enabled, false) IS NOT TRUE THEN
    RAISE EXCEPTION 'Verification failed: RLS is not enabled on public.analytics_events.';
  END IF;

  -- 5g. Ensure the public INSERT policy was removed
  SELECT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'analytics_events'
      AND policyname = 'Allow public insert analytics_events'
  ) INTO v_has_public_insert_policy;

  IF v_has_public_insert_policy THEN
    RAISE EXCEPTION 'Verification failed: policy "Allow public insert analytics_events" still exists.';
  END IF;

  -- 5h. Ensure the required service-role RLS policy remains intact
  SELECT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'analytics_events'
      AND (
        policyname = 'Allow service role all analytics_events'
        OR ('service_role' = ANY(roles) AND cmd = 'ALL')
      )
  ) INTO v_has_service_policy;

  IF NOT v_has_service_policy THEN
    RAISE EXCEPTION 'Verification failed: required service-role ALL policy is missing on public.analytics_events.';
  END IF;
END
$$;

COMMIT;

-- ==============================================================================
-- POST-COMMIT READ-ONLY VERIFICATION QUERIES
-- Additional evidence queries to inspect final committed state.
-- ==============================================================================

-- V1. Confirm "Allow public insert analytics_events" no longer exists and
--     remaining policies ("Deny public select analytics_events",
--     "Allow service role all analytics_events") are preserved.
-- Expected:
--   - 0 rows with policyname = 'Allow public insert analytics_events'
--   - Existing SELECT deny policy and service_role ALL policy remain present.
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

-- V2. Confirm RLS remains enabled on public.analytics_events.
-- Expected: rls_enabled = true (1 row).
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

-- V3. Confirm effective table-level & column-level INSERT privileges for actual
--     database roles (anon, authenticated include inherited PUBLIC grants),
--     while service_role retains SELECT, INSERT, UPDATE, and DELETE = TRUE.
-- Expected:
--   - anon:          eff_insert = false, col_insert = false
--   - authenticated: eff_insert = false, col_insert = false
--   - service_role:  eff_select = true, eff_insert = true, eff_update = true, eff_delete = true
SELECT
  r.role_name,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'SELECT') AS eff_select,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'INSERT') AS eff_insert,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'UPDATE') AS eff_update,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'DELETE') AS eff_delete,
  pg_catalog.has_any_column_privilege(r.role_name, 'public.analytics_events', 'INSERT') AS col_insert
FROM (VALUES ('anon'), ('authenticated'), ('service_role')) AS r(role_name);

-- V4. Confirm no direct PUBLIC (grantee OID 0) table-level or column-level
--     INSERT grants remain via aclexplode (NULL relacl -> acldefault('r', ...);
--     NULL or 0-D attacl -> NULL so aclexplode never receives a 0-D array).
-- Expected: 0 rows.
SELECT
  'table' AS scope,
  c.relname AS object_name,
  acl.privilege_type
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
CROSS JOIN LATERAL pg_catalog.aclexplode(
  CASE
    WHEN c.relacl IS NULL THEN pg_catalog.acldefault('r', c.relowner)
    WHEN pg_catalog.array_ndims(c.relacl) = 1 THEN c.relacl
    ELSE NULL
  END
) acl
WHERE n.nspname = 'public'
  AND c.relname = 'analytics_events'
  AND c.relkind = 'r'
  AND acl.grantee = 0
  AND acl.privilege_type = 'INSERT'
UNION ALL
SELECT
  'column' AS scope,
  a.attname AS object_name,
  acl.privilege_type
FROM pg_catalog.pg_attribute a
JOIN pg_catalog.pg_class c ON c.oid = a.attrelid
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
CROSS JOIN LATERAL pg_catalog.aclexplode(
  CASE
    WHEN a.attacl IS NOT NULL AND pg_catalog.array_ndims(a.attacl) = 1 THEN a.attacl
    ELSE NULL
  END
) acl
WHERE n.nspname = 'public'
  AND c.relname = 'analytics_events'
  AND a.attnum > 0
  AND NOT a.attisdropped
  AND a.attacl IS NOT NULL
  AND acl.grantee = 0
  AND acl.privilege_type = 'INSERT';

-- V5. Confirm no column-level INSERT grants remain in information_schema
--     for PUBLIC, anon, or authenticated.
-- Expected: 0 rows.
SELECT
  grantee,
  column_name,
  privilege_type,
  is_grantable
FROM information_schema.role_column_grants
WHERE table_schema = 'public'
  AND table_name = 'analytics_events'
  AND grantee IN ('PUBLIC', 'anon', 'authenticated')
  AND privilege_type = 'INSERT'
ORDER BY grantee, column_name;

-- V6. Confirm existing public.analytics_events table structure is unchanged.
-- Expected: 8 columns (id, event_name, product_id, offer_id, page, source,
--           metadata_safe, created_at) in ordinal_position 1..8.
SELECT
  ordinal_position,
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'analytics_events'
ORDER BY ordinal_position;
