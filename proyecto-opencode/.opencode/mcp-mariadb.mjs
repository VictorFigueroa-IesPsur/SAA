import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
if (existsSync(".env")) process.loadEnvFile(".env");

const env = {
  ...process.env,
  MYSQL_HOST: "127.0.0.1",
  MYSQL_PORT: process.env.MYSQL_PORT || process.env.DB_PORT || process.env.MARIADB_PORT || "3306",
  MYSQL_USER: process.env.MYSQL_USER || process.env.DB_USER || process.env.MARIADB_USER || "lexibridge_db",
  MYSQL_PASS: process.env.MYSQL_PASS || process.env.DB_PASS || process.env.DB_PASSWORD || process.env.MARIADB_PASSWORD || process.env.MARIADB_ROOT_PASSWORD || "lexi_app_pass_2026",
  MYSQL_DB: process.env.MYSQL_DB || process.env.DB_NAME || process.env.DB_DATABASE || process.env.MARIADB_DATABASE || "lexibridge_db"
};

const pkgDir = resolve(__dirname, "node_modules/@benborla29/mcp-server-mysql");
const pkg = JSON.parse(readFileSync(resolve(pkgDir, "package.json"), "utf8"));
const binRel = typeof pkg.bin === "string" ? pkg.bin : Object.values(pkg.bin)[0];

const child = spawn(process.execPath, [resolve(pkgDir, binRel)], { stdio: "inherit", env });
child.on("exit", (code) => process.exit(code ?? 0));
