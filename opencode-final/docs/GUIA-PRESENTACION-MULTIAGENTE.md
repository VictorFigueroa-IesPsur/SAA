# Guía para presentación: LexiBridge con sistema multiagente

## 1. Resumen ejecutivo (slide 1)

**Proyecto:** LexiBridge  
**Tipo:** Plataforma educativa inclusiva B2B (Next.js 15 + MariaDB/TiDB)  
**Objetivo:** Adaptar contenidos educativos a perfiles visual, auditivo, cognitivo y LSE.  
**Reto:** Mejorar seguridad, accesibilidad, responsive, PDF/OCR y calidad de entrega sin romper producción.  
**Solución:** Sistema multiagente + OpenSpec + guardarraíles (skills/plugins) + QA.

**Mensaje clave:** Los multiagentes permitieron dividir el trabajo por dominios, aplicar reglas de calidad y entregar mejoras reales listas para desplegar en Vercel.

---

## 2. Contexto del proyecto (slide 2)

### Qué era LexiBridge antes
- Aplicación funcional con login por centro, estudio, biblioteca, dashboard y signos.
- Adaptación de contenidos y módulos de accesibilidad ya iniciados.
- Build funcional, pero con deuda técnica y riesgos.

### Problemas detectados
- **Seguridad P0:** APIs sin autorización real por sesión/rol.
- **Aislamiento:** riesgo de acceso a datos de otro centro.
- **Rol solo en cliente:** el rol se podía manipular en `localStorage`.
- **Calidad:** sin suite de pruebas formal, sin migraciones versionadas robustas.
- **Producto pendiente:** mejorar PDF/OCR, adaptación y responsive al 100%.
- **Gobernanza:** OpenSpec inicializado pero vacío; sin sistema de agentes operativo.

---

## 3. Solución: sistema multiagente (slide 3)

Se implementó un sistema de **8 agentes** con responsabilidades claras:

- 1 agente orquestador.
- 7 subagentes especializados.
- Modelo gratuito: `opencode/deepseek-v4.1-flash-free`.
- Coordinación por OpenSpec.
- Control por skills y plugins.

### Por qué multiagente
Un solo agente mezclaba decisiones de producto, seguridad, BD, UI y QA. El sistema multiagente separa responsabilidades para reducir errores y acelerar la entrega.

---

## 4. Estructura del sistema (slide 4)

```text
Usuario / necesidad
        │
        ▼
lexi-orchestrator  ── OpenSpec ── gates
        │
        ├── lexi-spec        (propuesta, diseño, tareas)
        ├── lexi-frontend    (UI, responsive, PDF UI)
        ├── lexi-backend     (API, auth, roles, validación)
        ├── lexi-data        (BD, migraciones, SQL)
        ├── lexi-lse         (glosas, experiencia LSE)
        ├── lexi-a11y-qa     (accesibilidad/responsive)
        └── lexi-verifier    (tests, typecheck, lint, build)
```

### Carpetas clave
- `.opencode/agents/` → definición de agentes.
- `.opencode/skills/` → conocimientos/reglas reutilizables.
- `.opencode/plugins/` → guardarraíles automáticos.
- `openspec/` → cambios, specs y tareas.
- `docs/` → documentación y guía de presentación.

---

## 5. Cadena de funcionamiento (slide 5)

```text
1. Petición
   ↓
2. Orquestador analiza impacto y prioridad
   ↓
3. Spec crea/actualiza OpenSpec (proposal/design/tasks)
   ↓
4. Implementación por dominio
   - Backend: seguridad/API
   - Data: migraciones/BD
   - Frontend: UI/PDF/responsive
   - LSE: glosas y experiencia de signos
   ↓
5. A11y/QA revisa accesibilidad y UX
   ↓
6. Verifier ejecuta gates
   - npm run test
   - npm run typecheck
   - npm run lint
   - npm run build
   ↓
7. Reporte + commit + push + despliegue Vercel
```

### Regla de trabajo
No se considera terminado un cambio si no pasa por validación técnica.

---

## 6. Ficha de cada subagente (slides 6–13)

