# ADR-003: Mapeo de Workbench, interacción por temperatura y terminal

<!-- Template-Version: 2.4.1. Archivo: docs/adrs/adr-003-workbench-interaccion-y-terminal.md -->

- Estado: Accepted (aprobado el 12-12-2026)
- Etapa: E1
- Riesgo: Bajo
- Depende de: ADR-002
- Referencias:
  - Visual Studio Code — Theme Color Reference: https://code.visualstudio.com/api/references/theme-color
  - W3C WCAG 2.1 — Contrast (Minimum) SC 1.4.3 y Non-text Contrast SC 1.4.11: https://www.w3.org/TR/WCAG21/#contrast-minimum
- Walkthrough: docs/walkthroughs/adr-003.md

---
## PARTE A — DECISIÓN (congelada al aceptar)

### 1. Contexto
`ADR-001` estableció el generador determinista base del tema y `ADR-002` completó la paleta semántica única (`BASE_SEMANTIC_PALETTE` en `src/palette/semantic-palette.ts`), la utilidad pura `applyOpacity` y el verificador WCAG 2.1 con composición alfa en `tests/wcag-contrast.ts`. Sin embargo, `buildThemeDocument` en `src/theme/theme-builder.ts` sigue emitiendo únicamente 9 claves mínimas en `colors`.

Para completar la experiencia visual del Workbench de VS Code manteniendo las reglas arquitectónicas del proyecto, es necesario mapear la totalidad de claves de interfaz, interacción del editor, diffs, Git, diagnósticos y terminal integrada respetando:
- Jerarquía estricta de 3 superficies en carbón neutro sin tinte morado (`level0Frame`, `level1Focus`, `level2Elevated`).
- Separación interactiva inmediata por temperatura de color: selección activa en base fría (`accents.skyBlue`), `selectionHighlight` con fondo sutil y borde nítido (`editor.selectionHighlightBorder`), y búsqueda en gama cálida (`accents.terracottaOrange` / `accents.amberGold`).
- Diffs en doble intensidad (fondo de baja opacidad para línea completa y mayor opacidad para caracteres exactos insertados o eliminados).
- Terminal integrada alineada exactamente a Nivel 0 (`level0Frame`) y 16 slots `terminal.ansi*` armonizados con Oh My Posh.
- Prohibición total de morado/violeta/púrpura en UI, restricción de rojo/coral exclusivamente a errores/diagnósticos, eliminaciones Git/Diff y `terminal.ansiRed` / `ansiBrightRed`, y cero literales hexadecimales fuera de `src/palette/`.

### 2. Alternativas
1. **Mapeador puro modular por dominios visuales en `src/theme/workbench-colors.ts` (`buildWorkbenchColors`)**:
   - *Descripción:* Implementar la función pública pura `buildWorkbenchColors(palette: SemanticPalette): WorkbenchColors` compuesta por auxiliares privados cohesivos por dominio visual (superficies/chrome, navegación/pestañas, widgets elevados, interacción del editor, diffs y Git, diagnósticos, terminal integrada), usando exclusivamente tokens de `SemanticPalette`, `applyOpacity` y constantes semánticas de opacidad nombradas. `buildThemeDocument` delega la generación de `colors` a este módulo y conserva el ordenamiento canónico por code point.
   - *Ventajas:* Separación clara de responsabilidades (SoC) respecto al ensamblador `theme-builder.ts`, funciones acotadas y auditables bajo los umbrales de `AGENTS.md`, trazabilidad directa contra VS Code Theme Color Reference, verificación estática de tipos en TypeScript y cero dependencias nuevas.
   - *Desventajas:* Exige declarar y mantener constantes semánticas de opacidad explícitas y actualizar pruebas si cambian los umbrales de contraste.
2. **Mapa plano declarativo monolítico en `src/theme/theme-builder.ts` o plantilla JSON estática**:
   - *Descripción:* Declarar todas las claves `colors` en un único diccionario gigante dentro de `theme-builder.ts` o mantener una plantilla JSON con placeholders reemplazados durante la compilación.
   - *Ventajas:* Menor cantidad inicial de archivos en `src/theme/`.
   - *Desventajas:* Mezcla responsabilidades de ensamblaje/validación con reglas cromáticas de UI, supera rápidamente los umbrales de longitud por módulo y función, dificulta detectar errores de mapeo o valores mágicos en compilación, y con plantillas JSON rompe el tipado estricto de TypeScript.

### 3. Criterios de elección
1. **Legibilidad y contraste verificable (WCAG 2.1 AA):** Todo par primer plano / fondo en superficies, widgets elevados, terminal y texto sobre fondos interactivos compuestos con alfa debe alcanzar `>= 4.5:1` (`>= 3.0:1` para controles no textuales, bordes interactivos y `ansiBrightBlack`). *Efecto:* impide opacidades excesivas o pares de texto de bajo contraste en el Workbench.
2. **Jerarquía espacial de 3 superficies y separación por temperatura:** Diferenciación nítida entre marco (`level0Frame`), foco (`level1Focus`) y capas elevadas (`level2Elevated`), así como entre selección fría y búsqueda cálida. *Efecto:* organiza la percepción del usuario y evita confusión entre selección activa, coincidencias y resultados de búsqueda.
3. **Coherencia cromática estricta (SSOT y gobernanza de color):** Cero hexadecimales fuera de `src/palette/`, cero morado y rojo/coral restringido a sus dominios autorizados. *Efecto:* evita deriva cromática y protege las invariantes del tema mediante pruebas automatizadas.
4. **Determinismo, idempotencia y mantenibilidad modular:** Módulos pequeños de responsabilidad única, orden canónico de claves y cero deriva en `themes/zed-carbon-color-theme.json`. *Efecto:* garantiza compilación reproducible y revisiones acotadas en etapas posteriores.

