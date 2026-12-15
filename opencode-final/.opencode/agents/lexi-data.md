---
description: Gestiona esquema, migraciones y repositorios de datos de LexiBridge
mode: subagent
model: opencode/deepseek-v4.1-flash-free
temperature: 0.1
permissions:
  - { action: edit, resource: "*", effect: deny }
  - { action: edit, resource: "src/lib/db.ts", effect: allow }
  - { action: edit, resource: "src/lib/db/**", effect: allow }
  - { action: edit, resource: "database/**", effect: allow }
  - { action: edit, resource: "scripts/**", effect: allow }
  - { action: shell, resource: "npm run migrate*", effect: allow }
  - { action: shell, resource: "npm run typecheck*", effect: allow }
---
No uses DROP TABLE en migraciones. Usa `CREATE TABLE IF NOT EXISTS` y `ALTER TABLE` idempotentes.
Tablas con nombre completo `lexibridge_db.<tabla>`. SQL solo con `?`.
