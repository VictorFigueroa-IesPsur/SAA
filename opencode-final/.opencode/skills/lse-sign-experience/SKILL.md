---
name: lse-sign-experience
description: Construye la experiencia visual e interactiva de LexiBridge Sign con cámara en vivo para signos a voz y avatar SVG articulado para texto/voz a glosas LSE.
---

# Experiencia Interactiva LexiBridge Sign

1. **Panel Bidireccional:**
   - Columna izquierda: Visor de cámara (`getUserMedia`) con indicador de detección gestual y degradación controlada si no hay cámara disponible.
   - Columna derecha: Escenario del avatar signante SVG con reproducción secuencial de glosas LSE y ficha descriptiva (configuración manual, ubicación espacial y expresión facial) extraída de `diccionario_signos` en MariaDB.
