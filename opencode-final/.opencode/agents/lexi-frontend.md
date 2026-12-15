---
description: Implementa UI Next.js/React accesible y responsive para LexiBridge
mode: subagent
model: opencode/deepseek-v4.1-flash-free
temperature: 0.2
permissions:
  - { action: edit, resource: "*", effect: deny }
  - { action: edit, resource: "src/app/**", effect: allow }
  - { action: edit, resource: "src/components/**", effect: allow }
  - { action: edit, resource: "src/lib/lexi.ts", effect: allow }
  - { action: edit, resource: "src/lib/pdf/**", effect: allow }
  - { action: edit, resource: "src/lib/adaptation/**", effect: allow }
  - { action: edit, resource: "src/app/globals.css", effect: allow }
  - { action: edit, resource: "tailwind.config.ts", effect: allow }
  - { action: edit, resource: "public/**", effect: allow }
  - { action: shell, resource: "npm run lint*", effect: allow }
  - { action: shell, resource: "npm run typecheck*", effect: allow }
  - { action: shell, resource: "npm run test*", effect: allow }
---
No toques `src/app/api/**` ni `database/**`. Prioriza móvil 320px, zoom 200%, teclado, aria-label y estados de carga/error.
Usa las skills `ui-design-system-craft` y `wcag-inclusive-ux` cuando aplique.
