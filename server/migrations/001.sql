CREATE TABLE users (
 id INTEGER PRIMARY KEY,
 username TEXT NOT NULL UNIQUE COLLATE NOCASE,
 hash TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('admin','tecnico','solicitante'))
) STRICT;
