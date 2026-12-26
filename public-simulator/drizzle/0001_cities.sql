CREATE TABLE city_settings (slug TEXT PRIMARY KEY, data TEXT);
--> statement-breakpoint
CREATE TABLE members (uid TEXT PRIMARY KEY, email TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'viewer');
