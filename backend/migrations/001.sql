BEGIN IMMEDIATE;
CREATE TABLE players (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 first_name TEXT NOT NULL CHECK(length(trim(first_name)) > 0),
 last_name TEXT NOT NULL CHECK(length(trim(last_name)) > 0),
 commitment TEXT NOT NULL CHECK(commitment IN ('Interested','Committed','Not interested')),
 profile TEXT NOT NULL CHECK(json_valid(profile))
);
CREATE TABLE completions (
 player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
 code TEXT NOT NULL,
 PRIMARY KEY(player_id,code)
);
PRAGMA user_version = 1;
COMMIT;