### 4. Decisión
Se adopta la **Alternativa 1**: implementar el mapeador puro `buildWorkbenchColors(palette: SemanticPalette): WorkbenchColors` en `src/theme/workbench-colors.ts`, organizado en sub-mapeadores privados por dominio visual, e integrarlo en `buildThemeDocument` regenerando `themes/zed-carbon-color-theme.json`.

### 5. Sustento
- **Contra Criterio 1 (WCAG 2.1 AA):** Usar `applyOpacity` sobre tokens de `SemanticPalette` con constantes semánticas nombradas permite ajustar y verificar en pruebas Vitest cada combinación compuesta con `compositeAlphaOverOpaque` y `evaluateContrast` sin tocar la paleta fuente.
- **Contra Criterio 2 (Jerarquía y temperatura):** Agrupar las claves en auxiliares privados por dominio (`buildBaseAndSurfaceColors`, `buildNavigationAndChromeColors`, `buildElevatedWidgetColors`, `buildEditorInteractionColors`, `buildDiffAndGitColors`, `buildDiagnosticColors`, `buildTerminalColors`) hace explícita la asignación de `level0Frame`, `level1Focus` y `level2Elevated` y separa en código la rama fría (`skyBlue`) de la cálida (`terracottaOrange` / `amberGold`).
- **Contra Criterio 3 (SSOT y gobernanza):** Al importar solo `applyOpacity`, `HexColor` y `SemanticPalette` desde `src/palette/semantic-palette.ts`, ningún literal hexadecimal entra en `src/theme/`, preservando la regla `CA-SEC-2` de `ADR-001` y permitiendo validar por pruebas la ausencia de morado y la restricción estricta de rojo/coral en todo el diccionario `colors`.
- **Contra Criterio 4 (Determinismo y SoC):** `src/theme/theme-builder.ts` mantiene su única responsabilidad de validación Fail Fast, ensamblaje de `ThemeDocument` y ordenamiento canónico por code point, mientras `src/theme/workbench-colors.ts` encapsula exclusivamente el mapeo de claves del Workbench.

### 6. Consecuencias, riesgos y seguridad
#### 6.1 Consecuencias y riesgos aceptados
- Al pasar de 9 claves iniciales a un mapeo completo de Workbench (~115 claves oficiales de VS Code), el tamaño de `themes/zed-carbon-color-theme.json` aumenta y cualquier cambio de opacidad o clave requiere regeneración mediante `npm run build`.
- Mitigación: el chequeo de no-deriva en `scripts/verify.ps1` (`git diff --exit-code -- themes/`) y la suite de pruebas en `tests/workbench-colors.test.ts` detectan de inmediato desviaciones, pérdidas de contraste WCAG o claves mal formadas.

#### 6.2 Seguridad
- Datos que se tocan y su clasificación: públicos (tokens cromáticos estáticos de `SemanticPalette` y claves declarativas `colors` del tema).
- Superficie expuesta: Sin superficie nueva: `buildWorkbenchColors` es una función pura ejecutada únicamente en tiempo de compilación y pruebas, sin I/O, red, ejecución en runtime dentro de VS Code ni dependencias externas nuevas.
- Riesgo: Bajo (sin superficie nueva ni tabla STRIDE adicional requerida).

---
## PARTE B — ESPECIFICACIÓN DE IMPLEMENTACIÓN (compresor de contexto para el agente)

### 7. Alcance y fuera de alcance
- **Incluye:**
  - Creación del módulo puro `src/theme/workbench-colors.ts` que exporta `buildWorkbenchColors(palette: SemanticPalette): WorkbenchColors` con cobertura completa de:
    1. Jerarquía estricta de 3 superficies carbón neutro (`level0Frame`, `level1Focus`, `level2Elevated`), bordes, chrome, pestañas, breadcrumbs, listas, botones, badges, scrollbars y widgets elevados.
    2. Interacción del editor diferenciada por temperatura: selección activa fría (`accents.skyBlue`), `selectionHighlight` con fondo sutil y borde nítido (`editor.selectionHighlightBorder`), `wordHighlight` frío y búsqueda cálida (`accents.terracottaOrange` / `accents.amberGold`), además de línea activa, corchetes y overview ruler.
    3. Diffs en doble intensidad (baja opacidad para línea completa y mayor opacidad para caracteres exactos insertados/eliminados), gutter y decoraciones Git.
    4. Diagnósticos (`editorError`, `editorWarning`, `editorInfo`, `problems*Icon`, `inputValidation.*`).
    5. Terminal integrada alineada a Nivel 0 (`level0Frame`) y mapeo 1:1 de los 16 slots `terminal.ansi*` armonizados con Oh My Posh.
  - Integración de `buildWorkbenchColors(palette)` en `src/theme/theme-builder.ts` y regeneración determinista de `themes/zed-carbon-color-theme.json` mediante `npm run build`.
  - Suite de pruebas en `tests/workbench-colors.test.ts` que verifique jerarquía de 3 superficies, contraste WCAG 2.1 (incluidos fondos interactivos compuestos con alfa), separación por temperatura, diffs en doble intensidad, terminal Nivel 0 + 16 ANSI, ausencia de morado, restricción estricta de rojo/coral, validez de formato de claves/valores del esquema VS Code y cero deriva.
