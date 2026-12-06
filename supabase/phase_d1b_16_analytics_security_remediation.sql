-- ==============================================================================
-- Phase D1B-16B — Corrected Analytics Events Security Remediation
-- Project: Happiee-Cakez
-- Target:  public.analytics_events ONLY
-- Status:  PREPARATION ONLY — DO NOT EXECUTE WITHOUT REVIEW & EXPLICIT APPROVAL
-- ==============================================================================
--
-- Corrections Applied Over D1B-16A:
--   1. Replaced invalid `REVOKE ALL (columns...)` with valid PostgreSQL
--      per-privilege column-level REVOKE syntax for SELECT, INSERT, UPDATE,
--      and REFERENCES across all 8 columns of public.analytics_events.
--   2. Changed all 4 "Deny public ..." RLS policies from default PERMISSIVE
--      to `AS RESTRICTIVE` for `anon, authenticated` so they cannot be
--      bypassed by any future permissive policy, without affecting service_role.
--   3. Reconciled `service_role` privileges to least privilege: revoked
--      unnecessary `TRUNCATE`, `REFERENCES`, `TRIGGER` (and any column-level
--      grants) while retaining `SELECT, INSERT, UPDATE, DELETE`.
--
-- Schema & Dependency Verification (`supabase/full_schema.sql`):
--   - Columns: id (UUID PK DEFAULT gen_random_uuid()), event_name, product_id,
--     offer_id, page, source, metadata_safe, created_at.
--   - No SERIAL/IDENTITY sequences and no foreign keys exist on this table.
--   - Application writes (`lib/analytics/events.ts`) and reads
--     (`getRecentAnalyticsEvents`) use `getSupabaseServerClient()` (service_role).
--
-- Prerequisites:
--   - Execute as `postgres` (or a role holding `postgres` membership) in
--     Supabase Dashboard -> SQL Editor.
-- ==============================================================================

BEGIN;

SET LOCAL lock_timeout = '5s';

-- 1. Preflight Role, Table & Ownership Checks
DO $$
DECLARE
  v_exec_role TEXT := current_user;
  v_owner TEXT;
BEGIN
  IF v_exec_role <> 'postgres' AND NOT pg_has_role(v_exec_role, 'postgres', 'MEMBER') THEN
    RAISE EXCEPTION 'Aborted: current_user (%) must be "postgres" or a member of "postgres".', v_exec_role;
  END IF;

  SELECT tableowner INTO v_owner
  FROM pg_tables
  WHERE schemaname = 'public' AND tablename = 'analytics_events';

  IF v_owner IS NULL THEN
    RAISE EXCEPTION 'Aborted: table public.analytics_events does not exist.';
  END IF;

  IF v_owner IS DISTINCT FROM 'postgres' AND v_owner IS DISTINCT FROM v_exec_role THEN
    RAISE EXCEPTION 'Aborted: unexpected owner (%) on public.analytics_events.', v_owner;
  END IF;
END
$$;

-- 2. Ensure RLS is Enabled
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- 3. Revoke Excessive Table-Level and Column-Level Privileges (PUBLIC, anon, authenticated)
REVOKE ALL ON TABLE public.analytics_events FROM PUBLIC, anon, authenticated;

REVOKE
  SELECT (id, event_name, page, source, product_id, offer_id, metadata_safe, created_at),
  INSERT (id, event_name, page, source, product_id, offer_id, metadata_safe, created_at),
  UPDATE (id, event_name, page, source, product_id, offer_id, metadata_safe, created_at),
  REFERENCES (id, event_name, page, source, product_id, offer_id, metadata_safe, created_at)
ON TABLE public.analytics_events FROM PUBLIC, anon, authenticated;

-- 4. Reconcile service_role to Least-Privilege Table Access (SELECT, INSERT, UPDATE, DELETE Only)
REVOKE ALL ON TABLE public.analytics_events FROM service_role;

REVOKE
  SELECT (id, event_name, page, source, product_id, offer_id, metadata_safe, created_at),
  INSERT (id, event_name, page, source, product_id, offer_id, metadata_safe, created_at),
  UPDATE (id, event_name, page, source, product_id, offer_id, metadata_safe, created_at),
  REFERENCES (id, event_name, page, source, product_id, offer_id, metadata_safe, created_at)
ON TABLE public.analytics_events FROM service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.analytics_events TO service_role;