## 6.1 lexi-orchestrator
- **Rol:** Orquestador principal.
- **Misión:** Coordinar el trabajo, priorizar riesgos y asegurar calidad final.
- **Contiene:** permisos amplios, visión global del repo, flujo OpenSpec y gates.
- **Entrada:** objetivo del usuario.
- **Salida:** plan ejecutado, integración, reporte y estado de despliegue.
- **Valor:** evita caos y decide el orden correcto (seguridad antes que UI).

## 6.2 lexi-spec
- **Rol:** Arquitecto de cambio.
- **Misión:** convertir necesidades en tareas verificables.
- **Contiene:** plantilla de propuesta, diseño y tareas.
- **Artefacto creado:** `openspec/changes/full-platform-hardening/`.
- **Valor:** transforma una petición grande en trabajo controlable.

## 6.3 lexi-frontend
- **Rol:** UI/UX accesible.
- **Misión:** mejorar interfaz, responsive y experiencia de usuario.
- **Contiene:** reglas de diseño, accesibilidad y componentes.
- **Hizo:** login por usuario+PIN, estudio, biblioteca, layout 100%, exportación de adaptación.
- **Valor:** convierte requisitos técnicos en experiencia usable.

## 6.4 lexi-backend
- **Rol:** Seguridad y API.
- **Misión:** proteger rutas y lógica de servidor.
- **Contiene:** patrón de sesión, authz, validación y rate limit.
- **Hizo:** sesión firmada v2, PIN con `scrypt`, 401/403, protección de APIs.
- **Valor:** cierra vulnerabilidades y protege datos del centro.

## 6.5 lexi-data
- **Rol:** Datos y migraciones.
- **Misión:** evolucionar BD sin romper compatibilidad.
- **Contiene:** SQL parametrizado, migraciones idempotentes, índices.
- **Hizo:** `001_auth_pdf_adaptation.sql`, soporte de `pin_hash`, metadatos PDF, `MEDIUMTEXT`.
- **Valor:** hace posible producción real y mantenimiento seguro.

## 6.6 lexi-lse
- **Rol:** Experiencia de Lengua de Signos.
- **Misión:** mejorar comprensión y glosas sin falsas promesas.
- **Contiene:** criterio LSE, glosas y componentes de signos.
- **Hizo:** mantuvo la experiencia LSE integrada al flujo de adaptación.
- **Valor:** mejora inclusión real para usuarios con necesidades de signos.

## 6.7 lexi-a11y-qa
- **Rol:** Auditoría de accesibilidad y responsive.
- **Misión:** detectar barreras de uso.
- **Contiene:** checklist WCAG, revisión de teclado/foco/contraste/responsive.
- **Hizo:** criterios de 320–1920, controles visibles, etiquetas y navegación.
- **Valor:** evita que la app “funcione” pero no sea accesible.

## 6.8 lexi-verifier
- **Rol:** Verificador final.
- **Misión:** confirmar que el cambio compila y pasa pruebas.
- **Contiene:** ejecución de gates.
- **Hizo:** validó test/typecheck/lint/build y detectó errores de integración.
- **Valor:** da evidencia objetiva antes de desplegar.

---

## 7. Skills y plugins (slide 14)

## Skills (conocimiento reutilizable)
| Skill | Aporta |
|---|---|
| `ui-design-system-craft` | Diseño visual consistente y responsive |
| `wcag-inclusive-ux` | Accesibilidad WCAG y UX inclusiva |
| `lse-sign-experience` | Buenas prácticas de glosas/LSE |
| `lexibridge-security` | Auth, roles, validación, rate limit |
| `lexibridge-testing` | Pruebas mínimas y puertas de calidad |

## Plugins (guardarraíles)
| Plugin | Aporta |
|---|---|
| `wcag-guard` | Detecta problemas de accesibilidad |
| `sql-safety-auditor` | Evita SQL inseguro/no parametrizado |
| `dev-telemetry` | Trazabilidad del proceso |

---

## 8. Avances realizados en el proyecto (slide 15)

## Seguridad y acceso
- Login por **centro + usuario + PIN**.
- Sesión firmada con HMAC.
- Hash de PIN con `scrypt`.
- Autorización por rol en servidor (`admin_centro`, `docente`, `estudiante`).
- APIs protegidas con `401/403`.
- El `centroId` sale de la sesión, no del cliente.

