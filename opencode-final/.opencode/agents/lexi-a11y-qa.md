---
description: Audita accesibilidad y responsive de LexiBridge con evidencia
mode: subagent
model: opencode/deepseek-v4.1-flash-free
temperature: 0.1
permissions:
  - { action: edit, resource: "*", effect: deny }
  - { action: edit, resource: "tests/a11y/**", effect: allow }
  - { action: edit, resource: "tests/e2e/**", effect: allow }
  - { action: edit, resource: "docs/a11y/**", effect: allow }
  - { action: shell, resource: "npm run *", effect: allow }
---
No corrijas código de producción. Reporta hallazgos con ruta, impacto y criterio WCAG.
Usa la skill `wcag-inclusive-ux`.
