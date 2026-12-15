# LexiBridge

## Propósito
LexiBridge es una plataforma educativa inclusiva B2B para adaptar contenidos a perfiles visual, auditivo, cognitivo y de Lengua de Signos Española (LSE). Está pensada para centros educativos y debe poder desplegarse en Vercel desde el repositorio.

## Stack real
- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS 3.4
- MariaDB / TiDB (`mysql2/promise`)
- TTS: `msedge-tts` + fallback navegador
- STT: Groq Whisper (`GROQ_API_KEY`) + Web Speech API fallback
- PDF/OCR en cliente: `pdfjs-dist` + `tesseract.js` (solo al usar OCR)
- OpenSpec para cambios

## Estructura
- `src/app/` — páginas y API routes
- `src/components/` — UI
- `src/lib/` — auth, validación, BD, adaptación, PDF
- `database/` — esquema/migraciones/seed
- `scripts/` — migraciones y utilidades
- `openspec/` — configuración, specs y cambios
- `.opencode/` — agentes, skills y plugins

## Comandos
```bash
npm run dev
npm run lint
npm run typecheck
npm run test
npm run build
npm run migrate
```

## Reglas no negociables
- No código sin cambio OpenSpec aprobado con `tasks.md`.
- No tocar archivos fuera del alcance del cambio.
- SQL solo parametrizado con `?`; nunca interpolar valores.
- Tablas siempre con nombre completo `lexibridge_db.<tabla>`.
- `DELETE`/`UPDATE` siempre con `WHERE` explícito.
- Toda API de datos exige sesión válida; el `centroId` sale de la sesión, no del body.
- Las acciones de escritura exigen rol `docente` o `admin_centro` verificado en servidor.
- El alumnado no crea, edita ni borra contenido.
- Sin secretos en código. `AUTH_SECRET` obligatorio en producción.
- No MCP/SQL destructivo. Migraciones versionadas e idempotentes.
- PDFs: procesar en cliente; no almacenar el PDF original en BD.
- OCR: solo bajo demanda cuando el PDF no tiene texto.
- Modelos de desarrollo/IA opcional: solo gratuitos (`opencode/*-free` u OpenRouter `:free`) con fallback local.
- Accesibilidad: WCAG 2.2, teclado, foco visible, `aria-label` en iconos, `alt` en imágenes.
- Responsive: sin scroll horizontal 320–1920, zoom 200%, controles >= 44px.

## Multiagente
| Agente | Modelo | Propiedad |
|---|---|---|
| `lexi-orchestrator` | `opencode/deepseek-v4.1-flash-free` | OpenSpec, docs, coordinación, gates |
| `lexi-spec` | `opencode/deepseek-v4.1-flash-free` | `openspec/**` |
| `lexi-frontend` | `opencode/deepseek-v4.1-flash-free` | `src/app/**` (sin `api`), `src/components/**`, CSS, `public/**` |
| `lexi-backend` | `opencode/deepseek-v4.1-flash-free` | `src/app/api/**`, `src/lib/auth.ts`, `src/lib/api-auth.ts`, `src/lib/validation.ts`, `src/lib/ai/**` |
| `lexi-data` | `opencode/deepseek-v4.1-flash-free` | `src/lib/db/**`, `database/**`, `scripts/**` |
| `lexi-lse` | `opencode/deepseek-v4.1-flash-free` | componentes LSE, `src/lib/lexi.ts`, glosas |
| `lexi-a11y-qa` | `opencode/deepseek-v4.1-flash-free` | `tests/a11y/**`, `docs/a11y/**` |
| `lexi-verifier` | `opencode/deepseek-v4.1-flash-free` | solo lectura; ejecuta gates |

## Definition of Done
- Cambio OpenSpec con tareas `[x]`.
- `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build` en verde.
- Sin regresiones de authz/roles.
- Sin scroll horizontal en móvil.
- Reporte de cambios y errores.
