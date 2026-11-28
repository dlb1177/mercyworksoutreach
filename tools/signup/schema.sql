-- Volunteer sign-up: the database (Cloudflare D1, which is SQLite).
-- Safe to run more than once: it only creates what is missing.
-- The data in it is private (names, phone numbers, email addresses). It lives in
-- Cloudflare only and is never written to this repo.

-- One row for each outreach date people can sign up for.
CREATE TABLE IF NOT EXISTS sessions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  date        TEXT NOT NULL,                 -- YYYY-MM-DD, in the organization's time zone
  start_time  TEXT NOT NULL,                 -- HH:MM, 24-hour
  end_time    TEXT NOT NULL,
  title       TEXT NOT NULL,
  place       TEXT NOT NULL DEFAULT '',      -- where volunteers meet (shown publicly)
  details     TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL DEFAULT 'open',  -- open | closed (no new sign-ups) | cancelled
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_date ON sessions (date);

-- The things to sign up for on a date, each with a number of spots. Most dates have one.
CREATE TABLE IF NOT EXISTS slots (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id  INTEGER NOT NULL REFERENCES sessions (id),
  name        TEXT NOT NULL,
  capacity    INTEGER NOT NULL DEFAULT 0,    -- 0 means no limit
  position    INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS slots_session ON slots (session_id);

-- One row each time a person fills in the form (or is added by an administrator):
-- who they are, and the record of the waiver they accepted.
CREATE TABLE IF NOT EXISTS registrations (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  token              TEXT NOT NULL UNIQUE,   -- the secret in the volunteer's private link
  first_name         TEXT NOT NULL,
  last_name          TEXT NOT NULL,
  email              TEXT NOT NULL DEFAULT '',
  phone              TEXT NOT NULL DEFAULT '',
  emergency_name     TEXT NOT NULL DEFAULT '',
  emergency_phone    TEXT NOT NULL DEFAULT '',
  note               TEXT NOT NULL DEFAULT '',
  show_name          INTEGER NOT NULL DEFAULT 1,  -- 1: "Maria S." on the public schedule; 0: "Volunteer"
  source             TEXT NOT NULL,          -- web | admin
  waiver_method      TEXT NOT NULL,          -- online | paper | none
  waiver_version     TEXT NOT NULL DEFAULT '',
  waiver_accepted_at TEXT NOT NULL DEFAULT '',
  waiver_statement   TEXT NOT NULL DEFAULT '',  -- the words beside the box they ticked
  ip                 TEXT NOT NULL DEFAULT '',  -- kept as part of the electronic signature record
  user_agent         TEXT NOT NULL DEFAULT '',
  created_at         TEXT NOT NULL
);

-- One row for each spot a registration holds.
CREATE TABLE IF NOT EXISTS signups (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  registration_id  INTEGER NOT NULL REFERENCES registrations (id),
  slot_id          INTEGER NOT NULL REFERENCES slots (id),
  status           TEXT NOT NULL DEFAULT 'active',  -- active | cancelled (by the volunteer) | removed (by an administrator)
  created_at       TEXT NOT NULL,
  ended_at         TEXT NOT NULL DEFAULT '',
  reminded_at      TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS signups_slot ON signups (slot_id, status);
CREATE INDEX IF NOT EXISTS signups_registration ON signups (registration_id);

-- The exact words of every waiver version anyone has accepted. Rows are never changed.
CREATE TABLE IF NOT EXISTS waivers (
  version   TEXT PRIMARY KEY,
  sha256    TEXT NOT NULL,
  text      TEXT NOT NULL,
  added_at  TEXT NOT NULL
);

-- What happened and when: sign-ups, cancellations and everything an administrator does.
CREATE TABLE IF NOT EXISTS log (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  at      TEXT NOT NULL,
  actor   TEXT NOT NULL,                     -- volunteer | admin | system
  action  TEXT NOT NULL,
  detail  TEXT NOT NULL DEFAULT ''
);

-- Short-lived counters that slow down repeated form posts and password guesses.
CREATE TABLE IF NOT EXISTS throttle (
  key        TEXT PRIMARY KEY,
  count      INTEGER NOT NULL,
  resets_at  INTEGER NOT NULL
);

-- One random secret, made the first time it is needed. It signs the administrator's
-- log-in and the sign-up form. It is never shown and never leaves the database.
CREATE TABLE IF NOT EXISTS settings (
  key    TEXT PRIMARY KEY,
  value  TEXT NOT NULL
);
