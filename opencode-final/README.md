# LexiBridge

Plataforma educativa inclusiva B2B (Next.js 15) para adaptar contenidos a perfiles visual, auditivo, cognitivo y LSE.

## Funcionalidades
- Login por centro + usuario + PIN (sesión firmada en servidor).
- Roles: `admin_centro`, `docente`, `estudiante`. Solo docentes/admin crean/editan/borran.
- Adaptación de contenidos: lectura fácil, ideas clave, glosario, pasos y glosas LSE.
- Importación de PDF en cliente (sin subir el archivo al servidor) con OCR bajo demanda (`tesseract.js`).
- TTS (`/api/tts`) y STT (`/api/stt`, Groq Whisper opcional).
- Dashboard, biblioteca, estudio y vista de signos.
- Responsive móvil/escritorio y controles de accesibilidad.

## Requisitos
- Node.js 20+
- MariaDB 10.6+ / TiDB

## Desarrollo local
```bash
npm install
cp .env.example .env
# Configura DB_* y AUTH_SECRET
npm run migrate
npm run dev
```

## Base de datos
- Esquema/seed: `database/lexibridge_schema_seed.sql`
- Migraciones idempotentes: `database/migrations/*.sql`
- Ejecutar migraciones:
```bash
npm run migrate
```

## Variables de entorno
Ver `.env.example`.

- `AUTH_SECRET`: obligatorio en producción.
- `ALLOW_DEMO_PIN=true`: permite PIN demo `1234` cuando el usuario no tiene hash (solo para demo/migración inicial).
- `GROQ_API_KEY`: opcional para STT.
- `ADAPT_PROVIDER=local`: por defecto, sin IA externa.

## Despliegue en Vercel
1. Importar el repositorio en Vercel.
2. Configurar variables `DB_*`, `AUTH_SECRET` y (opcional) `GROQ_API_KEY`.
3. Build command: `npm run build` (por defecto).
4. La app no requiere BD en build; las páginas con datos usan fallback controlado.
5. Ejecutar migraciones contra la BD de producción antes de usar login por PIN:
   ```bash
   npm run migrate
   ```

> Nota: los PDF se procesan en el navegador. No se almacenan archivos PDF en el servidor.

## QA
```bash
npm run typecheck
npm run test
npm run build
```

## OpenSpec / agentes
- Configuración: `openspec/config.yaml`
- Cambio actual: `openspec/changes/full-platform-hardening/`
- Agentes: `.opencode/agents/`
- Guía del proyecto: `AGENTS.md`
