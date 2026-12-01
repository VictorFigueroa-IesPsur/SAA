# LexiBridge

**Un puente entre todas las formas de aprender.** Plataforma SaaS B2B educativa construida con Next.js 15 (App Router), TypeScript, Tailwind CSS y MariaDB/`mysql2/promise`. Sin APIs de pago: la voz y el reconocimiento usan las capacidades nativas del navegador y la adaptación multimodal se calcula con algoritmos locales.

## Puesta en marcha local

1. Instala dependencias:

   ```bash
   npm install
   ```

2. Crea la base de datos con `database/lexibridge_schema_seed.sql` y copia `.env.example` a `.env.local`, ajustando las credenciales:

   ```bash
   cp .env.example .env.local
   ```

3. Arranca la aplicación:

   ```bash
   npm run dev
   ```

   Abre <http://localhost:3000>.

## Variables de entorno

| Variable | Descripción |
|---|---|
| `DB_HOST` | Host de MariaDB/TiDB Cloud alcanzable desde Vercel (nunca `127.0.0.1` en serverless) |
| `DB_PORT` | Puerto (3306 por defecto) |
| `DB_USER` | Usuario de base de datos |
| `DB_PASSWORD` | Contraseña |
| `DB_NAME` | `lexibridge_db` |
| `DB_SSL` | `false` en local; `true` en Vercel + TiDB Cloud (con `rejectUnauthorized: false`) |
| `AUTH_SECRET` | Secreto largo y aleatorio para firmar la cookie de sesión |

## Arquitectura

- `src/app/page.tsx`: Server Component con `dynamic = "force-dynamic"` que hidrata el cliente con centros, usuarios, materiales, signos, sesiones y KPIs reales.
- `src/lib/db.ts`: pool de `mysql2/promise` con SSL opcional. Todas las consultas usan marcadores `?`, nombres completos de tabla (`lexibridge_db.*`) y `WHERE` explícito en borrados.
- `src/app/api/auth/login|logout|me`, `materials`, `materials/[id]`, `dictionary`, `sessions`, `tts`, `transcribe`, `sign-photo/[id]`: Route Handlers con validación y respuestas JSON `{ ok, data, error }`. El Login verifica `centros_educativos.codigo_acceso` con SQL parametrizada y deja una cookie HTTP-only firmada `lexibridge_center_id`.
- `src/components`: aula sensorial adaptativa (4 perfiles), pasaporte de accesibilidad, regla de lectura magnética, barra B2B, navbar con centro autenticado, estudio multimodal, semáforo de complejidad, visor fotográfico LSE, panel de impacto y biblioteca.
- `src/lib/lexi.ts`: simplificación léxica/sintáctica (Lectura Fácil UNE 153101 EX), pasos numerados, glosario y conversión a glosas LSE con estructura SOV.

## Despliegue en Vercel

1. Importa el repositorio en Vercel con el preset **Next.js** y Root Directory `opencode-final`.
2. Configura las variables de entorno anteriores con `DB_SSL=true` y los valores de tu instancia MariaDB/TiDB Cloud. En Vercel, `127.0.0.1` apunta a la propia función y no funciona.
3. Redespliega tras guardar el Root Directory o las variables. La capa de datos se ejecuta en Runtime Node.js; no se usan APIs externas de pago.

## Accesibilidad

- Alto contraste, espaciado para dislexia, escala tipográfica 90–140 % y guía de lectura con persistencia en `localStorage`.
- `role="region"`, `aria-live`, `aria-pressed`, foco visible y navegación por teclado en las pestañas.
- Iconos con `aria-label`; vídeo y avatar con etiquetas accesibles; degradación controlada sin cámara o micrófono.

## Verificación

```bash
npm run build
```
