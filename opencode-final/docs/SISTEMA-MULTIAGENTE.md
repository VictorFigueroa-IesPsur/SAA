# Sistema Multiagente de LexiBridge

## Resumen

LexiBridge usa un sistema multiagente definido en `.opencode/agents/` y gobernado por OpenSpec (`openspec/`). El objetivo es dividir el trabajo por dominio (seguridad, frontend, datos, LSE, QA), reducir errores de integración y acelerar la entrega sin romper las reglas del proyecto.

Todos los agentes están configurados con modelo gratuito: `opencode/deepseek-v4.1-flash-free`.

## Estructura del sistema

```text
.opencode/
├── agents/                 # Definición de agentes (misión, modelo, permisos)
│   ├── lexi-orchestrator.md
│   ├── lexi-spec.md
│   ├── lexi-frontend.md
│   ├── lexi-backend.md
│   ├── lexi-data.md
│   ├── lexi-lse.md
│   ├── lexi-a11y-qa.md
│   └── lexi-verifier.md
├── skills/                 # Conocimiento reusable por dominio
│   ├── ui-design-system-craft/
│   ├── wcag-inclusive-ux/
│   ├── lse-sign-experience/
│   ├── lexibridge-security/
│   └── lexibridge-testing/
└── plugins/                # Guardarraíles automáticos
    ├── wcag-guard.ts
    ├── sql-safety-auditor.ts
    └── dev-telemetry.ts
```

## Agentes

| Agente | Modo | Misión | Propiedad / alcance | Skills recomendadas | Qué aportó en este proyecto |
|---|---|---|---|---|---|
| **lexi-orchestrator** | primary | Coordinar el trabajo, priorizar, integrar cambios y cerrar con gates de calidad. | Todo el repo, con foco en OpenSpec, coordinación y verificación final. | `openspec`, `lexibridge-security`, `lexibridge-testing` | Definió el plan de ejecución, aplicó la secuencia seguridad → datos → PDF/adaptación → responsive → QA y cerró con build/tests. |
| **lexi-spec** | subagent | Convertir necesidades en cambios OpenSpec verificables. | `openspec/**`, `docs/**`, `AGENTS.md`. | `openspec` | Estructuró el cambio `full-platform-hardening` con `proposal.md`, `design.md` y `tasks.md`. |
| **lexi-frontend** | subagent | Implementar UI accesible y responsive sin tocar backend/BD. | `src/app/**` (sin `api`), `src/components/**`, `src/lib/lexi.ts`, `src/lib/pdf/**`, `src/lib/adaptation/**`, `globals.css`, `public/**`. | `ui-design-system-craft`, `wcag-inclusive-ux`, `lse-sign-experience` | Mejoró login, biblioteca, estudio, responsive 320–1920, importación PDF en cliente y UX de adaptación. |
| **lexi-backend** | subagent | Proteger APIs y lógica de servidor. | `src/app/api/**`, `src/lib/auth.ts`, `src/lib/api-auth.ts`, `src/lib/validation.ts`, `src/lib/api.ts`, `src/lib/ai/**`, `src/lib/types.ts`. | `lexibridge-security` | Implementó sesión firmada, login por PIN, rate limit, 401/403 y protección de rutas sensibles. |
| **lexi-data** | subagent | Mantener datos y migraciones seguras. | `src/lib/db.ts`, `src/lib/db/**`, `database/**`, `scripts/**`. | `lexibridge-security` | Añadió migración idempotente, soporte de `pin_hash`/metadatos PDF/MEDIUMTEXT e índices; consultas SQL parametrizadas. |
| **lexi-lse** | subagent | Mejorar la experiencia de Lengua de Signos Española. | `SignPanel`, `SignPhotoStage`, `src/lib/lexi.ts`, glosas. | `lse-sign-experience` | Conservó el enfoque LSE sin fingir detección de manos y mantuvo glosas/flujo de signos integrado en la adaptación. |
| **lexi-a11y-qa** | subagent | Auditar accesibilidad y responsive con evidencia. | `tests/a11y/**`, `tests/e2e/**`, `docs/a11y/**`. | `wcag-inclusive-ux`, `lexibridge-testing` | Definió criterios de revisión (teclado, foco, 320px, zoom/legibilidad) y puntos de riesgo responsive. |
| **lexi-verifier** | subagent | Verificar calidad sin modificar código. | Solo lectura + ejecución de gates. | `lexibridge-testing` | Ejecutó/validó gates: tests, typecheck, lint y build; reportó fallos y confirmación final. |

## Skills (qué contienen)

