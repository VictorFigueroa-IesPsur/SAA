# Design

## Auth
- Cookie firmada `lexibridge_session` con formato `v2.centroId.usuarioId.exp.sig`.
- PIN con `scryptSync` + salt aleatorio; comparación timing-safe.
- `getSession()` lee cookie; `requireApiSession()` devuelve 401; `requireApiRole()` devuelve 403.
- Compatibilidad: si no hay columna `pin_hash`, login por PIN demo usa fallback controlado solo cuando `ALLOW_DEMO_PIN=true` o en desarrollo; se recomienda migración.

## PDF
- Extracción en cliente. `pdfjs-dist` para texto; si una página no tiene texto suficiente, se ofrece OCR.
- OCR con `tesseract.js` worker local desde `/vendor/`.
- No se sube PDF. Solo se guarda texto/metadatos.

## Adaptación
- `src/lib/adaptation/*` genera lectura fácil, ideas, pasos, glosario, métricas y glosas.
- UI editable; se guarda el resultado aplicado.
- IA externa opcional desactivada por defecto (`ADAPT_PROVIDER=local`).

## Responsive
- Quitar min-width rígidos, usar `clamp()`, `min-w-0`, `overflow-wrap:anywhere`, `dvh`.
- Tabs móviles en columna; nav compacta.
