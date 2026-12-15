import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";

const root = process.cwd();
const dir = path.join(root, "database", "migrations");
const files = fs.existsSync(dir)
  ? fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()
  : [];

const useSsl = /^(1|true|yes)$/i.test((process.env.DB_SSL ?? "").trim());
const config = {
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "lexibridge_db",
  multipleStatements: true,
  ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
};

const conn = await mysql.createConnection(config);
await conn.execute(`CREATE TABLE IF NOT EXISTS lexibridge_db.schema_migrations (id VARCHAR(190) PRIMARY KEY, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
for (const file of files) {
  const [rows] = await conn.execute(`SELECT id FROM lexibridge_db.schema_migrations WHERE id = ?`, [file]);
  if (Array.isArray(rows) && rows.length > 0) { console.log(`[migrate] skip ${file}`); continue; }
  const sql = fs.readFileSync(path.join(dir, file), "utf8");
  console.log(`[migrate] apply ${file}`);
  const statements = sql.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean);
  for (const stmt of statements) {
    try {
      await conn.query(stmt);
    } catch (e) {
      const msg = String(e?.message || e);
      if (/Duplicate column|exists|Duplicate key|already exists|Can't DROP/i.test(msg)) {
        console.log(`[migrate] skip stmt (${msg.slice(0, 90)})`);
      } else {
        throw e;
      }
    }
  }
  await conn.execute(`INSERT INTO lexibridge_db.schema_migrations (id) VALUES (?)`, [file]);
}
await conn.end();
console.log("[migrate] done");