- **NO incluye (YAGNI estricto — abstracciones, banderas o extensiones prohibidas):**
  - Reglas de sintaxis TextMate (`tokenColors`) ni resaltado semántico (`semanticTokenColors`), que permanecen vacíos (`[]` y `{}`) hasta `ADR-004`.
  - Empaquetado `.vsix`, `.vscodeignore` o metadatos del Marketplace, que corresponden a `ADR-005`.
  - Variantes de tema (claro, alto contraste, sin itálicas), opciones configurables por el usuario, motores genéricos de temas, ni archivos auxiliares cajón de sastre (`utils`, `helpers`).
  - Cambios a los hexadecimales de `BASE_SEMANTIC_PALETTE` en `src/palette/semantic-palette.ts` o edición manual de `themes/zed-carbon-color-theme.json`.
  - Literales `#rrggbb` / `#rrggbbaa` en `src/theme/` o `tests/`, uso de `any`, aserciones evasivas (`as unknown as ...`), supresiones (`eslint-disable`, `@ts-ignore`, `@ts-expect-error`) o efectos secundarios (`fs`, `Date`, `Math.random`, `process.env`) en módulos puros.
- **Dependencias autorizadas:** ninguna.

### 8. Pasos de implementación
1. **Implementar mapeador puro de Workbench en `src/theme/workbench-colors.ts`**:
   - Crear / modificar: `src/theme/workbench-colors.ts`
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/theme/theme-document.ts`
   - Cambios / Contratos mínimos:
     - Importar únicamente `applyOpacity`, `type HexColor`, `type SemanticPalette` de `../palette/semantic-palette.js` y `type WorkbenchColors` de `./theme-document.js`. Cero literales hexadecimales, cero I/O y cero estado global mutable.
     - Declarar todas las opacidades como constantes semánticas privadas en `UPPER_SNAKE_CASE` (sin literales numéricos sueltos dentro de expresiones):
       - `OPACITY_LINE_HIGHLIGHT = 0.06`
       - `OPACITY_SELECTION = 0.28`
       - `OPACITY_INACTIVE_SELECTION = 0.16`
       - `OPACITY_SELECTION_HIGHLIGHT = 0.12`
       - `OPACITY_SELECTION_HIGHLIGHT_BORDER = 0.75`
       - `OPACITY_WORD_HIGHLIGHT = 0.14`
       - `OPACITY_WORD_HIGHLIGHT_STRONG = 0.22`
       - `OPACITY_WORD_HIGHLIGHT_BORDER = 0.55`
       - `OPACITY_FIND_MATCH = 0.34`
       - `OPACITY_FIND_MATCH_HIGHLIGHT = 0.22`
       - `OPACITY_FIND_MATCH_HIGHLIGHT_BORDER = 0.45`
       - `OPACITY_FIND_RANGE_HIGHLIGHT = 0.08`
       - `OPACITY_BRACKET_MATCH = 0.18`
       - `OPACITY_DIFF_LINE = 0.12`
       - `OPACITY_DIFF_TEXT = 0.28`
       - `OPACITY_DIFF_DIAGONAL = 0.25`
       - `OPACITY_LIST_HOVER = 0.08`
       - `OPACITY_LIST_ACTIVE = 0.22`
       - `OPACITY_LIST_INACTIVE = 0.14`
       - `OPACITY_SCROLLBAR = 0.35`
       - `OPACITY_SCROLLBAR_HOVER = 0.55`
       - `OPACITY_SCROLLBAR_ACTIVE = 0.75`
       - `OPACITY_VALIDATION_BG = 0.16`
       - `OPACITY_BUTTON_HOVER = 0.85`
       - `OPACITY_OVERVIEW_RULER = 0.75`
       - `OPACITY_TAB_HOVER = 0.55`
       - `OPACITY_INPUT_OPTION_BG = 0.2`
     - Descomponer en sub-mapeadores privados puros (`buildBaseAndSurfaceColors`, `buildNavigationAndChromeColors`, `buildElevatedWidgetColors`, `buildEditorInteractionColors`, `buildDiffAndGitColors`, `buildDiagnosticColors`, `buildTerminalColors`) y exportar `function buildWorkbenchColors(palette: SemanticPalette): WorkbenchColors` que combina todos los grupos y retorna `Object.freeze({ ... })`.
     - Mapear exactamente las siguientes claves oficiales de VS Code Theme Color Reference:
       - **Grupo 1 — Base, superficies base, editor chrome y scrollbars (`buildBaseAndSurfaceColors`):**
         - `foreground`: `neutrals.foreground`
         - `disabledForeground`: `neutrals.subtleForeground`
         - `errorForeground`: `status.error`
         - `descriptionForeground`: `neutrals.mutedForeground`
         - `icon.foreground`: `neutrals.secondaryForeground`
         - `focusBorder`: `accents.skyBlue`
         - `widget.border`: `neutrals.borderStrong`
         - `selection.background`: `applyOpacity(accents.skyBlue, OPACITY_SELECTION)`
         - `sash.hoverBorder`: `accents.skyBlue`
         - `textLink.foreground`: `accents.skyBlue`
         - `textLink.activeForeground`: `accents.iceCyan`
         - `editor.background`: `surfaces.level1Focus`
         - `editor.foreground`: `neutrals.foreground`
         - `editorLineNumber.foreground`: `neutrals.subtleForeground`
         - `editorLineNumber.activeForeground`: `neutrals.foreground`
         - `editorCursor.foreground`: `accents.amberGold`
         - `editorWhitespace.foreground`: `neutrals.borderStrong`
         - `editorIndentGuide.background1`: `neutrals.border`
         - `editorIndentGuide.activeBackground1`: `neutrals.borderStrong`
         - `editorRuler.foreground`: `neutrals.border`
         - `scrollbar.shadow`: `surfaces.level0Frame`
         - `scrollbarSlider.background`: `applyOpacity(neutrals.borderStrong, OPACITY_SCROLLBAR)`
         - `scrollbarSlider.hoverBackground`: `applyOpacity(neutrals.borderStrong, OPACITY_SCROLLBAR_HOVER)`
         - `scrollbarSlider.activeBackground`: `applyOpacity(neutrals.subtleForeground, OPACITY_SCROLLBAR_ACTIVE)`
       - **Grupo 2 — Navegación, marco Nivel 0, pestañas, listas y botones (`buildNavigationAndChromeColors`):**
         - `activityBar.background`: `surfaces.level0Frame`
         - `activityBar.foreground`: `neutrals.foreground`
         - `activityBar.inactiveForeground`: `neutrals.mutedForeground`
         - `activityBar.border`: `neutrals.border`
         - `activityBar.activeBorder`: `accents.skyBlue`
         - `activityBarBadge.background`: `accents.skyBlue`
         - `activityBarBadge.foreground`: `surfaces.level0Frame`
         - `sideBar.background`: `surfaces.level0Frame`
         - `sideBar.foreground`: `neutrals.secondaryForeground`
         - `sideBar.border`: `neutrals.border`
         - `sideBarTitle.foreground`: `neutrals.foreground`
         - `sideBarSectionHeader.background`: `surfaces.level0Frame`
         - `sideBarSectionHeader.foreground`: `neutrals.foreground`
         - `sideBarSectionHeader.border`: `neutrals.border`
         - `panel.background`: `surfaces.level0Frame`
         - `panel.border`: `neutrals.border`
         - `panelTitle.activeBorder`: `accents.skyBlue`
         - `panelTitle.activeForeground`: `neutrals.foreground`
         - `panelTitle.inactiveForeground`: `neutrals.mutedForeground`
         - `statusBar.background`: `surfaces.level0Frame`
         - `statusBar.foreground`: `neutrals.secondaryForeground`
         - `statusBar.border`: `neutrals.border`
         - `statusBar.noFolderBackground`: `surfaces.level0Frame`
         - `statusBar.debuggingBackground`: `accents.terracottaOrange`
         - `statusBar.debuggingForeground`: `surfaces.level0Frame`
         - `titleBar.activeBackground`: `surfaces.level0Frame`
         - `titleBar.activeForeground`: `neutrals.foreground`
         - `titleBar.inactiveBackground`: `surfaces.level0Frame`
         - `titleBar.inactiveForeground`: `neutrals.mutedForeground`
         - `titleBar.border`: `neutrals.border`
         - `editorGroup.border`: `neutrals.border`
         - `editorGroupHeader.tabsBackground`: `surfaces.level0Frame`
         - `editorGroupHeader.tabsBorder`: `neutrals.border`
         - `tab.activeBackground`: `surfaces.level1Focus`
         - `tab.activeForeground`: `neutrals.foreground`
         - `tab.activeBorderTop`: `accents.skyBlue`
         - `tab.inactiveBackground`: `surfaces.level0Frame`
         - `tab.inactiveForeground`: `neutrals.mutedForeground`
         - `tab.unfocusedActiveBackground`: `surfaces.level0Frame`
         - `tab.unfocusedActiveForeground`: `neutrals.secondaryForeground`
         - `tab.border`: `neutrals.border`
         - `tab.hoverBackground`: `applyOpacity(surfaces.level1Focus, OPACITY_TAB_HOVER)`
         - `breadcrumb.background`: `surfaces.level1Focus`
         - `breadcrumb.foreground`: `neutrals.mutedForeground`
         - `breadcrumb.focusForeground`: `neutrals.foreground`
         - `breadcrumb.activeSelectionForeground`: `accents.skyBlue`
         - `list.hoverBackground`: `applyOpacity(neutrals.foreground, OPACITY_LIST_HOVER)`
         - `list.activeSelectionBackground`: `applyOpacity(accents.skyBlue, OPACITY_LIST_ACTIVE)`
         - `list.activeSelectionForeground`: `neutrals.foreground`
         - `list.inactiveSelectionBackground`: `applyOpacity(neutrals.foreground, OPACITY_LIST_INACTIVE)`
         - `list.inactiveSelectionForeground`: `neutrals.foreground`
         - `list.highlightForeground`: `accents.amberGold`
         - `button.background`: `accents.skyBlue`
         - `button.foreground`: `surfaces.level0Frame`
         - `button.hoverBackground`: `applyOpacity(accents.skyBlue, OPACITY_BUTTON_HOVER)`
         - `button.secondaryBackground`: `surfaces.level2Elevated`
         - `button.secondaryForeground`: `neutrals.foreground`
         - `badge.background`: `accents.skyBlue`
         - `badge.foreground`: `surfaces.level0Frame`
       - **Grupo 3 — Widgets elevados Nivel 2 (`buildElevatedWidgetColors`):**
         - `editorWidget.background`: `surfaces.level2Elevated`
         - `editorWidget.foreground`: `neutrals.foreground`
         - `editorWidget.border`: `neutrals.borderStrong`
         - `editorHoverWidget.background`: `surfaces.level2Elevated`
         - `editorHoverWidget.foreground`: `neutrals.foreground`
         - `editorHoverWidget.border`: `neutrals.borderStrong`
         - `editorSuggestWidget.background`: `surfaces.level2Elevated`
         - `editorSuggestWidget.foreground`: `neutrals.foreground`
         - `editorSuggestWidget.border`: `neutrals.borderStrong`
         - `editorSuggestWidget.selectedBackground`: `applyOpacity(accents.skyBlue, OPACITY_LIST_ACTIVE)`
         - `editorSuggestWidget.highlightForeground`: `accents.amberGold`
         - `menu.background`: `surfaces.level2Elevated`
         - `menu.foreground`: `neutrals.foreground`
         - `menu.selectionBackground`: `applyOpacity(accents.skyBlue, OPACITY_LIST_ACTIVE)`
         - `menu.selectionForeground`: `neutrals.foreground`
         - `menu.separatorBackground`: `neutrals.borderStrong`
         - `menu.border`: `neutrals.borderStrong`
         - `dropdown.background`: `surfaces.level2Elevated`
         - `dropdown.listBackground`: `surfaces.level2Elevated`
         - `dropdown.foreground`: `neutrals.foreground`
         - `dropdown.border`: `neutrals.borderStrong`
         - `input.background`: `surfaces.level2Elevated`
         - `input.foreground`: `neutrals.foreground`
         - `input.placeholderForeground`: `neutrals.mutedForeground`
         - `input.border`: `neutrals.borderStrong`
         - `inputOption.activeBorder`: `accents.skyBlue`
         - `inputOption.activeBackground`: `applyOpacity(accents.skyBlue, OPACITY_INPUT_OPTION_BG)`
         - `inputOption.activeForeground`: `neutrals.foreground`
         - `quickInput.background`: `surfaces.level2Elevated`
         - `quickInput.foreground`: `neutrals.foreground`
         - `quickInputList.focusBackground`: `applyOpacity(accents.skyBlue, OPACITY_LIST_ACTIVE)`
         - `notifications.background`: `surfaces.level2Elevated`
         - `notifications.foreground`: `neutrals.foreground`
         - `notifications.border`: `neutrals.borderStrong`
         - `notificationCenterHeader.background`: `surfaces.level2Elevated`
         - `notificationCenterHeader.foreground`: `neutrals.foreground`
       - **Grupo 4 — Interacción del editor por temperatura y overview ruler (`buildEditorInteractionColors`):**
         - `editor.lineHighlightBackground`: `applyOpacity(neutrals.foreground, OPACITY_LINE_HIGHLIGHT)`
         - `editor.lineHighlightBorder`: `neutrals.border`
         - `editor.selectionBackground`: `applyOpacity(accents.skyBlue, OPACITY_SELECTION)`
         - `editor.inactiveSelectionBackground`: `applyOpacity(accents.skyBlue, OPACITY_INACTIVE_SELECTION)`
         - `editor.selectionHighlightBackground`: `applyOpacity(accents.skyBlue, OPACITY_SELECTION_HIGHLIGHT)`
         - `editor.selectionHighlightBorder`: `applyOpacity(accents.skyBlue, OPACITY_SELECTION_HIGHLIGHT_BORDER)`
         - `editor.wordHighlightBackground`: `applyOpacity(accents.skyBlue, OPACITY_WORD_HIGHLIGHT)`
         - `editor.wordHighlightBorder`: `applyOpacity(accents.skyBlue, OPACITY_WORD_HIGHLIGHT_BORDER)`
         - `editor.wordHighlightStrongBackground`: `applyOpacity(accents.skyBlue, OPACITY_WORD_HIGHLIGHT_STRONG)`
         - `editor.wordHighlightStrongBorder`: `applyOpacity(accents.skyBlue, OPACITY_WORD_HIGHLIGHT_BORDER)`
         - `editor.findMatchBackground`: `applyOpacity(accents.terracottaOrange, OPACITY_FIND_MATCH)`
         - `editor.findMatchBorder`: `accents.amberGold`
         - `editor.findMatchHighlightBackground`: `applyOpacity(accents.amberGold, OPACITY_FIND_MATCH_HIGHLIGHT)`
         - `editor.findMatchHighlightBorder`: `applyOpacity(accents.amberGold, OPACITY_FIND_MATCH_HIGHLIGHT_BORDER)`
         - `editor.findRangeHighlightBackground`: `applyOpacity(accents.amberGold, OPACITY_FIND_RANGE_HIGHLIGHT)`
         - `editorBracketMatch.background`: `applyOpacity(accents.iceCyan, OPACITY_BRACKET_MATCH)`
         - `editorBracketMatch.border`: `accents.iceCyan`
         - `editorOverviewRuler.findMatchForeground`: `accents.amberGold`
         - `editorOverviewRuler.selectionHighlightForeground`: `applyOpacity(accents.skyBlue, OPACITY_OVERVIEW_RULER)`
         - `editorOverviewRuler.errorForeground`: `status.error`
         - `editorOverviewRuler.warningForeground`: `status.warning`
         - `editorOverviewRuler.infoForeground`: `status.info`
         - `editorOverviewRuler.addedForeground`: `status.success`
         - `editorOverviewRuler.modifiedForeground`: `status.modified`
         - `editorOverviewRuler.deletedForeground`: `status.deleted`
       - **Grupo 5 — Diffs en doble intensidad, gutter y Git (`buildDiffAndGitColors`):**
         - `diffEditor.insertedLineBackground`: `applyOpacity(status.success, OPACITY_DIFF_LINE)`
         - `diffEditor.insertedTextBackground`: `applyOpacity(status.success, OPACITY_DIFF_TEXT)`
         - `diffEditor.removedLineBackground`: `applyOpacity(status.deleted, OPACITY_DIFF_LINE)`
         - `diffEditor.removedTextBackground`: `applyOpacity(status.deleted, OPACITY_DIFF_TEXT)`
         - `diffEditor.diagonalFill`: `applyOpacity(neutrals.borderStrong, OPACITY_DIFF_DIAGONAL)`
         - `diffEditor.border`: `neutrals.border`
         - `editorGutter.addedBackground`: `status.success`
         - `editorGutter.modifiedBackground`: `status.modified`
         - `editorGutter.deletedBackground`: `status.deleted`
         - `gitDecoration.addedResourceForeground`: `status.success`
         - `gitDecoration.modifiedResourceForeground`: `status.modified`
         - `gitDecoration.deletedResourceForeground`: `status.deleted`
         - `gitDecoration.untrackedResourceForeground`: `accents.mintTurquoise`
         - `gitDecoration.ignoredResourceForeground`: `neutrals.subtleForeground`
         - `gitDecoration.conflictingResourceForeground`: `accents.terracottaOrange`
         - `gitDecoration.renamedResourceForeground`: `accents.iceCyan`
       - **Grupo 6 — Diagnósticos (`buildDiagnosticColors`):**
         - `editorError.foreground`: `status.error`
         - `editorWarning.foreground`: `status.warning`
         - `editorInfo.foreground`: `status.info`
         - `problemsErrorIcon.foreground`: `status.error`
         - `problemsWarningIcon.foreground`: `status.warning`
         - `problemsInfoIcon.foreground`: `status.info`
         - `inputValidation.errorBackground`: `applyOpacity(status.error, OPACITY_VALIDATION_BG)`
         - `inputValidation.errorBorder`: `status.error`
         - `inputValidation.warningBackground`: `applyOpacity(status.warning, OPACITY_VALIDATION_BG)`
         - `inputValidation.warningBorder`: `status.warning`
         - `inputValidation.infoBackground`: `applyOpacity(status.info, OPACITY_VALIDATION_BG)`
         - `inputValidation.infoBorder`: `status.info`
       - **Grupo 7 — Terminal integrada en Nivel 0 y 16 ANSI (`buildTerminalColors`):**
         - `terminal.background`: `surfaces.level0Frame`
         - `terminal.foreground`: `neutrals.foreground`
         - `terminal.border`: `neutrals.border`
         - `terminalCursor.foreground`: `accents.amberGold`
         - `terminal.selectionBackground`: `applyOpacity(accents.skyBlue, OPACITY_SELECTION)`
         - `terminal.findMatchBackground`: `applyOpacity(accents.terracottaOrange, OPACITY_FIND_MATCH)`
         - `terminal.findMatchBorder`: `accents.amberGold`
         - `terminal.findMatchHighlightBackground`: `applyOpacity(accents.amberGold, OPACITY_FIND_MATCH_HIGHLIGHT)`
         - `terminal.ansiBlack`: `ansi.black`
         - `terminal.ansiRed`: `ansi.red`
         - `terminal.ansiGreen`: `ansi.green`
         - `terminal.ansiYellow`: `ansi.yellow`
         - `terminal.ansiBlue`: `ansi.blue`
         - `terminal.ansiMagenta`: `ansi.magenta`
         - `terminal.ansiCyan`: `ansi.cyan`
         - `terminal.ansiWhite`: `ansi.white`
         - `terminal.ansiBrightBlack`: `ansi.brightBlack`
         - `terminal.ansiBrightRed`: `ansi.brightRed`
         - `terminal.ansiBrightGreen`: `ansi.brightGreen`
         - `terminal.ansiBrightYellow`: `ansi.brightYellow`
         - `terminal.ansiBrightBlue`: `ansi.brightBlue`
         - `terminal.ansiBrightMagenta`: `ansi.brightMagenta`
         - `terminal.ansiBrightCyan`: `ansi.brightCyan`
         - `terminal.ansiBrightWhite`: `ansi.brightWhite`
     - Restricción estricta de rojo/coral: únicamente las claves de errores/diagnósticos (`errorForeground`, `editorError.foreground`, `problemsErrorIcon.foreground`, `editorOverviewRuler.errorForeground`, `inputValidation.error*`), eliminaciones Git/Diff (`diffEditor.removed*`, `editorGutter.deletedBackground`, `editorOverviewRuler.deletedForeground`, `gitDecoration.deletedResourceForeground`) y `terminal.ansiRed` / `terminal.ansiBrightRed` pueden usar `status.error`, `status.deleted`, `ansi.red` o `ansi.brightRed`.
   - Unidades de commit esperadas:
     1) `feat(adr-003): implementar mapeador puro de workbench e interaccion` (`src/theme/workbench-colors.ts`)
   - Cubre: `CA-1`, `CA-2`, `CA-3`, `CA-4`, `CA-5`, `CA-6`
   - Verificación del paso: `npm run typecheck; npm run lint`

2. **Integrar `buildWorkbenchColors` en `src/theme/theme-builder.ts` y regenerar artefacto**:
   - Crear / modificar: `src/theme/theme-builder.ts`, `themes/zed-carbon-color-theme.json` (regenerado vía `npm run build`, prohibido editar manualmente)
   - Referencia (solo lectura): `src/theme/workbench-colors.ts`, `src/theme/theme-document.ts`, `src/cli/build-theme.ts`
   - Cambios / Contratos mínimos:
     - Importar `buildWorkbenchColors` desde `./workbench-colors.js`.
     - Reemplazar el diccionario temporal `rawColors` en `buildThemeDocument(palette)` por `buildWorkbenchColors(palette)` manteniendo el ordenamiento determinista mediante `sortRecordByCodePoint(...)`.
     - Conservar `tokenColors: []` y `semanticTokenColors: sortRecordByCodePoint({})`.
     - Ejecutar `npm run build` para regenerar `themes/zed-carbon-color-theme.json`.
   - Unidades de commit esperadas:
     1) `feat(adr-003): integrar buildWorkbenchColors en theme-builder y regenerar tema` (`src/theme/theme-builder.ts`, `themes/zed-carbon-color-theme.json`)
   - Cubre: `CA-7`
   - Verificación del paso: `npm run typecheck; npm run lint; npm run build; git diff --exit-code -- themes/; npm test`

3. **Implementar suite de pruebas de Workbench, WCAG 2.1 y esquema en `tests/workbench-colors.test.ts`**:
   - Crear / modificar: `tests/workbench-colors.test.ts`
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/theme/workbench-colors.ts`, `src/theme/theme-builder.ts`, `tests/wcag-contrast.ts`, `tests/theme-generator-boundaries.test.ts`
   - Cambios / Contratos mínimos:
     - Cero literales hexadecimales `#rrggbb` / `#rrggbbaa` en el archivo (usar `BASE_SEMANTIC_PALETTE` y `applyOpacity` para preservar intacto `tests/theme-generator-boundaries.test.ts`).
     - Incluir casos `it('CA-n: ...')` verificando todos los criterios:
       - `CA-1`: verifica jerarquía estricta de 3 superficies (`surfaces.level0Frame` en `activityBar.background`, `sideBar.background`, `sideBarSectionHeader.background`, `panel.background`, `statusBar.background`, `titleBar.activeBackground`, `tab.inactiveBackground`, `terminal.background`; `surfaces.level1Focus` en `editor.background`, `tab.activeBackground`, `breadcrumb.background`; `surfaces.level2Elevated` en `editorWidget.background`, `editorHoverWidget.background`, `editorSuggestWidget.background`, `menu.background`, `dropdown.background`, `input.background`, `quickInput.background`, `notifications.background`).
       - `CA-2`: verifica contraste interactivo por temperatura y `selectionHighlight`:
         - `editor.selectionBackground` comparte RGB base con `accents.skyBlue` y tiene canal alfa; `editor.selectionHighlightBackground` tiene opacidad estrictamente menor que `editor.selectionBackground`, incluye `editor.selectionHighlightBorder` definido y su borde supera `>= 3.0:1` contra `level1Focus`.
         - `editor.findMatchBackground` y `editor.findMatchHighlightBackground` derivan de `accents.terracottaOrange` y `accents.amberGold` (gama cálida diferenciada de la selección fría), con `editor.findMatchBorder` igual a `accents.amberGold`.
         - `neutrals.foreground` mantiene contraste WCAG `>= 4.5:1` sobre los fondos compuestos (`compositeAlphaOverOpaque`) de `editor.selectionBackground`, `editor.selectionHighlightBackground`, `editor.findMatchBackground` y `editor.findMatchHighlightBackground` sobre `level1Focus`.
       - `CA-3`: verifica diffs en doble intensidad: `diffEditor.insertedLineBackground` y `diffEditor.insertedTextBackground` derivan de `status.success` con canal alfa de texto estrictamente mayor que el de línea; `diffEditor.removedLineBackground` y `diffEditor.removedTextBackground` derivan de `status.deleted` con canal alfa de texto estrictamente mayor que el de línea; `neutrals.foreground` mantiene contraste `>= 4.5:1` sobre los fondos compuestos de `insertedTextBackground` y `removedTextBackground` sobre `level1Focus`.
       - `CA-4`: verifica terminal integrada: `terminal.background === surfaces.level0Frame`, `terminal.foreground === neutrals.foreground`, mapeo 1:1 de los 16 slots `terminal.ansi*` contra `BASE_SEMANTIC_PALETTE.ansi`, y contraste WCAG sobre `terminal.background` (`>= 4.5:1` para `terminal.foreground` y los 14 slots ANSI visibles; `>= 3.0:1` para `terminal.ansiBrightBlack`).
       - `CA-5`: verifica accesibilidad WCAG 2.1 AA (`>= 4.5:1`) para pares principales de UI: textos de editor, `activityBar`, `activityBarBadge`, `sideBar`, `panel`, `statusBar` (normal y `debugging`), `titleBar`, `tab.active*`, `button`, `button.secondary*`, `badge`, widgets elevados (`editorHoverWidget`, `editorSuggestWidget`, `menu`, `dropdown`, `input`, `quickInput`, `notifications`) y diagnósticos (`editorError`, `editorWarning`, `editorInfo`) sobre sus fondos efectivos.
       - `CA-6`: verifica gobernanza cromática y esquema VS Code: todas las claves de `colors` cumplen `^[a-zA-Z][a-zA-Z0-9]*(\.[a-zA-Z0-9]+)*$` y `HEX_COLOR_PATTERN`; ningún valor en `colors` tiene saturación `> 0` con hue en banda morado/violeta `[255, 330]`; las únicas claves con saturación `> 0` y hue en banda rojo/coral (`[0, 15]` o `[345, 360]`) pertenecen al conjunto explícito permitido de errores/diagnósticos, eliminaciones Git/Diff y `terminal.ansiRed` / `terminal.ansiBrightRed`.
       - `CA-7`: verifica integración en `buildThemeDocument(BASE_SEMANTIC_PALETTE)` y cero deriva: `document.colors` contiene todas las claves de `buildWorkbenchColors(BASE_SEMANTIC_PALETTE)` ordenadas por code point, `document.tokenColors` permanece vacío, y `themes/zed-carbon-color-theme.json` coincide byte a byte con la salida serializada.
   - Unidades de commit esperadas:
     1) `test(adr-003): agregar pruebas de workbench, interaccion, terminal y wcag` (`tests/workbench-colors.test.ts`)
   - Cubre: `CA-1`, `CA-2`, `CA-3`, `CA-4`, `CA-5`, `CA-6`, `CA-7`
   - Verificación del paso: `pwsh scripts/verify.ps1`