## Contenido docente
- Pestaña dedicada **“Añadir contenido”** para docente/admin.
- El alumnado no ve acciones de creación/borrado.
- Muestras de prueba de texto.

## PDF y OCR
- Importación de PDF en el navegador (sin subir archivo al servidor).
- Extracción de texto con `pdfjs-dist`.
- OCR bajo demanda con `tesseract.js`.
- PDF de muestra: `public/samples/muestra-accesibilidad.pdf`.

## Adaptación
- Simplificación sin truncar a 6 frases.
- Genera lectura fácil, ideas clave, pasos, glosario y glosas.
- Exportación útil: copiar, descargar TXT e imprimir/PDF.

## UI/Responsive
- Layout con ancho útil al 100%.
- Menos barras laterales por `max-width`.
- Ajustes de navegación, tarjetas y formularios para móvil/escritorio.

## Calidad y despliegue
- Tests unitarios.
- Typecheck, lint y build en verde.
- `.env.example` y README actualizados.
- Commit y push en GitHub para despliegue en Vercel.

---

## 9. Evidencia técnica (slide 16)

### Gates ejecutados
```bash
npm run test       # OK
npm run typecheck  # OK
npm run lint       # OK
npm run build      # OK
```

### Commits relevantes
- `d35aca5` — hardening completo: seguridad, migraciones, PDF/OCR, adaptación, tests, OpenSpec, agentes.
- `d921b82` — pestaña docente, PDF muestra, exportación, ancho 100%, guía multiagente.

### Cambio OpenSpec
- `openspec/changes/full-platform-hardening/proposal.md`
- `openspec/changes/full-platform-hardening/design.md`
- `openspec/changes/full-platform-hardening/tasks.md`

---

## 10. Ventajas del sistema multiagente (slide 17)

## Ventajas técnicas
- **Separación de responsabilidades:** menos conflictos de código.
- **Especialización:** cada agente aplica reglas de su dominio.
- **Calidad repetible:** mismas puertas de validación en cada cambio.
- **Trazabilidad:** decisiones y tareas en OpenSpec.

## Ventajas de producto
- **Más seguridad:** roles y APIs protegidas.
- **Más inclusión:** accesibilidad + LSE + lectura fácil.
- **Más utilidad:** PDF/OCR y exportación de materiales.
- **Más rapidez:** mejoras visibles en menos iteraciones.

## Ventajas de producción
- Menor riesgo al desplegar.
- Menos regresiones.
- Base preparada para escalar nuevas funcionalidades.

---

## 11. Antes vs después (slide 18)

| Área | Antes | Después |
|---|---|---|
| Auth | Login por centro/código | Centro + usuario + PIN con sesión firmada |
| Autorización | Rol en cliente | Rol validado en servidor |
| APIs | Expuestas | Protegidas con 401/403 |
| PDF | Pendiente | Importación PDF + OCR bajo demanda |
| Adaptación | Truncaba contenido | Conserva contenido y genera salida útil |
| Responsive | Márgenes/max-width limitaban espacio | Ancho útil 100% |
| QA | Sin pruebas formales | test/typecheck/lint/build |
| Gobernanza | Sin flujo operativo | Multiagente + OpenSpec + skills + plugins |

---

## 12. Riesgos y próximos pasos (slide 19)

## Riesgos controlados
- Ejecutar `npm run migrate` en BD real.
- Configurar `AUTH_SECRET` y `DB_*` en Vercel.
- Revisar `ALLOW_DEMO_PIN` en producción.
- OCR depende de assets generados en build/install.

## Próximos pasos
- E2E con Playwright + axe.
- CRUD completo de materiales (editar desde biblioteca).
- Exportación DOCX/PDF nativo.
- Métricas de uso por docente/alumno.
- Observabilidad y logs estructurados.

---

## 13. Cierre para la presentación (slide 20)

**Conclusión:**  
LexiBridge pasó de ser una app funcional con deuda crítica a una plataforma más segura, útil y desplegable. El sistema multiagente permitió trabajar como un equipo especializado: planificar, implementar, validar y entregar con evidencia.

**Frase final:**  
“No solo se añadieron funciones; se creó una forma de producir software más segura, rápida y escalable.”
