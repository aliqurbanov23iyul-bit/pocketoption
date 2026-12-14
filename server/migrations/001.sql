CREATE TABLE IF NOT EXISTS qt_users(name text primary key, salt text not null, digest text not null, created timestamptz default now());
CREATE SEQUENCE IF NOT EXISTS qt_public_id START 10000000;
ALTER TABLE qt_users ADD COLUMN IF NOT EXISTS public_id bigint NOT NULL DEFAULT nextval('qt_public_id'), ADD COLUMN IF NOT EXISTS email text, ADD COLUMN IF NOT EXISTS display_name text;
CREATE UNIQUE INDEX IF NOT EXISTS qt_unique_id ON qt_users(public_id);
CREATE UNIQUE INDEX IF NOT EXISTS qt_unique_email ON qt_users(lower(email));
CREATE TABLE IF NOT EXISTS qt_sessions(token text primary key, name text not null, admin boolean not null, expires timestamptz not null);
CREATE TABLE IF NOT EXISTS qt_limits(k text primary key, n int, expires timestamptz);

ALTER TABLE qt_users ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'Aktiv', ADD COLUMN IF NOT EXISTS last_login timestamptz;
ALTER TABLE qt_sessions ADD COLUMN IF NOT EXISTS sid uuid DEFAULT gen_random_uuid(), ADD COLUMN IF NOT EXISTS started timestamptz DEFAULT now(), ADD COLUMN IF NOT EXISTS address text, ADD COLUMN IF NOT EXISTS device text;
CREATE TABLE IF NOT EXISTS qt_admins(name text PRIMARY KEY,salt text NOT NULL,digest text NOT NULL);
CREATE TABLE IF NOT EXISTS qt_wallets(id bigint PRIMARY KEY, cents bigint NOT NULL DEFAULT 5000000 CHECK(cents>=0), demo bigint NOT NULL DEFAULT 0 CHECK(demo>=0));
CREATE TABLE IF NOT EXISTS qt_events(seq bigserial primary key, kind text NOT NULL,id text NOT NULL, owner_id text, data jsonb NOT NULL, unique(kind,id));
CREATE INDEX IF NOT EXISTS qt_owner_idx ON qt_events(owner_id,kind);
CREATE TABLE IF NOT EXISTS qt_once(actor text, key text, payload text NOT NULL, PRIMARY KEY(actor,key));
