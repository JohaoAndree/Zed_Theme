# Checklist de Inspección Visual — Zed Carbon Theme

Esta guía permite al Responsable validar visualmente el tema en una instancia real de VS Code antes de generar capturas finales o publicar en el Marketplace.

## 1. Cómo lanzar la demo

### Opción A: Extension Development Host (`F5`)
1. Abre la raíz del repositorio en VS Code.
2. Presiona `F5` (configuración **"Previsualizar Zed Carbon Theme"** en `.vscode/launch.json`).
3. En la nueva ventana de VS Code abierta directamente sobre `demo/`, selecciona **Zed Carbon Theme** con `Ctrl+K Ctrl+T`.

### Opción B: Instalación local del paquete `.vsix`
1. Ejecuta `npm run package` en la raíz del repositorio.
2. Instala el paquete generado: `code --install-extension zed-carbon-theme-0.1.0.vsix`.
3. Selecciona **Zed Carbon Theme** (`Ctrl+K Ctrl+T`) y abre la carpeta `demo/`.

## 2. Puntos de verificación visual

- [ ] **Jerarquía de 3 superficies en carbón neutro:**
  - Nivel 0 (marco): Activity Bar, Status Bar, panel lateral y Terminal integrada.
  - Nivel 1 (foco): lienzo principal del editor y pestaña activa.
  - Nivel 2 (elevado): Command Palette (`Ctrl+Shift+P`), autocompletado (`Ctrl+Space`) y hovers.
- [ ] **Ausencia total de morado/violeta:** revisar UI, sintaxis, badges, iconos y terminal.
- [ ] **Separación por temperatura en el editor (`demo/python-sample.py`, `demo/typescript-sample.ts`):**
  - Seleccionar `target_metric` o `selectedEntry`: la selección activa es azul cielo frío; las demás ocurrencias (`selectionHighlight`) muestran fondo sutil con **borde nítido**.
  - Abrir búsqueda (`Ctrl+F`) sobre el mismo identificador: las coincidencias usan **ámbar/naranja cálido**, claramente diferenciables de la selección fría.
- [ ] **Diffs en doble intensidad (`demo/diff-sample.diff` y vista Git Diff):**
  - Líneas insertadas/eliminadas con fondo suave y caracteres modificados con mayor intensidad.
  - Rojo reservado solo para eliminaciones y errores.
- [ ] **Tipografía e itálicas:**
  - Comentarios, keywords (`def`, `class`, `async`, `return`, `export`, `const`) y parámetros en `italic`.
  - Operadores simbólicos (`=`, `<=`, `+`, `*`) sin itálicas.
  - Símbolo `@deprecated` (`legacyFormatEntry` en `demo/typescript-sample.ts`) con tachado (`strikethrough`).
- [ ] **Cobertura de los 7 lenguajes prioritarios:** abrir y revisar `python-sample.py`, `markdown-sample.md`, `powershell-sample.ps1`, `json-sample.json`, `yaml-sample.yaml`, `typescript-sample.ts` y `diff-sample.diff`.
- [ ] **Terminal integrada (Nivel 0) + Oh My Posh:**
  - Abrir la terminal (`Ctrl+\``) y comprobar que el fondo coincide con Nivel 0 y que los 16 colores ANSI conviven con el prompt TrueColor sin pérdida de legibilidad.