| Skill | Contenido | Uso |
|---|---|---|
| **ui-design-system-craft** | Guía de diseño UI: jerarquía visual, composición, componentes consistentes, responsive. | Frontend para mantener estética coherente en dashboard/login/estudio. |
| **wcag-inclusive-ux** | Criterios WCAG/UX inclusiva: semántica, teclado, foco, contraste, etiquetas, estados. | Frontend y QA para evitar regresiones de accesibilidad. |
| **lse-sign-experience** | Patrón de experiencia LSE: glosas, visualización de signos, lenguaje claro, sin promesas falsas de IA. | LSE/frontend para el módulo de signos y adaptación a glosas. |
| **lexibridge-security** | Reglas de auth/authz: sesión, rol servidor, centro desde sesión, validación, rate limit, sin secretos. | Backend al tocar APIs y login. |
| **lexibridge-testing** | Reglas de pruebas mínimas: unitarias de lógica pura, auth, build/typecheck/lint y smoke checks. | Verifier/backend/frontend para cerrar cambios con evidencia. |

## Plugins (guardarraíles)

| Plugin | Archivo | Qué hace | Valor en producción |
|---|---|---|---|
| **wcag-guard** | `.opencode/plugins/wcag-guard.ts` | Detecta patrones de accesibilidad riesgosos (imágenes sin alt, icon buttons sin label, etc.). | Reduce regresiones WCAG antes de llegar a revisión. |
| **sql-safety-auditor** | `.opencode/plugins/sql-safety-auditor.ts` | Vigila SQL peligroso o no parametrizado. | Evita inyecciones y borrados/updates inseguros. |
| **dev-telemetry** | `.opencode/plugins/dev-telemetry.ts` | Registra eventos de desarrollo/flujo. | Mejora trazabilidad y diagnóstico del trabajo automatizado. |

## OpenSpec: cómo coordina a los agentes

OpenSpec es la fuente de verdad del cambio:

1. **Propuesta** (`proposal.md`): qué se va a hacer y por qué.
2. **Diseño** (`design.md`): decisiones técnicas y riesgos.
3. **Tareas** (`tasks.md`): pasos verificables con criterio de aceptación.
4. **Aplicación**: implementación por dominio.
5. **Verificación**: pruebas/gates.
6. **Archivo/cierre**: evidencia y reporte.

En este proyecto se creó el cambio:
- `openspec/changes/full-platform-hardening/`

## Qué hizo el sistema multiagente en LexiBridge

| Dominio | Resultado |
|---|---|
| Seguridad | Login por usuario+PIN, sesión firmada, APIs con 401/403, centro desde sesión, rate limit. |
| Datos | Migración idempotente (`pin_hash`, `MEDIUMTEXT`, metadatos PDF, índices) y consultas tolerantes. |
| PDF | Importación local de PDF, extracción de texto y OCR bajo demanda sin subir el archivo al servidor. |
| Adaptación | Motor de simplificación sin truncado a 6 frases, con ideas/pasos/glosario/glosas. |
| UI/Responsive | Ajustes para móvil/escritorio, navegación compacta, tabs y formularios más seguros en pantallas pequeñas. |
| QA | Tests unitarios, typecheck, lint y build en verde. |
| Deploy | Configuración orientada a Vercel (build OK, envs documentadas, migración separada). |

## Cómo mejora el rendimiento de producción

### 1. Menos retrabajo
Cada agente tiene propiedad clara. Esto evita que frontend, backend y BD se pisen entre sí y reduce conflictos.

### 2. Menos bugs en producción
Las skills y plugins actúan como checklist técnico: authz, SQL seguro, accesibilidad y pruebas mínimas.

### 3. Entregas más rápidas
El trabajo se paraleliza por dominio: mientras se define spec, otro agente puede preparar UI, otro datos y otro QA.

### 4. Decisiones trazables
OpenSpec deja evidencia de por qué se hizo cada cambio, qué tareas se ejecutaron y qué se verificó.

### 5. Mejor calidad visible para el usuario
El resultado impacta producción directamente: login seguro, menos errores de permisos, carga de PDF útil, adaptación más completa y mejor uso en móvil.

### 6. Escalabilidad del equipo
Agregar una mejora nueva (por ejemplo, exportación DOCX o analítica) solo requiere crear un cambio OpenSpec y asignarlo al agente correcto.

## Flujo recomendado para futuras mejoras

```text
Solicitud
  → lexi-orchestrator (prioriza)
  → lexi-spec (OpenSpec)
  → lexi-backend / lexi-data / lexi-frontend / lexi-lse (implementación)
  → lexi-a11y-qa (accesibilidad/responsive)
  → lexi-verifier (tests/typecheck/lint/build)
  → reporte y despliegue
```

## Comandos de control (gates)

```bash
npm run test
npm run typecheck
npm run lint
npm run build
```

Estos comandos son la puerta mínima antes de considerar un cambio listo para producción.