### 9. Criterios de aceptación
- `CA-1`: `buildWorkbenchColors(palette)` asigna estrictamente los 3 niveles de superficie (`level0Frame`, `level1Focus`, `level2Elevated`) a sus respectivos grupos de marco, foco y capas elevadas. Verificación: `npm test` (casos `CA-1`).
- `CA-2`: La interacción del editor separa selección fría (`skyBlue`), `selectionHighlight` con opacidad menor y borde nítido (`>= 3.0:1`), y búsqueda cálida (`terracottaOrange` / `amberGold`), manteniendo contraste `>= 4.5:1` para `neutrals.foreground` sobre los fondos compuestos. Verificación: `npm test` (casos `CA-2`).
- `CA-3`: `diffEditor` aplica doble intensidad (alfa de texto > alfa de línea para inserciones y eliminaciones) conservando contraste `>= 4.5:1` para `neutrals.foreground` sobre ambos fondos compuestos. Verificación: `npm test` (casos `CA-3`).
- `CA-4`: La terminal integrada alinea `terminal.background` a `level0Frame`, mapea 1:1 los 16 slots `terminal.ansi*` y cumple WCAG `>= 4.5:1` en los 14 ANSI visibles y `terminal.foreground` (`>= 3.0:1` en `ansiBrightBlack`). Verificación: `npm test` (casos `CA-4`).
- `CA-5`: Todos los pares principales de texto/fondo de Workbench (chrome, pestañas, botones, badges, widgets elevados y diagnósticos) cumplen contraste WCAG 2.1 `>= 4.5:1` sobre su fondo efectivo. Verificación: `npm test` (casos `CA-5`).
- `CA-6`: Todas las claves y valores de `colors` cumplen formato de esquema VS Code y `#rrggbb`/`#rrggbbaa` en minúsculas, sin tonos morado/violeta en ningún rol y con rojo/coral restringido exclusivamente a errores/diagnósticos, eliminaciones Git/Diff y `terminal.ansiRed` / `ansiBrightRed`. Verificación: `npm test` (casos `CA-6`).
- `CA-7`: `buildThemeDocument` integra `buildWorkbenchColors`, mantiene orden canónico por code point y regenera `themes/zed-carbon-color-theme.json` sin deriva ni literales hexadecimales fuera de `src/palette/`. Verificación: `npm test` (casos `CA-7`) y `pwsh scripts/verify.ps1`.

