CREATE TABLE equipment(
 id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL COLLATE NOCASE,
 type TEXT NOT NULL, brand TEXT NOT NULL, model TEXT NOT NULL,
 serial TEXT NOT NULL, location TEXT NOT NULL, updated TEXT NOT NULL,
 retired INTEGER NOT NULL DEFAULT 0 CHECK(retired IN (0,1))
) STRICT;
CREATE TRIGGER stable_code BEFORE UPDATE OF code ON equipment
BEGIN SELECT RAISE(ABORT,'immutable'); END;

CREATE TABLE requests(
 id INTEGER PRIMARY KEY, equipment TEXT NOT NULL REFERENCES equipment,
 user INTEGER NOT NULL REFERENCES users, reason TEXT NOT NULL, expected TEXT NOT NULL,
 created TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pendiente'
 CHECK(status IN ('pendiente','aprobada','entregada','rechazada','cancelada')),
 UNIQUE(id,equipment)
) STRICT;
CREATE UNIQUE INDEX one_open ON requests(equipment) WHERE status IN ('pendiente','aprobada');
CREATE INDEX by_user ON requests(user,id);

CREATE TABLE loans(
 id INTEGER PRIMARY KEY, request INTEGER NOT NULL UNIQUE, equipment TEXT NOT NULL REFERENCES equipment,
 delivered TEXT NOT NULL, deadline TEXT NOT NULL, extra INTEGER NOT NULL DEFAULT 0 CHECK(extra BETWEEN 0 AND 7),
 due TEXT GENERATED ALWAYS AS (date(deadline,'+'||extra||' days')) VIRTUAL NOT NULL,
 returned TEXT, condition TEXT, CHECK((returned IS NULL)=(condition IS NULL)),
 FOREIGN KEY(request,equipment) REFERENCES requests(id,equipment)
) STRICT;
CREATE UNIQUE INDEX one_active ON loans(equipment) WHERE returned IS NULL;

CREATE TABLE maintenance(
 id INTEGER PRIMARY KEY, equipment TEXT NOT NULL REFERENCES equipment, description TEXT NOT NULL,
 started TEXT NOT NULL, result TEXT, closed TEXT, CHECK((closed IS NULL)=(result IS NULL))
) STRICT;
CREATE UNIQUE INDEX one_service ON maintenance(equipment) WHERE closed IS NULL;

CREATE TABLE events(
 id INTEGER PRIMARY KEY, equipment TEXT NOT NULL REFERENCES equipment, actor INTEGER NOT NULL REFERENCES users,
 action TEXT NOT NULL, ref INTEGER, note TEXT, at TEXT NOT NULL
) STRICT;
CREATE INDEX by_date ON events(at);
CREATE VIEW catalog AS
 SELECT e.*,l.due,
 CASE WHEN e.retired THEN 'baja' WHEN m.id IS NOT NULL THEN 'mantenimiento'
 WHEN l.id IS NOT NULL THEN 'prestado' ELSE 'disponible' END state,
 CASE r.status WHEN 'pendiente' THEN 'en trámite' WHEN 'aprobada' THEN 'reservado' END occupation,
 (e.retired=0 AND m.id IS NULL AND l.id IS NULL AND r.id IS NULL) available
 FROM equipment e
 LEFT JOIN loans l ON l.equipment=e.id AND l.returned IS NULL
 LEFT JOIN maintenance m ON m.equipment=e.id AND m.closed IS NULL
 LEFT JOIN requests r ON r.equipment=e.id AND r.status IN ('pendiente','aprobada');
