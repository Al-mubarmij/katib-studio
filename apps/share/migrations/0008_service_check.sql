-- The deep health check (G-3, ADR 0240 §2): `GET /health?key=<HEALTH_KEY>` writes this one row
-- each time it runs (`src/healthRoutes.ts`), because the failure a check has to find is a D1
-- that answers reads and refuses writes. One row only, `id` 1, and `at` is when the last check
-- wrote it, in milliseconds since the epoch, as every time in `0003_shared_projects.sql`. It
-- holds nothing about anyone.

CREATE TABLE service_check (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  at INTEGER NOT NULL
);
