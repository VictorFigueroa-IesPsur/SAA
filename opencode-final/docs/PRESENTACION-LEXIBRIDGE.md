# LexiBridge — Resumen del proyecto para presentación

> **Lema:** *Un puente entre todas las formas de aprender.*  
> **Tipo:** Plataforma educativa inclusiva B2B (SaaS) para centros educativos.  
> **Objetivo:** Adaptar contenidos docentes a distintas necesidades de acceso (visual, auditiva, cognitiva y Lengua de Signos Española) desde una sola plataforma web.

---

## 1. Visión general

LexiBridge permite a un centro educativo:

- **Autenticarse como institución B2B** mediante código de acceso.
- **Gestionar perfiles** de administración, docentes y alumnado.
- **Crear contenidos educativos** (solo profesorado/administración).
- **Adaptar automáticamente** cada contenido a 4 modalidades de accesibilidad.
- **Registrar sesiones de uso** y visualizar métricas de impacto inclusivo en un panel.
- **Consultar un visor LSE** con glosas, parámetros de la seña, recursos visuales y vídeos representativos.

El proyecto está orientado a ser **desplegable en Vercel**, con base de datos MariaDB/TiDB Cloud y sin APIs de pago obligatorias para las funciones base.

---

## 2. Stack tecnológico

| Capa | Tecnología | Uso en el proyecto |
|---|---|---|
| Framework | **Next.js 15.5.28** (App Router) | Ruteo, SSR/CSR, API Routes, renderizado de páginas. |
| Lenguaje | **TypeScript 5** | Tipado estricto de entidades, props, respuestas API y estado. |
| UI | **React 19** + **Tailwind CSS 3.4** | Componentes interactivos, diseño responsive y sistema visual. |
| Base de datos | **MariaDB / TiDB Cloud** + `mysql2/promise` | Persistencia relacional B2B, consultas SQL parametrizadas. |
| TTS | **msedge-tts** + Web Speech API | Lectura en voz: motor principal msedge-tts, fallback local del navegador. |
| STT | **Groq Whisper** (`whisper-large-v3-turbo`) | Transcripción de audio grabado y tiempo real por segmentos. |
| Auth | Cookie HTTP-only firmada (`AUTH_SECRET`) | Sesión de centro B2B con validación server-side. |
| Despliegue | **Vercel** | Hosting serverless, variables de entorno, build de producción. |

---

## 3. Funcionalidades principales

### 3.1. Acceso institucional B2B

- **Login por centro educativo** con selector de centro + código de acceso.
- **Cookie HTTP-only firmada** (`lexibridge_center_id`) con `AUTH_SECRET`.
- **Modo Demo** para acceso rápido por centro y fallback `CENTROS_DEMO` si la BD no responde.
- **Rutas protegidas**: el contenido de la plataforma se muestra solo con sesión válida.
- **Cierre de sesión** desde la barra de navegación.

**Aplicación:** Permite que cada centro acceda a sus propios datos (usuarios, materiales, sesiones, signos) con aislamiento por `centro_id`.

### 3.2. Pasaporte de accesibilidad / perfil activo

- Selección de usuario/perfil desde el panel para activar configuración sensorial.
- El perfil aplica automáticamente: **perfil sensorial**, **escala de fuente**, **módulo prioritario** y **rol activo**.
- El **rol activo** condiciona la interfaz: alumnado no ve creación de contenidos ni LexiBridge Sign completo.
- Perfiles soportados: `ninguno`, `visual`, `auditiva`, `cognitiva`, `lengua_signos`, `multimodal`.

**Aplicación:** Personaliza la experiencia al entrar, reduciendo fricción y aplicando ajustes de accesibilidad desde el inicio.

### 3.3. Estudio de Adaptación Multimodal

El núcleo pedagógico de la plataforma. Separa el flujo en pestañas por rol:

| Pestaña | Quién la ve | Función |
|---|---|---|
| **Contenido docente** | Docente/Admin | Crear, editar y guardar material educativo adaptado. |
| **Adaptación al alumnado** | Todos (alumnado solo esta y adaptaciones) | Consumir adaptaciones visual, auditiva y cognitiva. |
| **LexiBridge Sign** | Solo Docente/Admin | Espacio de signos/glosas LSE; bloqueado para alumnado por estar en versión no completa. |

#### Entrada docente
- Campos: asignatura, título, autor docente/admin, contenido original, descripción visual/audio.
- **Guardado en BD** mediante API `/api/materials`.
- **Restricción de rol**: la API rechaza con `403` si el autor es estudiante; la UI solo lista docentes/admin como autores.

#### Modo Visual
- Presentación clara del contenido con jerarquía tipográfica.
- **Audio TTS** para lectura del contenido.
- Ajustes sensoriales: contraste, escala tipográfica, guía/regla de lectura.
- Pensado para alumnado con baja visión, fatiga visual o preferencia auditiva de apoyo.

