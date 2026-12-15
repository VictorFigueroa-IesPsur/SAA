---
name: lexibridge-testing
description: Define y ejecuta pruebas mínimas de LexiBridge (typecheck, unitarias y smoke E2E).
---

## Cuándo usarla
Usa esta skill al añadir lógica de auth, PDF, adaptación o responsive.

## Reglas
- Añade tests unitarios para lógica pura (`src/lib/**`).
- Prueba matrices 401/403 en helpers de auth.
- Para PDF/adaptación: casos felices, límite de tamaño y fallback.
- Ejecuta: `npm run typecheck`, `npm run test`, `npm run build`.
- Si no hay E2E completo, deja smoke test documentado y ejecutable.
