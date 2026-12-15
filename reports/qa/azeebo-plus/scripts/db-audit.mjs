// Azeebo+ QA — Database integrity audit (read-only)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { Client } = require('/Users/deprof/www/azeebo+/node_modules/pg');

const pass = process.env.DB_PASS || 'azeebo_dev_2024';
const out = { startedAt: new Date().toISOString(), databases: [] };
const sql = (s) => s.replace(/"/g, '""');

async function connect(db = 'postgres') {
  const c = new Client({ host: 'localhost', port: 5432, user: 'azeebo', password: pass, database: db, connectionTimeoutMillis: 5000 });
  await c.connect();
  return c;
}

const root = await connect('postgres');
const dbs = (await root.query("select datname from pg_database where datname like 'azeebo%' order by 1")).rows.map((r) => r.datname);
await root.end();

for (const db of dbs) {
  const rec = { database: db, connected: false, tables: 0, rowCounts: {}, migrations: null, emptyTables: [], totalRows: 0 };
  let c;
  try {
    c = await connect(db);
    rec.connected = true;
    const tbls = (await c.query("select tablename from pg_tables where schemaname='public' order by 1")).rows.map((r) => r.tablename);
    rec.tables = tbls.length;
    for (const t of tbls) {
      try {
        const r = await c.query(`select count(*)::int as c from public."${sql(t)}"`);
        rec.rowCounts[t] = r.rows[0].c;
        rec.totalRows += r.rows[0].c;
        if (r.rows[0].c === 0) rec.emptyTables.push(t);
      } catch (e) { rec.rowCounts[t] = `ERR:${String(e.message).slice(0, 60)}`; }
    }
    try {
      const m = await c.query(`select count(*) filter (where finished_at is not null and rolled_back_at is null)::int as applied,
                                             count(*) filter (where finished_at is null)::int as unfinished,
                                             count(*) filter (where rolled_back_at is not null)::int as rolled_back,
                                             count(*)::int as total from public._prisma_migrations`);
      rec.migrations = m.rows[0];
      if (m.rows[0].unfinished > 0 || m.rows[0].rolled_back > 0) {
        const bad = await c.query(`select migration_name, started_at, rolled_back_at, left(coalesce(logs,''), 300) as logs from public._prisma_migrations where finished_at is null or rolled_back_at is not null order by started_at desc`);
        rec.failedMigrations = bad.rows;
      }
    } catch (e) { rec.migrations = { error: String(e.message).slice(0, 120) }; }
  } catch (e) {
    rec.error = String(e.message).slice(0, 160);
  } finally { if (c) await c.end().catch(() => {}); }
  out.databases.push(rec);
}

out.finishedAt = new Date().toISOString();
fs.writeFileSync('reports/qa/azeebo-plus/BROWSER-EVIDENCE/database-audit-results.json', JSON.stringify(out, null, 2));
for (const d of out.databases) {
  const nonEmpty = Object.entries(d.rowCounts).filter(([, v]) => typeof v === 'number' && v > 0).map(([k, v]) => `${k}=${v}`).join(',');
  console.log(`${d.database}: conn=${d.connected} tables=${d.tables} totalRows=${d.totalRows} mig=${JSON.stringify(d.migrations)} nonEmpty=[${nonEmpty.slice(0, 300)}]${d.error ? ' ERR=' + d.error : ''}`);
}