#### Modo Auditivo
- **Transcripción de clase** visible y editable en contexto docente.
- **Grabación y transcripción** con Groq Whisper (`/api/stt`).
- **Tiempo real por segmentos**: captura audio por bloques (~4.5s) y los envía a Groq para transcripción continua.
- Indicadores de estado accesibles (`aria-live`).

#### Modo Cognitivo
- **Simplificación a Lectura Fácil** con motor local (`simplifyText`).
- Genera: **ideas clave**, **texto simplificado**, **glosario** y **pasos uno por uno**.
- Muestra métricas de reducción (palabras originales vs simplificadas).
- **Lectura guiada por pasos** con TTS y resaltado del paso actual.
- Enfoque: simplificar y espaciar, no solo “ver mejor”.

#### Modo LexiBridge Sign (docente/admin)
- **Cámara de apoyo visual** (`getUserMedia`) para el usuario; sin detección automática falsa.
- **Selección manual de gesto/glosa** y locución TTS en español.
- **Texto/voz a glosas LSE**: convierte texto a glosas y muestra secuencia con imágenes/fotogramas.
- Reproductor secuencial, controles de pausa/continuar/detener y ficha del signo.
- **Bloqueado para alumnado**: no aparece en navegación de alumno y `/signos` redirige/avisa.

### 3.4. Visor de Signos LSE (`/signos`)

- Galería de signos con búsqueda y filtro por categoría.
- Ficha por signo: glosa, palabra clave, categoría, configuración manual, ubicación espacial, movimiento, expresión facial.
- **Imagen estática** desde `url_foto` o generada por `/api/sign-photo/[id]` (SVG didáctico de alto contraste).
- **Vídeo representativo**: enlace a recurso externo (ej. SpreadTheSign) y reproducción inline si el recurso es MP4/WebM directo.
- **Dactilología** de apoyo para deletreo.
- Acceso restringido a profesorado/admin en la experiencia actual.

### 3.5. Biblioteca de materiales

- Listado de materiales del centro.
- Consulta de contenido original, lectura fácil, pasos cognitivos, glosas y metadatos.
- Eliminación/gestión según permisos y flujo de API.
- Sirve como repositorio de recursos adaptados reutilizables.

### 3.6. Panel de impacto / Dashboard

- KPIs del centro: sesiones, horas ahorradas, latencia media, distribución por módulo.
- Visualización de actividad y métricas de accesibilidad.
- Datos obtenidos desde MariaDB con consultas agregadas por `centro_id`.

### 3.7. Accesibilidad transversal (WCAG 2.2)

- **Escala de fuente** global (`--lexi-font-scale`).
- **Modo alto contraste** (`data-contrast="high"`).
- **Perfil dislexia/foco** y **lectura fácil cognitiva** diferenciados.
- **Regla/guía de lectura**.
- **Regiones ARIA vivas** (`aria-live`, `role="status"`, `role="alert"`).
- **Navegación por teclado**, foco visible, `aria-label` en botones de icono, `alt` en imágenes.
- **Sin SQL destructiva** en operación normal; consultas parametrizadas.

### 3.8. API interna (Next.js Route Handlers)

| Endpoint | Método | Función |
|---|---|---|
| `/api/auth/login` | POST | Login por centro/código, emite cookie de sesión. |
| `/api/auth/logout` | POST | Cierra sesión. |
| `/api/auth/me` | GET | Devuelve sesión/centro actual. |
| `/api/materials` | GET/POST | Lista/crea materiales. POST valida rol docente/admin. |
| `/api/materials/[id]` | GET/PUT/DELETE | Operaciones sobre material concreto. |
| `/api/dictionary` | GET/POST | Diccionario LSE por centro/global. |
| `/api/sessions` | GET/POST | Registro y consulta de sesiones de accesibilidad. |
| `/api/stt` | POST | Transcripción audio con Groq Whisper. |
| `/api/tts` | GET | Síntesis de voz con msedge-tts. |
| `/api/transcribe` | POST | Endpoint de transcripción (según implementación interna). |
| `/api/sign-photo/[id]` | GET | Genera SVG didáctico de signo/dactilología. |

---

## 4. Modelo de datos (MariaDB)

Base: `lexibridge_db`. Tablas principales:

| Tabla | Propósito | Campos clave |
|---|---|---|
| `centros_educativos` | Clientes B2B | nombre, tipo, ciudad, plan, alumnos_activos, `codigo_acceso` |
| `usuarios` | Docentes, admin y alumnado | centro_id, nombre, email, rol, perfil_accesibilidad, contraste, escala_fuente |
| `materiales_educativos` | Contenido adaptado | autor_id, asignatura, título, original, lectura fácil, pasos JSON, audio-descripción, transcripción, glosas JSON |
| `diccionario_signos` | Glosas LSE | palabra_clave, glosa_lse, categoría, parámetros LSE, `url_foto`, `url_video` |
| `sesiones_accesibilidad` | Métricas de uso | usuario/material, módulo, motor, latencia, tiempo ahorrado, fecha |

