# Tasks

## Baseline / multiagente
- [x] T1. Crear `AGENTS.md` real y roster de agentes en `.opencode/agents/`.
  - Verificación: archivos existen y modelos son `opencode/*-free`.
- [x] T2. Limpiar `opencode.json` (sin MCP MariaDB, modelos free) y skills de seguridad/testing.
  - Verificación: JSON válido.

## Seguridad
- [x] T3. Añadir sesión de usuario (centro+usuario+PIN hash scrypt) y helper `requireApiSession/requireApiRole`.
  - Verificación: login/logout y cookie v2.
- [x] T4. Proteger API materials/dictionary/sessions/STT/TTS; centro desde sesión.
  - Verificación: 401 sin cookie, 403 alumno.

## Datos
- [x] T5. Migraciones idempotentes para `pin_hash`, `MEDIUMTEXT`, metadatos PDF e índices.
  - Verificación: `npm run migrate` (cuando hay DB).

## PDF / adaptación
- [x] T6. PDF local con pdfjs-dist y OCR bajo demanda con tesseract.js.
  - Verificación: componente carga y build compila.
- [x] T7. Motor de adaptación v2 (sin truncado, métricas, editable) + fallback local.
  - Verificación: tests unitarios.

## Responsive / QA
- [x] T8. Pasada responsive 320-1920 en layout/nav/tabs/forms/cards.
  - Verificación: build + revisión CSS.
- [x] T9. Scripts typecheck/test y pruebas básicas.
  - Verificación: `npm run typecheck`, `npm run test`, `npm run build`.
