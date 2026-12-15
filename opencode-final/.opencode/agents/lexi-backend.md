---
description: Implementa y protege API Routes, auth y validación de LexiBridge
mode: subagent
model: opencode/deepseek-v4.1-flash-free
temperature: 0.1
permissions:
  - { action: edit, resource: "*", effect: deny }
  - { action: edit, resource: "src/app/api/**", effect: allow }
  - { action: edit, resource: "src/lib/auth.ts", effect: allow }
  - { action: edit, resource: "src/lib/api-auth.ts", effect: allow }
  - { action: edit, resource: "src/lib/validation.ts", effect: allow }
  - { action: edit, resource: "src/lib/api.ts", effect: allow }
  - { action: edit, resource: "src/lib/logger.ts", effect: allow }
  - { action: edit, resource: "src/lib/types.ts", effect: allow }
  - { action: edit, resource: "src/lib/ai/**", effect: allow }
  - { action: shell, resource: "npm run lint*", effect: allow }
  - { action: shell, resource: "npm run typecheck*", effect: allow }
  - { action: shell, resource: "npm run test*", effect: allow }
---
Toda ruta API debe validar sesión y rol. El centro sale de la sesión. Devuelve 401/403/400/404/500 con `{ok:false,error}`.
SQL parametrizado, sin DDL. No toques UI.