-- 5. Reconcile RLS Policies
--    Drop legacy permissive public INSERT policy.
DROP POLICY IF EXISTS "Allow public insert analytics_events" ON public.analytics_events;

--    Create RESTRICTIVE deny policies for anon & authenticated across all commands.
--    Note: PostgreSQL evaluates (OR of PERMISSIVE policies) AND (AND of RESTRICTIVE policies).
--    These RESTRICTIVE policies are scoped `TO anon, authenticated` so they never affect service_role.
DROP POLICY IF EXISTS "Deny public select analytics_events" ON public.analytics_events;
CREATE POLICY "Deny public select analytics_events"
  ON public.analytics_events AS RESTRICTIVE FOR SELECT TO anon, authenticated
  USING (false);

DROP POLICY IF EXISTS "Deny public insert analytics_events" ON public.analytics_events;
CREATE POLICY "Deny public insert analytics_events"
  ON public.analytics_events AS RESTRICTIVE FOR INSERT TO anon, authenticated
  WITH CHECK (false);

DROP POLICY IF EXISTS "Deny public update analytics_events" ON public.analytics_events;
CREATE POLICY "Deny public update analytics_events"
  ON public.analytics_events AS RESTRICTIVE FOR UPDATE TO anon, authenticated
  USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Deny public delete analytics_events" ON public.analytics_events;
CREATE POLICY "Deny public delete analytics_events"
  ON public.analytics_events AS RESTRICTIVE FOR DELETE TO anon, authenticated
  USING (false);

--    Preserve PERMISSIVE ALL policy for trusted server-side service_role.
DROP POLICY IF EXISTS "Allow service role all analytics_events" ON public.analytics_events;
CREATE POLICY "Allow service role all analytics_events"
  ON public.analytics_events AS PERMISSIVE FOR ALL TO service_role
  USING (true) WITH CHECK (true);

-- 6. Transactional Pre-Commit Assertions (Rolls Back Entire Transaction on Any Mismatch)
DO $$
DECLARE
  v_role TEXT;
  v_priv TEXT;
  v_rls_enabled BOOLEAN;
  v_legacy_policy_count INT;
  v_restrictive_deny_count INT;
  v_service_policy_count INT;
BEGIN
  -- Assert anon & authenticated have zero table-level or column-level privileges
  FOREACH v_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    FOREACH v_priv IN ARRAY ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER'] LOOP
      IF pg_catalog.has_table_privilege(v_role, 'public.analytics_events', v_priv) THEN
        RAISE EXCEPTION 'Assertion failed: role % still holds table privilege % on public.analytics_events.', v_role, v_priv;
      END IF;
    END LOOP;

    FOREACH v_priv IN ARRAY ARRAY['SELECT', 'INSERT', 'UPDATE', 'REFERENCES'] LOOP
      IF pg_catalog.has_any_column_privilege(v_role, 'public.analytics_events', v_priv) THEN
        RAISE EXCEPTION 'Assertion failed: role % still holds column privilege % on public.analytics_events.', v_role, v_priv;
      END IF;
    END LOOP;
  END LOOP;

  -- Assert service_role holds exact least-privilege set (SELECT, INSERT, UPDATE, DELETE only)
  FOREACH v_priv IN ARRAY ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE'] LOOP
    IF NOT pg_catalog.has_table_privilege('service_role', 'public.analytics_events', v_priv) THEN
      RAISE EXCEPTION 'Assertion failed: service_role lacks required privilege % on public.analytics_events.', v_priv;
    END IF;
  END LOOP;

  FOREACH v_priv IN ARRAY ARRAY['TRUNCATE', 'REFERENCES', 'TRIGGER'] LOOP
    IF pg_catalog.has_table_privilege('service_role', 'public.analytics_events', v_priv) THEN
      RAISE EXCEPTION 'Assertion failed: service_role retains unnecessary privilege % on public.analytics_events.', v_priv;
    END IF;
  END LOOP;

  -- Assert RLS enabled
  SELECT c.relrowsecurity INTO v_rls_enabled
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relname = 'analytics_events' AND c.relkind = 'r';

  IF v_rls_enabled IS NOT TRUE THEN
    RAISE EXCEPTION 'Assertion failed: RLS is not enabled on public.analytics_events.';
  END IF;

  -- Assert legacy permissive public INSERT policy is gone
  SELECT COUNT(*) INTO v_legacy_policy_count
  FROM pg_catalog.pg_policies
  WHERE schemaname = 'public'
    AND tablename = 'analytics_events'
    AND policyname = 'Allow public insert analytics_events';

  IF v_legacy_policy_count <> 0 THEN
    RAISE EXCEPTION 'Assertion failed: legacy policy "Allow public insert analytics_events" still exists.';
  END IF;

  -- Assert all 4 RESTRICTIVE deny policies exist for anon & authenticated
  SELECT COUNT(*) INTO v_restrictive_deny_count
  FROM pg_catalog.pg_policies
  WHERE schemaname = 'public'
    AND tablename = 'analytics_events'
    AND policyname IN (
      'Deny public select analytics_events',
      'Deny public insert analytics_events',
      'Deny public update analytics_events',
      'Deny public delete analytics_events'
    )
    AND permissive = 'RESTRICTIVE'
    AND roles @> ARRAY['anon', 'authenticated']::name[];

  IF v_restrictive_deny_count <> 4 THEN
    RAISE EXCEPTION 'Assertion failed: expected 4 RESTRICTIVE deny policies for anon/authenticated, found %.', v_restrictive_deny_count;
  END IF;

  -- Assert service_role PERMISSIVE ALL policy exists
  SELECT COUNT(*) INTO v_service_policy_count
  FROM pg_catalog.pg_policies
  WHERE schemaname = 'public'
    AND tablename = 'analytics_events'
    AND policyname = 'Allow service role all analytics_events'
    AND permissive = 'PERMISSIVE'
    AND cmd = 'ALL'
    AND roles @> ARRAY['service_role']::name[];

  IF v_service_policy_count <> 1 THEN
    RAISE EXCEPTION 'Assertion failed: service_role PERMISSIVE ALL policy is missing or misconfigured.';
  END IF;