**Reglas de integridad:**
- FKs con `ON DELETE CASCADE` para datos dependientes del centro/usuario.
- `sesiones_accesibilidad.material_id` con `ON DELETE SET NULL`.
- Nombres completos de tabla en consultas: `lexibridge_db.<tabla>`.

---

## 5. Skills del proyecto (OpenCode)

Las skills son guías especializadas cargadas por OpenCode cuando la tarea lo requiere. En este proyecto viven en `.opencode/skills/`.

| Skill | Archivo | Funcionalidad | Aplicación en LexiBridge |
|---|---|---|---|
| **ui-design-system-craft** | `.opencode/skills/ui-design-system-craft/SKILL.md` | Define criterios de diseño visual: paleta SaaS educativa, tarjetas, jerarquía, espaciado, responsive mobile-first, codificación por módulo. | Mantiene coherencia visual en landing, login, dashboard, estudio, biblioteca y signos; evita UI inconsistente al añadir pantallas/componentes. |
| **wcag-inclusive-ux** | `.opencode/skills/wcag-inclusive-ux/SKILL.md` | Guía implementación WCAG 2.2 AAA: contraste, dislexia/espaciado, escalado tipográfico, semántica ARIA, foco visible, estados accesibles. | Asegura que toolbar de accesibilidad, formularios, tabs, paneles y mensajes dinámicos sean utilizables con teclado/lector de pantalla. |
| **lse-sign-experience** | `.opencode/skills/lse-sign-experience/SKILL.md` | Define la experiencia LSE bidireccional: cámara/signos a voz, texto/voz a glosas, avatar/fotogramas, ficha de parámetros de seña. | Orienta el diseño del panel Sign y visor LSE: glosas, parámetros manuales/espaciales/movimiento/expresión, degradación controlada sin cámara. |

**Valor en presentación:** las skills funcionan como “estándares de ejecución” para que la IA/desarrollo mantenga calidad visual, accesibilidad y dominio LSE.

---

## 6. MCPs configurados

Los MCP (Model Context Protocol) conectan OpenCode con herramientas externas. Configurados en `opencode.json`.

| MCP | Tipo | Comando/paquete | Funcionalidad | Aplicación en LexiBridge |
|---|---|---|---|---|
| **context7** | local | `npx -y @upstash/context7-mcp` | Recupera documentación actualizada de librerías/frameworks. | Consultar docs vigentes de Next.js, React, Tailwind, mysql2, Vercel, etc., evitando respuestas desactualizadas. |
| **sequential-thinking** | local | `npx -y @modelcontextprotocol/server-sequential-thinking` | Razonamiento paso a paso estructurado para problemas complejos. | Descomponer cambios multiarchivo (auth, BD, UI, accesibilidad) con menor riesgo de regresión. |
| **mariadb-lexibridge** | local | `uvx mariadb-mcp-server` | MCP de MariaDB para inspección/operación de BD vía protocolo MCP. | Inspeccionar esquema, validar datos seed, depurar consultas y estado de tablas durante el desarrollo. |

> **Nota de seguridad:** `mariadb-lexibridge` hereda credenciales desde `.env`/variables del entorno; no debe exponerse con credenciales sensibles en repositorios públicos.

---

## 7. Providers configurados

### 7.1. Providers de OpenCode (`opencode.json`)

| Provider | SDK | Modelo | Rol configurado |
|---|---|---|---|
| **Google AI Studio** | `@ai-sdk/google` | `gemini-2.5-flash` | Modelo principal (`model`): diseño UI/UX y arquitectura. |
| **Groq LPU** | `@ai-sdk/groq` | `llama-3.3-70b-versatile` | Modelo rápido (`small_model`): iteración rápida y SQL. |

**Aplicación:** Permite usar un modelo potente para decisiones de diseño/arquitectura y otro rápido para cambios iterativos o consultas técnicas.

### 7.2. Providers/servicios externos de la app

| Servicio | Uso | Integración en proyecto |
|---|---|---|
| **Groq Whisper** | Speech-to-text | `/api/stt` transcribe audio; AuditoryPanel usa grabación y tiempo real por segmentos. Requiere `GROQ_API_KEY`. |
| **Microsoft Edge TTS (`msedge-tts`)** | Text-to-speech | `/api/tts` genera audio en español (`es-ES-ElviraNeural` por defecto); `useAudioPlayer` lo usa como respaldo/alternativa fiable. |
| **Web Speech API** | TTS/STT local del navegador | Fallback/soporte local cuando aplica; reduce dependencia externa. |
| **MariaDB / TiDB Cloud** | Base de datos | Persistencia B2B; en Vercel requiere host alcanzable y SSL según proveedor. |
| **Vercel** | Hosting | Despliegue de frontend + API routes + variables de entorno. |

