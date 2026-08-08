-- Enable extensions required by Chatiksa core
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- App role (non-superuser) — RLS is enforced for this role.
-- Migrations/admin continue to use superuser `chatiksa`.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'chatiksa_app') THEN
    CREATE ROLE chatiksa_app LOGIN PASSWORD 'chatiksa' NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  END IF;
END $$;

GRANT CONNECT ON DATABASE chatiksa TO chatiksa_app;
GRANT USAGE ON SCHEMA public TO chatiksa_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO chatiksa_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO chatiksa_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT EXECUTE ON FUNCTIONS TO chatiksa_app;