END
$$;

COMMIT;

-- ==============================================================================
-- 7. POST-COMMIT READ-ONLY VERIFICATION QUERIES
-- ==============================================================================
SELECT
  r.role_name,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'SELECT') AS eff_select,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'INSERT') AS eff_insert,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'UPDATE') AS eff_update,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'DELETE') AS eff_delete,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'TRUNCATE') AS eff_truncate,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'REFERENCES') AS eff_references,
  pg_catalog.has_table_privilege(r.role_name, 'public.analytics_events', 'TRIGGER') AS eff_trigger,
  pg_catalog.has_any_column_privilege(r.role_name, 'public.analytics_events', 'SELECT') AS col_select,
  pg_catalog.has_any_column_privilege(r.role_name, 'public.analytics_events', 'INSERT') AS col_insert,
  pg_catalog.has_any_column_privilege(r.role_name, 'public.analytics_events', 'UPDATE') AS col_update,
  pg_catalog.has_any_column_privilege(r.role_name, 'public.analytics_events', 'REFERENCES') AS col_references
FROM (VALUES ('anon'), ('authenticated'), ('service_role')) AS r(role_name);

SELECT grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public' AND table_name = 'analytics_events'
ORDER BY grantee, privilege_type;

SELECT grantee, column_name, privilege_type
FROM information_schema.role_column_grants
WHERE table_schema = 'public' AND table_name = 'analytics_events'
ORDER BY grantee, column_name, privilege_type;

SELECT policyname, permissive, roles, cmd, qual, with_check
FROM pg_catalog.pg_policies
WHERE schemaname = 'public' AND tablename = 'analytics_events'
ORDER BY policyname;

-- ==============================================================================
-- 8. ROLLBACK INSTRUCTIONS (Only If Direct Client-Side INSERT Is Ever Needed)
-- ==============================================================================
-- Note: Do NOT restore SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, or TRIGGER
--       to anon/authenticated. Only restore INSERT if a direct client-side
--       analytics insert path is intentionally re-introduced.
--
-- BEGIN;
-- DROP POLICY IF EXISTS "Deny public insert analytics_events" ON public.analytics_events;
-- CREATE POLICY "Allow public insert analytics_events"
--   ON public.analytics_events FOR INSERT TO anon, authenticated
--   WITH CHECK (true);
-- GRANT INSERT ON TABLE public.analytics_events TO anon, authenticated;
-- COMMIT;
