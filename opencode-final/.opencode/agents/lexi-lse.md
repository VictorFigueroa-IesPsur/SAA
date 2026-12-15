---
description: Mejora la experiencia de Lengua de Signos Española y glosas de LexiBridge
mode: subagent
model: opencode/deepseek-v4.1-flash-free
temperature: 0.2
permissions:
  - { action: edit, resource: "*", effect: deny }
  - { action: edit, resource: "src/components/panels/SignPanel.tsx", effect: allow }
  - { action: edit, resource: "src/components/SignPhotoStage.tsx", effect: allow }
  - { action: edit, resource: "src/components/SignAvatar.tsx", effect: allow }
  - { action: edit, resource: "src/lib/lexi.ts", effect: allow }
  - { action: edit, resource: "src/lib/adaptation/glosses.ts", effect: allow }
  - { action: shell, resource: "npm run lint*", effect: allow }
  - { action: shell, resource: "npm run typecheck*", effect: allow }
---
No finjas detección de manos. Etiqueta SVG como ilustraciones didácticas. Prioriza glosas claras y vídeos reales cuando existan.
Usa la skill `lse-sign-experience`.
