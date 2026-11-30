CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
-- Retired project tables in existing databases are left untouched.
CREATE TABLE IF NOT EXISTS media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  data bytea NOT NULL CHECK (octet_length(data) < 50000),
  alt text NOT NULL DEFAULT '',
  width integer NOT NULL,
  height integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  excerpt text NOT NULL,
  content text NOT NULL,
  category text NOT NULL DEFAULT 'Notes',
  tags text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  seo_title text NOT NULL DEFAULT '',
  seo_description text NOT NULL DEFAULT '',
  cover_id uuid REFERENCES media(id) ON DELETE SET NULL,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS posts_published_idx ON posts (published_at DESC) WHERE status = 'published';
CREATE TABLE IF NOT EXISTS login_attempts (
  key text PRIMARY KEY,
  attempts integer NOT NULL DEFAULT 1,
  window_start timestamptz NOT NULL DEFAULT now()
);


CREATE TABLE IF NOT EXISTS contact_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL UNIQUE,
  name text NOT NULL CHECK (length(name) BETWEEN 2 AND 100),
  email text NOT NULL CHECK (length(email) <= 254),
  subject text NOT NULL CHECK (length(subject) BETWEEN 3 AND 160),
  message text NOT NULL CHECK (length(message) BETWEEN 10 AND 5000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','resolved','archived')),
  admin_note text NOT NULL DEFAULT '' CHECK (length(admin_note) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS contact_requests_created_idx ON contact_requests (created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS contact_requests_status_idx ON contact_requests (status, created_at DESC, id DESC);
CREATE TABLE IF NOT EXISTS contact_rate_limits (
  key text PRIMARY KEY,
  attempts integer NOT NULL DEFAULT 1,
  window_start timestamptz NOT NULL DEFAULT now()
);

-- Stable numeric ranges let sitemap files grow without shifting older URLs.
ALTER TABLE posts ADD COLUMN IF NOT EXISTS sitemap_id bigint GENERATED ALWAYS AS IDENTITY;
CREATE UNIQUE INDEX IF NOT EXISTS posts_sitemap_id_idx ON posts (sitemap_id);

-- Retire the forum in existing databases as well as fresh installations.
-- Dropping these tables also removes their indexes, sequences, and triggers.
DROP TABLE IF EXISTS forum_feed_snapshots, forum_reply_limits, forum_like_limits,
  forum_likes, forum_replies, forum_posts;
DROP FUNCTION IF EXISTS forum_reply_counter();
DROP FUNCTION IF EXISTS forum_like_counter();
DROP FUNCTION IF EXISTS forum_post_slug_default();
DROP FUNCTION IF EXISTS forum_reply_thread();

-- Retired shop tables are no longer used or created. Existing sales records are preserved.

-- Portfolio projects and their media are independent of homepage layout settings.
CREATE TABLE IF NOT EXISTS portfolio_works (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL DEFAULT '',
  categories text[] NOT NULL DEFAULT '{}',
  title text NOT NULL DEFAULT 'Untitled project',
  category text NOT NULL DEFAULT 'Web development',
  description text NOT NULL DEFAULT '',
  outcome text NOT NULL DEFAULT '',
  skills text[] NOT NULL DEFAULT '{}',
  links jsonb NOT NULL DEFAULT '[]',
  status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')),
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE portfolio_works ADD COLUMN IF NOT EXISTS slug text NOT NULL DEFAULT '';
ALTER TABLE portfolio_works ADD COLUMN IF NOT EXISTS categories text[] NOT NULL DEFAULT '{}';
CREATE UNIQUE INDEX IF NOT EXISTS portfolio_works_slug_idx ON portfolio_works(slug) WHERE slug <> '';
CREATE INDEX IF NOT EXISTS portfolio_works_public_idx ON portfolio_works(position,created_at DESC) WHERE status='published';
CREATE TABLE IF NOT EXISTS portfolio_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  work_id uuid NOT NULL REFERENCES portfolio_works(id) ON DELETE CASCADE,
  filename text NOT NULL CHECK(length(filename)<=180),
  mime text NOT NULL CHECK(mime='image/webp' OR mime LIKE 'video/%'),
  alt text NOT NULL DEFAULT '' CHECK(length(alt)<=300),
  ready boolean NOT NULL DEFAULT false,
  data bytea NOT NULL CHECK(octet_length(data)>0 AND octet_length(data)<=20971520),
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE portfolio_assets DROP CONSTRAINT IF EXISTS portfolio_assets_mime_check;
ALTER TABLE portfolio_assets ADD CONSTRAINT portfolio_assets_mime_check CHECK(mime='image/webp' OR mime LIKE 'video/%');
ALTER TABLE portfolio_assets DROP CONSTRAINT IF EXISTS portfolio_assets_data_check;
-- NOT VALID keeps an older, already-uploaded 50 MB asset readable while enforcing 20 MB on new rows.
ALTER TABLE portfolio_assets ADD CONSTRAINT portfolio_assets_data_check CHECK(octet_length(data)>0 AND octet_length(data)<=20971520) NOT VALID;
-- Upgrade early portfolio installations without hiding already published media.
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='portfolio_assets' AND column_name='ready') THEN
  ALTER TABLE portfolio_assets ADD COLUMN ready boolean NOT NULL DEFAULT true;
  ALTER TABLE portfolio_assets ALTER COLUMN ready SET DEFAULT false;
 END IF;
END $$;
CREATE INDEX IF NOT EXISTS portfolio_assets_work_idx ON portfolio_assets(work_id,position,created_at);

ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS project_type text NOT NULL DEFAULT '';
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS budget text NOT NULL DEFAULT '';
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS timeline text NOT NULL DEFAULT '';
ALTER TABLE contact_requests ADD COLUMN IF NOT EXISTS reference_url text NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS chat_visitors (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, email text NOT NULL,
 token_hash text NOT NULL UNIQUE, expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS chat_visitors_expiry_idx ON chat_visitors(expires_at);
CREATE TABLE IF NOT EXISTS admin_labels (
 kind text NOT NULL CHECK(kind IN ('category','tag')),
 key text NOT NULL CHECK(length(key) BETWEEN 1 AND 200),
 label text NOT NULL CHECK(length(label) BETWEEN 1 AND 100),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(kind,key)
);
CREATE TABLE IF NOT EXISTS client_threads (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 visitor_id uuid REFERENCES chat_visitors(id) ON DELETE SET NULL,
 contact_id uuid UNIQUE REFERENCES contact_requests(id) ON DELETE CASCADE,
 name text NOT NULL, email text NOT NULL, subject text NOT NULL,
 source text NOT NULL CHECK(source IN ('chat','contact')),
 state text NOT NULL DEFAULT 'inbox' CHECK(state IN ('inbox','queued','active','completed','archived')),
 note text NOT NULL DEFAULT '', admin_seen_message_id bigint NOT NULL DEFAULT 0,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS client_threads_visitor_idx ON client_threads(visitor_id,updated_at DESC);
CREATE INDEX IF NOT EXISTS client_threads_queue_idx ON client_threads(state,updated_at DESC,id DESC);
CREATE TABLE IF NOT EXISTS client_messages (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 thread_id uuid NOT NULL REFERENCES client_threads(id) ON DELETE CASCADE,
 sender text NOT NULL CHECK(sender IN ('visitor','admin')),
 content text NOT NULL CHECK(length(content) BETWEEN 1 AND 5000),
 submission_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(thread_id,submission_id)
);
CREATE INDEX IF NOT EXISTS client_messages_thread_idx ON client_messages(thread_id,id);
CREATE TABLE IF NOT EXISTS client_alerts (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 thread_id uuid NOT NULL REFERENCES client_threads(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK(kind IN ('message','contact')),
 acknowledged_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS client_alerts_pending_idx ON client_alerts(thread_id,id) WHERE acknowledged_at IS NULL;
CREATE TABLE IF NOT EXISTS client_rate_limits (
 key text PRIMARY KEY, attempts integer NOT NULL DEFAULT 1, window_start timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS desk_sessions (
 token_hash text PRIMARY KEY, credential_version text NOT NULL,
 expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS desk_sessions_expiry_idx ON desk_sessions(expires_at);
