-- The reader's link (L-1, ADR 0235). `pages` is one row per rendered hand-off page;
-- `comments` is one row per note left on exact words, referencing its page; `creations`
-- is the rate-limit bucket (one row per IP hash per hour). The read token and the
-- owner key are never stored — only their SHA-256 hex digests (`read_hash`,
-- `owner_hash`), so a stolen database backup holds no usable secret.
--
-- Every timestamp is milliseconds since the epoch (INTEGER), not an ISO string: the
-- purge queries (`expires_at < ?`, `COALESCE(taken_back_at, expires_at) < ?`) are
-- plain integer comparisons, and `pagesStore.ts`'s own row mapping converts to the
-- ISO strings `@katib/core/handoffPage`'s types carry at the wire's edge.

CREATE TABLE pages (
  id TEXT PRIMARY KEY,
  read_hash TEXT NOT NULL UNIQUE,
  owner_hash TEXT NOT NULL,
  object_key TEXT NOT NULL,
  for_whom TEXT NOT NULL,
  lang TEXT NOT NULL,
  dir TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  taken_back_at INTEGER,
  open_count INTEGER NOT NULL DEFAULT 0,
  last_opened_at INTEGER
);

CREATE TABLE comments (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL REFERENCES pages(id),
  section_id TEXT NOT NULL,
  quote TEXT NOT NULL,
  prefix TEXT NOT NULL,
  suffix TEXT NOT NULL,
  start_at INTEGER NOT NULL,
  end_at INTEGER NOT NULL,
  body TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_dir TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX comments_page_id_idx ON comments(page_id);

CREATE TABLE creations (
  ip_hash TEXT NOT NULL,
  hour INTEGER NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ip_hash, hour)
);
