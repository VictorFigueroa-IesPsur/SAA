---
name: lexibridge-security
description: Aplica autenticación, autorización por rol y validación segura en API Routes de LexiBridge.
---

## Cuándo usarla
Usa esta skill al tocar `src/app/api/**`, `src/lib/auth.ts` o validación.

## Reglas
- Toda API de datos usa `requireApiSession()`; escrituras usan `requireApiRole(["docente","admin_centro"])`.
- `centroId` y `usuarioId` salen de la sesión, nunca del body/query para identidad.
- Respuestas: `okResponse`/`errorResponse`; códigos 400/401/403/404/429/500.
- Valida longitudes, enums y URLs (`https:` o rutas internas permitidas).
- No registres secretos, PINs ni cookies.
- Rate limit en login y endpoints costosos (STT/TTS/adapt).