### 10. Registro de cambios de la Parte B
<!-- Solo Implementación. Una fila al cerrar cada paso (en commit separado docs(adr-003): registrar avance del paso N), listando los commits atómicos del paso. -->
| Fecha | Paso | Commits | Archivos afectados | Cambio / Implementación | Resultado / Validación |
|---|---|---|---|---|---|
| 12-12-2026 | 1 | `bcab368` | `src/theme/workbench-colors.ts` | Mapeador puro `buildWorkbenchColors` con los 7 dominios visuales, opacidades nombradas y restriccion de rojo/morado. | `npm run typecheck`, `npm run lint` y `pwsh scripts/verify.ps1` OK |
| 12-12-2026 | 2 | `1655048` | `src/theme/theme-builder.ts`, `themes/zed-carbon-color-theme.json` | Integracion de `buildWorkbenchColors` en `buildThemeDocument` y regeneracion determinista del tema. | `npm run typecheck`, `npm run lint`, `npm run build`, `npm test` y `pwsh scripts/verify.ps1` OK |
| 12-12-2026 | 3 | `592ab0d` | `tests/workbench-colors.test.ts` | Suite de pruebas `CA-1` a `CA-7` para jerarquia de superficies, interaccion por temperatura, diffs, terminal, WCAG 2.1, gobernanza cromatica y cero deriva. | `pwsh scripts/verify.ps1` OK (5 archivos, 28 pruebas) |

### 11. Enmiendas
<!-- Menores: Auditoría. Mayores: Arquitectura. Solo rigen en estado Aprobada; el estado lo cambia el Responsable. La Parte A nunca se enmienda: se reemplaza con un nuevo ADR. -->
| ID | Fecha | Clase | Secciones | Cambio y motivo | Autor (rol / modelo) | Estado |
|---|---|---|---|---|---|---|