---

## 8. Plugins de OpenCode

Plugins locales en `.opencode/plugins/`. Añaden guardarraíles automáticos durante el desarrollo asistido.

| Plugin | Evento/hook | Funcionalidad | Aplicación en LexiBridge |
|---|---|---|---|
| **wcag-guard** | `file.edited` en `.tsx` | Inspecciona el archivo editado y avisa si detecta `<img>` sin `alt` o botones de icono sin `aria-label`/`aria-labelledby`. | Previene regresiones de accesibilidad en componentes UI, especialmente en paneles, tarjetas y botones con iconos. |
| **sql-safety-auditor** | `tool.execute.before` | Bloquea payloads con SQL destructivo: `DROP DATABASE`, `TRUNCATE TABLE`, o `DELETE FROM` sin `WHERE`. | Protege la BD del proyecto durante operaciones asistidas; refuerza la regla de no SQL destructiva. |
| **dev-telemetry** | `tool.execute.after` | Registra en `docs/evidencias-opencode.md` la herramienta ejecutada con timestamp. | Genera trazabilidad/evidencia del proceso de desarrollo para auditoría, seguimiento o memoria técnica. |

**Valor en presentación:** los plugins convierten buenas prácticas (accesibilidad, seguridad SQL, trazabilidad) en controles automáticos.

---

## 9. Estructura funcional del repositorio

```text
opencode-final/
├── database/
│   └── lexibridge_schema_seed.sql      # Esquema + datos sintéticos
├── docs/                               # Evidencias y documentación
├── public/                             # Logo y assets estáticos
├── src/
│   ├── app/                            # App Router, páginas y API routes
│   │   ├── api/                        # auth, materials, dictionary, sessions, stt, tts, sign-photo...
│   │   ├── dashboard/ estudio/ signos/ biblioteca/ login/
│   ├── components/                     # UI, paneles, hooks, providers, navbar
│   └── lib/                            # db, auth, types, lexi, validation, tts, etc.
├── .opencode/
│   ├── skills/                         # Skills de dominio del proyecto
│   └── plugins/                        # Guardarraíles de desarrollo
├── opencode.json                       # Providers, MCPs y configuración OpenCode
└── package.json
```

---

## 10. Flujo de demostración recomendado (para presentar)

1. **Login B2B**: entrar con código de centro o modo Demo.
2. **Dashboard**: mostrar KPIs de impacto inclusivo.
3. **Pasaporte/perfil**: activar perfil de alumno (visual/cognitivo/auditiva).
4. **Estudio**: mostrar cómo el alumnado ve adaptaciones, pero no edición de contenidos.
5. **Perfil docente**: entrar como docente/admin y mostrar pestaña “Contenido docente”.
6. **Crear/guardar material**: generar contenido adaptado y guardarlo.
7. **Modo Cognitivo**: ideas clave, lectura fácil, glosario, pasos con audio.
8. **Modo Auditivo**: transcripción con Groq Whisper / tiempo real.
9. **LexiBridge Sign**: mostrar que está en pestaña separada y solo para profesorado.
10. **Biblioteca/Signos**: consultar recursos y glosas con vídeo representativo.

---

## 11. Estado actual y consideraciones

### Implementado
- Autenticación B2B por centro con cookie firmada.
- Adaptación multimodal (visual, auditiva, cognitiva, LSE).
- TTS híbrido y STT con Groq Whisper.
- Restricción por rol: alumnado no crea contenidos; LexiBridge Sign separado y no visible para alumnado.
- Datos seed ampliados: múltiples docentes/alumnos, contenidos extensos, sesiones y signos con `url_video`.
- Plugins de seguridad/accesibilidad/telemetría en OpenCode.

### Consideraciones técnicas
- El seed SQL incluye `DROP TABLE`: usar solo en inicialización; en BD viva usar `ALTER TABLE`/`INSERT` seguros.
- En Vercel, `DB_HOST` debe ser alcanzable; no usar `127.0.0.1`.
- Para TiDB/DB gestionada, configurar `DB_SSL=true` y puerto adecuado.
- `GROQ_API_KEY` es necesaria para la transcripción STT Groq.
- LexiBridge Sign es una experiencia de apoyo docente; no debe presentarse como detección biométrica automática precisa.

---

## 12. Mensaje de cierre para la presentación

LexiBridge no es solo un gestor de contenidos: es una **capa de accesibilidad pedagógica** que toma un mismo material docente y lo transforma en múltiples formas de comprenderlo. Su valor está en combinar **inclusión, usabilidad, trazabilidad y control B2B** en una arquitectura web moderna y desplegable.
