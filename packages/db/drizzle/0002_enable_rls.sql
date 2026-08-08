-- Chatiksa F0: Row Level Security policies
-- Applied via migration 0001 / 0002. Uses session GUCs:
--   app.tenant_id, app.user_id, app.workspace_id, app.rls_bypass

CREATE OR REPLACE FUNCTION chatiksa_rls_bypass() RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT COALESCE(current_setting('app.rls_bypass', true), '') = 'on'
$$;

CREATE OR REPLACE FUNCTION chatiksa_tenant_id() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid
$$;

CREATE OR REPLACE FUNCTION chatiksa_user_id() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('app.user_id', true), '')::uuid
$$;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'tenants',
    'workspaces',
    'users',
    'sessions',
    'memberships',
    'api_keys',
    'tenant_quotas',
    'channel_accounts',
    'contacts',
    'conversations',
    'messages',
    'agents',
    'knowledge_sources',
    'knowledge_chunks',
    'tools',
    'tool_invocations',
    'audit_events'
  ]
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
  END LOOP;
END $$;

-- Drop old policies if re-applied
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND policyname LIKE 'chatiksa_%'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
  END LOOP;
END $$;

CREATE POLICY chatiksa_tenants ON tenants
  FOR ALL
  USING (chatiksa_rls_bypass() OR id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR id = chatiksa_tenant_id());

CREATE POLICY chatiksa_workspaces ON workspaces
  FOR ALL
  USING (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id());

CREATE POLICY chatiksa_users ON users
  FOR ALL
  USING (chatiksa_rls_bypass() OR id = chatiksa_user_id())
  WITH CHECK (chatiksa_rls_bypass() OR id = chatiksa_user_id());

CREATE POLICY chatiksa_sessions ON sessions
  FOR ALL
  USING (chatiksa_rls_bypass() OR user_id = chatiksa_user_id())
  WITH CHECK (chatiksa_rls_bypass() OR user_id = chatiksa_user_id());

CREATE POLICY chatiksa_memberships ON memberships
  FOR ALL
  USING (
    chatiksa_rls_bypass()
    OR user_id = chatiksa_user_id()
    OR tenant_id = chatiksa_tenant_id()
  )
  WITH CHECK (
    chatiksa_rls_bypass()
    OR user_id = chatiksa_user_id()
    OR tenant_id = chatiksa_tenant_id()
  );

CREATE POLICY chatiksa_api_keys ON api_keys
  FOR ALL
  USING (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id());

CREATE POLICY chatiksa_tenant_quotas ON tenant_quotas
  FOR ALL
  USING (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id());

CREATE POLICY chatiksa_channel_accounts ON channel_accounts
  FOR ALL
  USING (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id());

CREATE POLICY chatiksa_contacts ON contacts
  FOR ALL
  USING (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id());

CREATE POLICY chatiksa_conversations ON conversations
  FOR ALL
  USING (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id());

CREATE POLICY chatiksa_messages ON messages
  FOR ALL
  USING (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id());

CREATE POLICY chatiksa_agents ON agents
  FOR ALL
  USING (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id());

CREATE POLICY chatiksa_knowledge_sources ON knowledge_sources
  FOR ALL
  USING (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id());

CREATE POLICY chatiksa_knowledge_chunks ON knowledge_chunks
  FOR ALL
  USING (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id());

CREATE POLICY chatiksa_tools ON tools
  FOR ALL
  USING (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id());

CREATE POLICY chatiksa_tool_invocations ON tool_invocations
  FOR ALL
  USING (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id());

CREATE POLICY chatiksa_audit_events ON audit_events
  FOR ALL
  USING (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id())
  WITH CHECK (chatiksa_rls_bypass() OR tenant_id = chatiksa_tenant_id());
