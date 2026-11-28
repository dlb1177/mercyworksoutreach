// A stand-in for Cloudflare D1 that runs on Node's built-in SQLite, so the tests and
// the local preview need nothing installed. It covers only what the sign-up uses.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

export const SCHEMA = readFileSync(new URL("../schema.sql", import.meta.url), "utf8");

export function makeD1() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA);
  const statement = (sql, params = []) => ({
    bind: (...p) => statement(sql, p),
    first: async () => db.prepare(sql).get(...params) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...params) }),
    run: async () => {
      const r = db.prepare(sql).run(...params);
      return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } };
    },
  });
  return {
    prepare: (sql) => statement(sql),
    batch: async (statements) => { const out = []; for (const s of statements) out.push(await s.run()); return out; },
    sqlite: db,
  };
}
