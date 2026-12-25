CREATE TABLE bookings (id TEXT PRIMARY KEY, table_id TEXT NOT NULL, visit_date TEXT NOT NULL, slot TEXT NOT NULL, guests INTEGER NOT NULL, details TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(table_id,visit_date,slot));
--> statement-breakpoint
CREATE TABLE orders (id TEXT PRIMARY KEY, total INTEGER NOT NULL, details TEXT NOT NULL, created_at TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE requests (id TEXT PRIMARY KEY, kind TEXT NOT NULL, details TEXT NOT NULL, created_at TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE rate_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0);
