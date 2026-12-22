CREATE TABLE inquiries (
  id TEXT PRIMARY KEY,
  campus TEXT NOT NULL,
  email TEXT NOT NULL,
  cohort TEXT NOT NULL,
  plan TEXT NOT NULL,
  source TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'New',
  created INTEGER NOT NULL,
  consent TEXT NOT NULL,
  UNIQUE (email, campus)
);
--> statement-breakpoint
CREATE TABLE cohorts (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  track TEXT NOT NULL,
  created INTEGER NOT NULL,
  closed INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE attempts (
  cohort TEXT NOT NULL REFERENCES cohorts(id),
  participant TEXT NOT NULL,
  phase INTEGER NOT NULL,
  score INTEGER NOT NULL,
  missed INTEGER NOT NULL,
  PRIMARY KEY (cohort,participant,phase)
);
--> statement-breakpoint
CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  plan TEXT NOT NULL,
  link TEXT UNIQUE,
  short_url TEXT,
  gateway_id TEXT UNIQUE,
  gross INTEGER NOT NULL DEFAULT 0,
  refunded INTEGER NOT NULL DEFAULT 0,
  checked INTEGER
);
--> statement-breakpoint
CREATE TABLE events (
  day TEXT NOT NULL,
  activity TEXT NOT NULL,
  source TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(day, activity, source)
);
