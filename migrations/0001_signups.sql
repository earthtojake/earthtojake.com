-- Email sign-up list: people who asked for an email when something new ships.
CREATE TABLE IF NOT EXISTS signups (
  email TEXT PRIMARY KEY COLLATE NOCASE,
  created_at INTEGER NOT NULL, -- unix seconds
  site TEXT NOT NULL,          -- the site the address signed up on ("earthtojake.com")
  source TEXT NOT NULL,        -- the spot on the page ("home", "footer")
  player_id TEXT               -- nullable, unused here
);
CREATE INDEX IF NOT EXISTS signups_created ON signups(created_at);
