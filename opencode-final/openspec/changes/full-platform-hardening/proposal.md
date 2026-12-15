# Proposal: full-platform-hardening

## Objetivo
Dejar LexiBridge listo para Vercel con sistema multiagente OpenSpec, seguridad por sesión/rol, PDF+OCR en cliente, adaptación de contenidos mejorada, responsive 100% y QA básico.

## Alcance
- AGENTS.md real y agentes `.opencode/agents/*`.
- Skills de proyecto para seguridad y testing.
- Auth sesión usuario+centro con PIN (scrypt) y cookie firmada.
- AuthZ en todas las API de datos; centro desde sesión.
- Migraciones idempotentes (pin_hash, MEDIUMTEXT, metadatos PDF, índices).
- PDF/OCR en cliente (pdfjs-dist + tesseract.js), sin subir PDF al servidor.
- Motor de adaptación local v2 editable + fallback local.
- Responsive 320-1920 y fixes de accesibilidad.
- Scripts typecheck/test/build y reporte.

## Riesgos
- BD existente sin columnas nuevas: se mitiga con migraciones y código tolerante.
- OCR pesado: carga bajo demanda y solo para páginas sin texto.
- Sin DB en build: páginas ya usan fallback demo; APIs devuelven errores controlados.

## Criterios de aceptación
- APIs sensibles devuelven 401/403 sin sesión/rol.
- Alumno no puede crear/borrar material ni añadir signos.
- PDF de texto se extrae en cliente; PDF escaneado puede usar OCR.
- Adaptación no trunca a 6 frases y es editable.
- No hay scroll horizontal en 320px.
- `npm run build` pasa.
