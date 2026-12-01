---
name: wcag-inclusive-ux
description: Implementa controles reales de accesibilidad universal WCAG 2.2 AAA: modo alto contraste, espaciado para dislexia, escalado tipográfico y regiones ARIA en vivo.
---

# Experiencia de Usuario Inclusiva (WCAG 2.2)

1. **Adaptación Visual en Tiempo Real:**
   - Todos los componentes responden dinámicamente a `data-contrast="high"`, `data-dyslexic="true"` y `--lexi-font-scale` (90% a 140%) sin solapamientos.
2. **Semántica y Lectores de Pantalla:**
   - Salidas dinámicas marcadas con `role="region"` y `aria-live="polite"`.
   - Botones de estado con `aria-pressed` y foco visible de teclado (`focus-visible:outline-4`).
