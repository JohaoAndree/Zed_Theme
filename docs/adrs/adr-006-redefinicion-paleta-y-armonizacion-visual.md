# ADR-006: Redefinición de paleta en negro absoluto y armonización visual

<!-- Template-Version: 2.4.1. Archivo: docs/adrs/adr-006-redefinicion-paleta-y-armonizacion-visual.md -->

- Estado: Accepted (aprobado el 18-12-2026)
- Etapa: E1
- Riesgo: Bajo
- Depende de: ADR-005
- Reemplaza a: ADR-002, ADR-003, ADR-004 (decisiones visuales de paleta, workbench y sintaxis; conserva la arquitectura del generador y la infraestructura de pruebas WCAG/esquema)
- Referencias:
  - Visual Studio Code — Theme Color Reference: https://code.visualstudio.com/api/references/theme-color
  - TextMate — Language Grammars / Scope Naming Conventions: https://macromates.com/manual/en/language_grammars
  - Visual Studio Code — Semantic Highlighting Guide: https://code.visualstudio.com/api/language-extensions/semantic-highlight-guide
  - Microsoft Pylance — Semantic Highlighting (`selfParameter`): https://github.com/microsoft/pylance-release#semantic-highlighting
  - W3C — Web Content Accessibility Guidelines (WCAG) 2.1 (1.4.3 Contrast Minimum y 1.4.11 Non-text Contrast): https://www.w3.org/TR/WCAG21/
- Walkthrough: docs/walkthroughs/adr-006.md

---
## PARTE A — DECISIÓN (congelada al aceptar)

### 1. Contexto
Tras implementar `ADR-005`, la inspección visual en vivo dentro de VS Code sobre el kit `demo/` y la iteración directa del Responsable (cuyo entorno personal opera con Luz Nocturna al 50%, mientras el paquete publicado en el VS Code Marketplace se visualiza habitualmente en pantallas sRGB estándar de 6500 K) evidenciaron mejoras clave antes de generar capturas finales y publicar:

1. **Superficies carbón grisáceas frente a negro absoluto:** el fondo `level1Focus` (`#1e1e1e`) proyectaba un gris lavado en el editor. La nueva jerarquía sitúa el lienzo principal en negro absoluto (`#000000`), el marco en `#0a0a0a` y las capas elevadas en `#141414`, con bordes neutros finos (`#1f1f1f` / `#2e2e2e`) que delimitan cada plano.
2. **Paleta de 4 acentos en dos temperaturas calibrada para Marketplace:** la paleta anterior fragmentaba la sintaxis en tonos desaturados (`amberGold`, `terracottaOrange`, `mintTurquoise`, `skyBlue`, `iceCyan`). La nueva propuesta consolida 4 acentos claros y memorizables: amarillo protagonista (`#ffe600`, calibrado desde `#fbff00` para evitar tinte lima/halo en pantallas 6500 K del Marketplace manteniendo `L = 0.917` por debajo del texto `#e6e6e6`), oro cálido para datos (`#f2c94c`), cian estructura (`#3fa9cc`) y cian hielo para tipos (`#56d4ff`), además de rojo único (`#ff5252`) y verde único (`#00e676`).
3. **Eliminación de herencia residual de la paleta previa:** las pruebas visuales realizadas con sobrescrituras de usuario mezclaban claves nuevas con 85 claves heredadas de Workbench (57 cromáticas) y selectores TextMate/semánticos más específicos del tema base anterior (`#76b4e8`, `#e5b567`, `#6bc5a8`, `#e57373`, `#e08a5b`, `#88d4e6`). Implementar únicamente la capa parcial habría producido un resultado distinto al aprobado visualmente.
4. **Ruido semántico en TypeScript y datos estructurados:** mapear `variable.readonly` y `property.readonly` a un acento teñía casi todos los identificadores `const`/`readonly` igual que literales; además, unificar `constant.language` con strings en JSON/YAML impedía distinguir `"true"` de `true`.
5. **Itálicas y límites de alcance:** las capturas mezclaban itálicas heredadas en keywords, parámetros y `this`/`self` pese a que la intención del Responsable es reservar la itálica únicamente a comentarios y `*énfasis*` Markdown sin forzar `fontStyle` en el resto del código. Asimismo, las llaves anidadas (`editorBracketHighlight.*`) deben quedar delegadas a los valores por defecto de VS Code.

### 2. Alternativas
1. **Redefinición en negro absoluto (`#000000` / `#0a0a0a` / `#141414`) con 4 acentos calibrados para Marketplace (`#ffe600`, `#f2c94c`, `#3fa9cc`, `#56d4ff`), rojo/verde unificados (`#ff5252`/`#00e676`), mapeo integral sin herencia, `italic` solo en comentarios y énfasis Markdown, `const`/`readonly` neutros y sin sobreescribir `editorBracketHighlight.*`:**
   - *Descripción:* Sustituir por completo `NeutralPalette`, `AccentPalette`, `StatusPalette`, `AnsiPalette` y los mapeadores de Workbench, TextMate y Semantic Tokens sin dejar rastros heredados del tema anterior; reservar el amarillo `#ffe600` a foco, cursor, funciones y elementos activos, controles UI heredados a cian estructura/hielo (`#3fa9cc`/`#56d4ff`), `constant.language` a `#3fa9cc`, `variable.readonly`/`property.readonly` a blanco `#e6e6e6`, Diff a 3 roles (`#00e676`, `#ff5252`, `#b5b5b5`), `italic` solo en comentarios y `*énfasis*` Markdown, y omitir `editorBracketHighlight.*`.
   - *Ventajas:* Elimina el 100% de la deriva visual por herencia, evita el halo/tinte lima de `#fbff00` en monitores 6500 K sin alterar la calidez bajo Luz Nocturna 50%, cumple WCAG 2.1 AA en todas las superficies y compuestos relevantes y respeta el alcance pedido por el Responsable.
   - *Desventajas:* Rompe la invariante previa de luminancia creciente (`level0Frame < level1Focus`) y renombra los campos de `AccentPalette`, exigiendo actualizar mapeadores y pruebas unitarias.
2. **Conservar `#fbff00` exacto de la prueba en vivo bajo Luz Nocturna 50%, `variable.readonly` en oro (`#f2c94c`) e itálicas heredadas en keywords y parámetros:**
   - *Descripción:* Trasladar literalmente los valores probados con Luz Nocturna 50% sin calibración sRGB 6500 K, manteniendo `const` en oro e itálicas en código.
   - *Ventajas:* Coincidencia exacta con la pantalla personal del Responsable con filtro cálido activo.
   - *Desventajas:* `#fbff00` tiene `OKLCH L = 0.965` (superior al texto `#e6e6e6`, `L = 0.925`, `19.41:1`), generando halo y matiz verdoso/ácido en monitores 6500 K del Marketplace; `variable.readonly` en oro vuelve a saturar TypeScript de literales aparentes y las itálicas parciales producen inconsistencia visual.
3. **Ajuste incremental sobre las superficies originales (`#161616` / `#1e1e1e` / `#262626`) subiendo solo saturación:**
   - *Descripción:* Conservar `#1e1e1e` como fondo del editor y ajustar saturación de los 5 acentos previos.
   - *Ventajas:* Menor impacto en pruebas y nombres existentes.
   - *Desventajas:* Mantiene el fondo gris lavado rechazado por el Responsable y conserva la fragmentación de 5 acentos (`terracottaOrange` superfluo).

### 3. Criterios de elección
1. **Contraste verificable WCAG 2.1 AA (`>= 4.5:1` texto normal; `>= 3.0:1` elementos no textuales / texto grande):** cumplimiento en los 3 planos (`#000000`, `#0a0a0a`, `#141414`) y sus compuestos interactivos (única excepción transitoria documentada: comentario `#808080` sobre selección `#56d4ff33` = `3.79:1`).
2. **Coherencia cromática y calibración dual sin herencia residual:** armonía tanto bajo Luz Nocturna 50% como en pantallas estándar sRGB 6500 K del Marketplace, erradicando el 100% de claves/selectores heredados de la paleta anterior.
3. **Claridad semántica sin ruido sintáctico:** `variable.readonly` y `property.readonly` en blanco neutro (`#e6e6e6`), `constant.language` diferenciado de strings en JSON/YAML y código, `italic` únicamente en comentarios y `*énfasis*` Markdown sin forzar `fontStyle` en el resto del código, y Diff reducido a 3 roles.
4. **Orientación espacial inequívoca y separación por temperatura:** archivo activo destacado en pestaña fusionada y Explorer (`#ffe600`), selección fría (`#56d4ff`) con borde nítido frente a búsqueda cálida (`#ffe600`/`#f2c94c`).

### 4. Decisión
Se adopta la **Alternativa 1**: redefinir `SemanticPalette` en negro absoluto (`#000000` / `#0a0a0a` / `#141414`) con 4 acentos calibrados para Marketplace (`#ffe600`, `#f2c94c`, `#3fa9cc`, `#56d4ff`), rojo y verde unificados (`#ff5252` / `#00e676`), mapeo completo sin herencia en Workbench/TextMate/Semantic, `italic` exclusivo en comentarios y énfasis Markdown, `const`/`readonly` neutros y sin sobreescribir `editorBracketHighlight.*`.

### 5. Sustento
- **Criterio 1 (WCAG 2.1 AA):** `#ffe600` logra `16.57:1` / `15.62:1` / `14.54:1` en `#000000` / `#0a0a0a` / `#141414` (`OKLCH L = 0.917`, bajo el texto `#e6e6e6` con `L = 0.925`); `editor.findMatchBackground` con `#ffe600` al 20% (`0x33`) eleva el contraste sobre keywords `#3fa9cc` a `5.07:1`; `editor.selectionHighlightBorder` con `#56d4ff` al 50% (`0x80`) alcanza `3.48:1` (`>= 3.0:1`); `input.placeholderForeground: #808080` sobre `#0f0f0f` logra `4.85:1`; `titleBar.inactiveForeground: #808080` sobre `#060606` logra `5.13:1`; `#ff5252` alcanza `6.58`/`6.20`/`5.77:1` y `#00e676` alcanza `12.58`/`11.86`/`11.04:1`.
- **Criterio 2 (Coherencia y calibración dual):** calibrar `#fbff00` → `#ffe600` elimina el tinte lima/halo en monitores 6500 K preservando calidez bajo Luz Nocturna 50%; mapear explícitamente todas las claves de Workbench, TextMate y Semantic Tokens elimina cualquier rastro de `#76b4e8`, `#e5b567`, `#6bc5a8`, `#e57373`, `#e08a5b` y `#88d4e6`.
- **Criterio 3 (Claridad semántica):** `variable.readonly`/`property.readonly` pasan a `#e6e6e6` mientras `variable.readonly.defaultLibrary` y `variable.other.constant` mantienen `#f2c94c`; `constant.language` (`true`, `false`, `null`, `None`) pasa a `#3fa9cc` frente a strings y números en `#f2c94c`; solo `Comments`/`comment` y `Markdown Italic` declaran `italic`, omitiendo `fontStyle` en el resto del código; Diff usa exclusivamente `#00e676`, `#ff5252` y `#b5b5b5`.
- **Criterio 4 (Orientación y temperatura):** pestaña fusionada (`tab.activeBackground: #000000`, `tab.activeBorderTop: #ffe600`, `tab.activeForeground: #ffe600`) y selección en Explorer (`list.activeSelection*` / `list.inactiveSelection*` en `#ffe600` con fondo tenue) hacen inequívoco el archivo activo; controles UI heredados (`button`, `badge`, `textLink`, `info`, `git.modified`) en `#3fa9cc`/`#56d4ff` evitan saturar la interfaz de amarillo.

### 6. Consecuencias, riesgos y seguridad
#### 6.1 Consecuencias y riesgos aceptados
- Se conservan los identificadores `level0Frame` (`#0a0a0a`), `level1Focus` (`#000000`) y `level2Elevated` (`#141414`) como roles espaciales (`0=marco`, `1=foco`, `2=elevado`) para mantener intacto el vocabulario del dominio; la invariante pasa a `level1Luminance < level0Luminance < level2Luminance`.
- *Trade-off de matiz aceptado:* `#ffe600` (`OKLCH h = 101.4°`, `C = 0.192`) queda más cerca de `#f2c94c` (`h = 90.5°`, `C = 0.146`, `Δh = 10.9°`, `ΔL = 0.067`) que `#fbff00`, compensado por mayor saturación (100% vs. 86.5%) y menor fatiga/halo a 6500 K.
- *Riesgo aceptado sobre llaves anidadas:* al omitir deliberadamente todas las claves `editorBracketHighlight.*` para respetar los colores por defecto de VS Code, el JSON compilado mantiene cero morado, pero el nivel 2 interno por defecto de VS Code en temas oscuros puede renderizarse en `#DA70D6` hasta que el Responsable decida abordarlo en un ADR futuro.
- *Excepción WCAG transitoria aceptada:* comentarios `#808080` bajo selección activa `#56d4ff33` (`3.79:1`) se mantienen por corresponder a un estado interactivo transitorio.

#### 6.2 Seguridad
- Datos que se tocan y su clasificación: públicos (constantes cromáticas, reglas declarativas JSON del tema, pruebas y guía `demo/CHECKLIST-VISUAL.md`).
- Superficie expuesta: Sin superficie nueva; modifica únicamente constantes cromáticas y reglas declarativas dentro de `src/palette/`, `src/theme/`, `tests/` y `demo/`, sin nuevas dependencias ni cambios en `.vscodeignore` o en el empaquetado `.vsix`.
- Amenazas relevantes (STRIDE) y mitigación → criterio que la verifica:

| Amenaza | Categoría | Mitigación | Verificación (SAST / Prueba / DAST) | Criterio |
|---|---|---|---|---|
| Deriva del artefacto generado o dispersión de hexadecimales fuera de la paleta única | Tampering (T) | Prohibir literales hexadecimales fuera de `src/palette/` y verificar regeneración determinista byte a byte | Prueba estática + `npm run build` + `git diff --exit-code -- themes/` | `CA-SEC-1` |

---
## PARTE B — ESPECIFICACIÓN DE IMPLEMENTACIÓN (compresor de contexto para el agente)

### 7. Alcance y fuera de alcance
- **Incluye:**
  - Redefinición completa de `NeutralPalette`, `AccentPalette`, `StatusPalette`, `AnsiPalette` y `BASE_SEMANTIC_PALETTE` en `src/palette/semantic-palette.ts` (y actualización de JSDoc de `SurfaceHierarchy`).
  - Actualización integral de `src/theme/workbench-colors.ts`: superficies `#000000`/`#0a0a0a`/`#141414` y micro-superficies neutras, absorción de todas las claves heredadas de Workbench, controles UI heredados en `#3fa9cc`/`#56d4ff`, foco activo `#ffe600`, todas las transparencias mediante constantes nombradas y `applyOpacity`, y sin `editorBracketHighlight.*`.
  - Actualización integral de `src/theme/token-colors.ts`: 48 reglas TextMate en orden explícito de cascada para los 7 lenguajes prioritarios más mejoras transversales gratuitas (quitar sufijos `.ts` en `this` e interpolación para JS/JSX, generalizar `punctuation.definition.variable`); `italic` exclusivamente en `Comments` y `Markdown Italic`; sin `fontStyle` en el resto del código; `meta.function-call entity.name.function` y `meta.function-call.generic` en lugar de `meta.function-call` suelto; JSON/YAML en 3 roles cromáticos (claves `#56d4ff`, strings y números `#f2c94c`, literales `true`/`false`/`null` y puntuación estructural `#3fa9cc`); Diff en 3 roles (`#00e676`, `#ff5252`, `#b5b5b5`).
  - Actualización de `src/theme/semantic-token-colors.ts`: 33 claves con `variable.readonly`/`property.readonly` en `#e6e6e6`, `variable.readonly.defaultLibrary` en `#f2c94c`, `selfParameter` en `#3fa9cc` (respaldado por la documentación oficial de Microsoft Pylance), `comment` como único token semántico con `italic: true`, y sin `builtinType`.
  - Actualización de pruebas en `tests/wcag-contrast.test.ts`, `tests/workbench-colors.test.ts`, `tests/token-colors.test.ts` y `tests/syntax-and-semantic.test.ts`.
  - Regeneración determinista de `themes/zed-carbon-color-theme.json` y actualización de `demo/CHECKLIST-VISUAL.md`.
- **NO incluye (YAGNI estricto):**
  - Reglas `editorBracketHighlight.foreground1..6` ni `editorBracketHighlight.unexpectedBracket.foreground` (se respetan los valores por defecto de VS Code).
  - Cobertura específica ni validación empírica de lenguajes fuera de los 7 prioritarios (HTML, CSS/SCSS, Go, Rust, C/C++, C#, Java/Kotlin, PHP/Shell, SQL — diferidos a un futuro `ADR-007`), ni el token semántico `builtinType` de rust-analyzer.
  - Variantes adicionales del tema (claro, con itálicas en código, etc.) ni configuración en runtime.
  - Cambios en `src/theme/theme-document.ts`, `src/theme/theme-builder.ts`, `src/theme/json-serializer.ts`, `src/cli/build-theme.ts`, `package.json`, `.vscodeignore` o `.vscode/launch.json`.
  - Capturas de pantalla, icono o publicación en el VS Code Marketplace.
- **Dependencias autorizadas:** ninguna (cero dependencias nuevas).
- **Reglas transversales aplicables (de cumplimiento obligatorio):**
  - Cero literales hexadecimales `#rrggbb` / `#rrggbbaa` fuera de `src/palette/`; en `src/palette/` todos los hex deben ser opacos `#rrggbb` en minúsculas y toda transparencia debe declararse como constante nombrada vía `applyOpacity(color, OPACITY_*)`.
  - Prohibido editar manualmente `themes/zed-carbon-color-theme.json` (solo mediante `npm run build`).
  - Cero tonos morado/violeta/púrpura en el tema generado (rango HSL `255..330°` con saturación `> 0`); rojo restringido exclusivamente a errores/diagnósticos, eliminaciones Git/Diff, `Invalid Syntax`, `Diff Deleted` y `terminal.ansiRed`/`ansiBrightRed`.
  - Cero `any`, `as unknown as ...`, `eslint-disable`, `@ts-ignore`, `@ts-expect-error`, ni efectos secundarios (`fs`, `Date`, `Math.random`, `process.env`) en `src/palette/` o `src/theme/`.
  - Identificadores en inglés; JSDoc, comentarios y mensajes de `Error` en español sin tildes; archivos UTF-8 con saltos de línea LF.

### 8. Pasos de implementación

1. **Paso 1 — Redefinir `SemanticPalette`, `BASE_SEMANTIC_PALETTE` y pruebas de paleta/WCAG:**
   - Modificar: `src/palette/semantic-palette.ts`, `tests/wcag-contrast.test.ts`
   - Referencia (solo lectura): `tests/wcag-contrast.ts`, `tests/color-hue.ts`, `tests/wcag-contrast-reference-values.test.ts`
   - Cambios / Contratos mínimos:
     - `SurfaceHierarchy` conserva exactamente 3 claves `readonly HexColor` (actualizar JSDoc aclarando que `0/1/2` denotan rol espacial `0=marco`, `1=foco`, `2=elevado`, no orden de luminancia):
       - `level0Frame: '#0a0a0a'`
       - `level1Focus: '#000000'`
       - `level2Elevated: '#141414'`
     - `NeutralPalette` define exactamente 13 claves acromáticas (`r === g === b`) en `#rrggbb` minúsculas:
       - `foreground: '#e6e6e6'`
       - `secondaryForeground: '#d4d4d4'`
       - `silverForeground: '#b5b5b5'`
       - `mutedForeground: '#9a9a9a'`
       - `inactiveForeground: '#8a8a8a'`
       - `commentForeground: '#808080'`
       - `subtleForeground: '#6e6e6e'`
       - `inactiveFrameSurface: '#060606'`
       - `inputSurface: '#0f0f0f'`
       - `lineHighlightSurface: '#121212'`
       - `borderSubtle: '#1a1a1a'`
       - `border: '#1f1f1f'`
       - `borderStrong: '#2e2e2e'`
     - `AccentPalette` define exactamente 4 claves `readonly HexColor`:
       - `vividYellow: '#ffe600'`
       - `warmGold: '#f2c94c'`
       - `structureCyan: '#3fa9cc'`
       - `iceCyan: '#56d4ff'`
     - `StatusPalette` unifica rojo y verde en fuente única:
       - `error: '#ff5252'`, `warning: '#f2c94c'`, `info: '#56d4ff'`, `success: '#00e676'`, `modified: '#3fa9cc'`, `deleted: '#ff5252'`
     - `AnsiPalette` define los 16 slots ANSI:
       - `black: '#141414'`, `red: '#ff5252'`, `green: '#00e676'`, `yellow: '#ffe600'`, `blue: '#3fa9cc'`, `magenta: '#ff9632'`, `cyan: '#3fe0ff'`, `white: '#d4d4d4'`, `brightBlack: '#767676'`, `brightRed: '#ff7a7a'`, `brightGreen: '#24ff6b'`, `brightYellow: '#ffe600'`, `brightBlue: '#56d4ff'`, `brightMagenta: '#ffb347'`, `brightCyan: '#4ae8ff'`, `brightWhite: '#ffffff'`
     - En `tests/wcag-contrast.test.ts`:
       - En `CA-1`: validar `level1Luminance < level0Luminance` y `level0Luminance < level2Luminance`, acromaticidad de todas las entradas de `surfaces` y `neutrals`, 13 claves en `neutrals` y 4 claves exactas en `accents` (`vividYellow`, `warmGold`, `structureCyan`, `iceCyan`).
       - En `CA-2`: mantener cero morado y rojo/coral restringido exclusivamente a `status.error`, `status.deleted`, `ansi.red`, `ansi.brightRed`.
       - En `CA-3` y `CA-6`: actualizar `accents.amberGold` a `accents.vividYellow`.
       - En `CA-5`: validar WCAG AA normal (`>= 4.5:1`) en las 3 superficies (`level0Frame`, `level1Focus`, `level2Elevated`) para `foreground`, `secondaryForeground`, `silverForeground`, `mutedForeground`, `inactiveForeground`, `commentForeground`, `accents.*` y `status.*`; AA normal para `commentForeground` sobre `inputSurface` (`4.85:1`) e `inactiveFrameSurface` (`5.13:1`); AA large (`>= 3.0:1`) para `subtleForeground` sobre `level0Frame` y `level1Focus`, y para `ansi.brightBlack` sobre `level0Frame`; AA normal para los 14 slots ANSI visibles sobre `level0Frame`.
   - Unidades de commit esperadas: 1) `feat(adr-006): redefinir SemanticPalette en negro absoluto y 4 acentos calibrados`; 2) `test(adr-006): actualizar pruebas WCAG de paleta para ADR-006`.
   - Cubre: `CA-1`, `CA-2`
   - Verificación del paso: `npx vitest run tests/wcag-contrast.test.ts tests/wcag-contrast-reference-values.test.ts`

2. **Paso 2 — Actualizar mapeo integral de Workbench sin herencia y pruebas de contraste compuesto:**
   - Modificar: `src/theme/workbench-colors.ts`, `tests/workbench-colors.test.ts`
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/theme/theme-document.ts`
   - Cambios / Contratos mínimos:
     - Declarar todas las opacidades como constantes nombradas (cero literales mágicos sueltos) usadas exclusivamente con `applyOpacity`:
       - `OPACITY_TRANSPARENT = 0` (`0x00`)
       - `OPACITY_SUBTLE_TINT = 0.08` (`0x14`)
       - `OPACITY_SELECTION_HIGHLIGHT = 0.1` (`0x1a`)
       - `OPACITY_WORD_HIGHLIGHT = 0.12` (`0x1f`)
       - `OPACITY_ACTIVE_TINT = 0.14` (`0x24`)
       - `OPACITY_FIND_MATCH_HIGHLIGHT = 0.15` (`0x26`)
       - `OPACITY_DIFF_INSERTED_TEXT = 0.16` (`0x29`; usado también en `inputValidation.*Background` y `editorBracketMatch.background`)
       - `OPACITY_SELECTION = 0.2` (`0x33`; usado en `editor.selectionBackground`, `selection.background`, `terminal.selectionBackground`, `editor.findMatchBackground`, `terminal.findMatchBackground`, `inputOption.activeBackground`, `editor.wordHighlightStrongBackground`)
       - `OPACITY_DIFF_DIAGONAL = 0.25` (`0x40`)
       - `OPACITY_SCROLLBAR = 0.35` (`0x59`)
       - `OPACITY_FOCUS_OUTLINE = 0.4` (`0x66`)
       - `OPACITY_BORDER_HIGHLIGHT = 0.5` (`0x80`; usado en `editor.selectionHighlightBorder` [`3.48:1` >= `3.0:1`], `editor.findMatchHighlightBorder`, `editor.wordHighlightBorder`, `editor.wordHighlightStrongBorder`)
       - `OPACITY_SCROLLBAR_HOVER = 0.55` (`0x8c`)
       - `OPACITY_FOCUS_BORDER = 0.6` (`0x99`)
       - `OPACITY_OVERVIEW_RULER = 0.75` (`0xbf`; usado también en `scrollbarSlider.activeBackground`)
       - `OPACITY_WIDGET_SHADOW = 0.8` (`0xcc`)
       - `OPACITY_BUTTON_HOVER = 0.85` (`0xd9`)
     - Actualizar las 7 funciones puras de `src/theme/workbench-colors.ts` (absorbiendo el 100% de las claves heredadas, **sin emitir ninguna clave `editorBracketHighlight.*`**):
       - *`buildBaseAndSurfaceColors`:* `foreground: neutrals.foreground`, `disabledForeground: neutrals.subtleForeground`, `errorForeground: status.error`, `descriptionForeground: neutrals.mutedForeground`, `icon.foreground: neutrals.secondaryForeground`, `focusBorder: applyOpacity(accents.vividYellow, OPACITY_FOCUS_BORDER)`, `widget.border: neutrals.borderStrong`, `widget.shadow: applyOpacity(surfaces.level1Focus, OPACITY_WIDGET_SHADOW)`, `selection.background: applyOpacity(accents.iceCyan, OPACITY_SELECTION)`, `sash.hoverBorder: accents.structureCyan`, `textLink.foreground: accents.iceCyan`, `textLink.activeForeground: accents.structureCyan`, `editor.background`/`editorGutter.background`/`minimap.background`/`editorStickyScroll.background`: `surfaces.level1Focus`, `editor.foreground: neutrals.foreground`, `editorLineNumber.foreground: neutrals.subtleForeground`, `editorLineNumber.activeForeground: neutrals.foreground`, `editorCursor.foreground: accents.vividYellow`, `editorWhitespace.foreground: neutrals.borderStrong`, `editorIndentGuide.background1: neutrals.border`, `editorIndentGuide.activeBackground1: neutrals.borderStrong`, `editorRuler.foreground: neutrals.border`, `scrollbar.shadow: surfaces.level0Frame`, `scrollbarSlider.background`: `applyOpacity(neutrals.borderStrong, OPACITY_SCROLLBAR)`, `scrollbarSlider.hoverBackground`: `applyOpacity(neutrals.borderStrong, OPACITY_SCROLLBAR_HOVER)`, `scrollbarSlider.activeBackground`: `applyOpacity(neutrals.subtleForeground, OPACITY_OVERVIEW_RULER)`.
       - *`buildNavigationAndChromeColors`:* `activityBar.background: surfaces.level0Frame`, `activityBar.foreground`/`activityBar.activeBorder`/`activityBarBadge.background`: `accents.vividYellow`, `activityBar.inactiveForeground: neutrals.commentForeground`, `activityBar.border: neutrals.border`, `activityBarBadge.foreground: surfaces.level1Focus`; `sideBar.background: surfaces.level0Frame`, `sideBar.foreground: neutrals.secondaryForeground`, `sideBar.border: neutrals.border`, `sideBarTitle.foreground: neutrals.foreground`, `sideBarSectionHeader.background: surfaces.level0Frame`, `sideBarSectionHeader.foreground: neutrals.silverForeground`, `sideBarSectionHeader.border: neutrals.borderSubtle`; `panel.background: surfaces.level0Frame`, `panel.border: neutrals.border`, `panelTitle.activeBorder`/`panelTitle.activeForeground`: `accents.vividYellow`, `panelTitle.inactiveForeground: neutrals.commentForeground`; `statusBar.background`/`statusBar.noFolderBackground`: `surfaces.level0Frame`, `statusBar.foreground: neutrals.secondaryForeground`, `statusBar.border: neutrals.border`, `statusBar.debuggingBackground: accents.vividYellow`, `statusBar.debuggingForeground: surfaces.level1Focus`; `titleBar.activeBackground: surfaces.level0Frame`, `titleBar.activeForeground: neutrals.secondaryForeground`, `titleBar.inactiveBackground: neutrals.inactiveFrameSurface`, `titleBar.inactiveForeground: neutrals.commentForeground`, `titleBar.border: neutrals.border`; `editorGroup.border`/`editorGroupHeader.tabsBorder`/`editorGroupHeader.border`: `neutrals.border`, `editorGroupHeader.tabsBackground: surfaces.level0Frame`; `tab.activeBackground: surfaces.level1Focus`, `tab.activeForeground`/`tab.activeBorderTop`: `accents.vividYellow`, `tab.activeBorder: surfaces.level1Focus`, `tab.inactiveBackground: surfaces.level0Frame`, `tab.inactiveForeground: neutrals.inactiveForeground`, `tab.unfocusedActiveBackground: surfaces.level0Frame`, `tab.unfocusedActiveForeground: neutrals.secondaryForeground`, `tab.border: neutrals.borderSubtle`, `tab.hoverBackground: neutrals.lineHighlightSurface`; `breadcrumb.background: surfaces.level1Focus`, `breadcrumb.foreground: neutrals.mutedForeground`, `breadcrumb.focusForeground: neutrals.foreground`, `breadcrumb.activeSelectionForeground: accents.vividYellow`; `list.hoverBackground: surfaces.level2Elevated`, `list.activeSelectionBackground: applyOpacity(accents.vividYellow, OPACITY_ACTIVE_TINT)`, `list.activeSelectionForeground: accents.vividYellow`, `list.inactiveSelectionBackground: applyOpacity(accents.vividYellow, OPACITY_SUBTLE_TINT)`, `list.inactiveSelectionForeground: accents.vividYellow`, `list.focusOutline: applyOpacity(accents.vividYellow, OPACITY_FOCUS_OUTLINE)`, `list.highlightForeground: accents.vividYellow`; `button.background: accents.structureCyan`, `button.foreground: surfaces.level1Focus`, `button.hoverBackground: applyOpacity(accents.structureCyan, OPACITY_BUTTON_HOVER)`, `button.secondaryBackground: surfaces.level2Elevated`, `button.secondaryForeground: neutrals.foreground`, `badge.background: accents.structureCyan`, `badge.foreground: surfaces.level1Focus`.
       - *`buildElevatedWidgetColors`:* `editorWidget.*`/`editorHoverWidget.*`/`editorSuggestWidget.*`/`menu.*`/`dropdown.*`/`quickInput.*`/`notifications.*` con fondo `surfaces.level2Elevated`, texto `neutrals.foreground` y borde `neutrals.borderStrong`; `editorHoverWidget.statusBarBackground: neutrals.borderSubtle`; `editorSuggestWidget.selectedBackground`/`menu.selectionBackground`/`quickInputList.focusBackground`: `applyOpacity(accents.vividYellow, OPACITY_ACTIVE_TINT)`; `editorSuggestWidget.selectedForeground`/`editorSuggestWidget.highlightForeground`/`menu.selectionForeground`/`quickInputList.focusForeground`/`quickInputList.focusIconForeground`: `accents.vividYellow`; `menu.separatorBackground`/`pickerGroup.border`: `neutrals.borderStrong`; `pickerGroup.foreground: accents.warmGold`; `notificationCenterHeader.background: neutrals.borderSubtle`, `notificationCenterHeader.foreground: neutrals.foreground`; `input.background: neutrals.inputSurface`, `input.foreground: neutrals.foreground`, `input.border: neutrals.borderStrong`, `input.placeholderForeground: neutrals.commentForeground`, `inputOption.activeBorder: accents.structureCyan`, `inputOption.activeBackground: applyOpacity(accents.structureCyan, OPACITY_SELECTION)`, `inputOption.activeForeground: neutrals.foreground`.
       - *`buildEditorInteractionColors`:* `editor.lineHighlightBackground: neutrals.lineHighlightSurface`, `editor.lineHighlightBorder: applyOpacity(surfaces.level1Focus, OPACITY_TRANSPARENT)`; selección fría en `accents.iceCyan` (`editor.selectionBackground`: `OPACITY_SELECTION`, `editor.inactiveSelectionBackground`: `OPACITY_ACTIVE_TINT`, `editor.selectionHighlightBackground`: `OPACITY_SELECTION_HIGHLIGHT`, `editor.selectionHighlightBorder`: `OPACITY_BORDER_HIGHLIGHT`, `editor.wordHighlightBackground`: `OPACITY_WORD_HIGHLIGHT`, `editor.wordHighlightBorder`: `OPACITY_BORDER_HIGHLIGHT`, `editor.wordHighlightStrongBackground`: `OPACITY_SELECTION`, `editor.wordHighlightStrongBorder`: `OPACITY_BORDER_HIGHLIGHT`, `editorOverviewRuler.selectionHighlightForeground`: `OPACITY_OVERVIEW_RULER`); búsqueda cálida en `accents.vividYellow` (`editor.findMatchBackground`: `OPACITY_SELECTION`, `editor.findMatchBorder`: opaco, `editorOverviewRuler.findMatchForeground`: opaco) y `accents.warmGold` (`editor.findMatchHighlightBackground`: `OPACITY_FIND_MATCH_HIGHLIGHT`, `editor.findMatchHighlightBorder`: `OPACITY_BORDER_HIGHLIGHT`, `editor.findRangeHighlightBackground`: `OPACITY_SUBTLE_TINT`); `editorBracketMatch.background: applyOpacity(accents.iceCyan, OPACITY_DIFF_INSERTED_TEXT)`, `editorBracketMatch.border: accents.iceCyan`; `editorOverviewRuler.{error,warning,info,added,modified,deleted}Foreground` desde `status.*`. **No emitir claves `editorBracketHighlight.*`.**
       - *`buildDiffAndGitColors`:* `diffEditor.insertedLineBackground`: `applyOpacity(status.success, OPACITY_SUBTLE_TINT)`, `diffEditor.insertedTextBackground`: `applyOpacity(status.success, OPACITY_DIFF_INSERTED_TEXT)`, `diffEditor.removedLineBackground`: `applyOpacity(status.deleted, OPACITY_SUBTLE_TINT)`, `diffEditor.removedTextBackground`: `applyOpacity(status.deleted, OPACITY_ACTIVE_TINT)`, `diffEditor.diagonalFill`: `applyOpacity(neutrals.borderStrong, OPACITY_DIFF_DIAGONAL)`, `diffEditor.border: neutrals.border`; `editorGutter.{added,modified,deleted}Background` desde `status.{success,modified,deleted}`; `gitDecoration.addedResourceForeground: status.success`, `modifiedResourceForeground: status.modified`, `deletedResourceForeground: status.deleted`, `untrackedResourceForeground: status.success`, `ignoredResourceForeground: neutrals.subtleForeground`, `conflictingResourceForeground: accents.warmGold`, `renamedResourceForeground: accents.iceCyan`.
       - *`buildDiagnosticColors`:* `editor{Error,Warning,Info}.foreground`, `problems{Error,Warning,Info}Icon.foreground` e `inputValidation.{error,warning,info}Border` desde `status.{error,warning,info}`; `inputValidation.{error,warning,info}Background` vía `applyOpacity(status.*, OPACITY_DIFF_INSERTED_TEXT)`.
       - *`buildTerminalColors`:* `terminal.background: surfaces.level0Frame`, `terminal.foreground: neutrals.foreground`, `terminal.border: neutrals.border`, `terminalCursor.foreground: accents.vividYellow`, `terminal.selectionBackground: applyOpacity(accents.iceCyan, OPACITY_SELECTION)`, `terminal.findMatchBackground: applyOpacity(accents.vividYellow, OPACITY_SELECTION)`, `terminal.findMatchBorder: accents.vividYellow`, `terminal.findMatchHighlightBackground: applyOpacity(accents.warmGold, OPACITY_FIND_MATCH_HIGHLIGHT)`, y los 16 slots `terminal.ansi*` desde `palette.ansi`.
     - En `tests/workbench-colors.test.ts`:
       - Actualizar `CA-1` incluyendo `editorGutter.background`, `minimap.background`, `editorStickyScroll.background` en Nivel 1 (`#000000`), y verificando `input.background === neutrals.inputSurface`, `titleBar.inactiveBackground === neutrals.inactiveFrameSurface` y `notificationCenterHeader.background === neutrals.borderSubtle`.
       - Actualizar `CA-2`: selección fría en `accents.iceCyan`, `editor.selectionHighlightBorder` >= `3.0:1`, búsqueda cálida en `accents.vividYellow`/`accents.warmGold`, contraste AA compuesto de `neutrals.foreground` y `accents.structureCyan` (keyword) sobre `editor.selectionBackground` (`5.53:1`) y `editor.findMatchBackground` (`5.07:1`), y documentar en comentario la excepción transitoria de comentario `#808080` sobre selección `#56d4ff33` (`3.79:1`).
       - En `CA-5`: añadir contraste AA para `tab.activeForeground` sobre `tab.activeBackground`, `list.activeSelectionForeground` y `list.inactiveSelectionForeground` sobre sus fondos compuestos contra `sideBar.background`, `editorSuggestWidget.selectedForeground` sobre su fondo compuesto contra `editorSuggestWidget.background`, `quickInputList.focusForeground` sobre su fondo compuesto contra `quickInput.background`, `menu.selectionForeground` sobre su fondo compuesto contra `menu.background`, `pickerGroup.foreground` sobre `quickInput.background`, y verificar explícitamente que ninguna clave comienza con `'editorBracketHighlight.'`.
       - Mantener `ALLOWED_RED_CORAL_KEYS` con exactamente las 13 claves autorizadas (sin `editorBracketHighlight.unexpectedBracket.foreground`).
   - Unidades de commit esperadas: 1) `feat(adr-006): actualizar workbench completo sin herencia y calibrado a ffe600`; 2) `test(adr-006): actualizar pruebas de workbench y contraste compuesto`.
   - Cubre: `CA-3`, `CA-4`
   - Verificación del paso: `npx vitest run tests/workbench-colors.test.ts`

3. **Paso 3 — Actualizar reglas TextMate, resaltado semántico y pruebas sintácticas:**
   - Modificar: `src/theme/token-colors.ts`, `src/theme/semantic-token-colors.ts`, `tests/token-colors.test.ts`, `tests/syntax-and-semantic.test.ts`
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/theme/theme-document.ts`
   - Cambios / Contratos mínimos:
     - **Política de itálicas (`src/theme/token-colors.ts`):** declarar `FONT_STYLE_ITALIC` únicamente en `'Comments'` y `'Markdown Italic'`. Omitir `fontStyle` en todas las demás reglas de código (eliminar `FONT_STYLE_NONE`). Conservar `FONT_STYLE_BOLD` en `Markdown Headings`, `Markdown Bold`, `Diff Headers`; `FONT_STYLE_UNDERLINE` en `Invalid Syntax`, `Markdown Link URLs`; `FONT_STYLE_STRIKETHROUGH` en `Deprecated Syntax`.
     - **48 reglas TextMate en orden estricto de cascada (`src/theme/token-colors.ts`):**
       - *Core (19 reglas):*
         1. `Comments` (`['comment', 'punctuation.definition.comment']`) → `neutrals.commentForeground`, `italic`.
         2. `Keywords and Storage` (`['keyword', 'keyword.control', 'storage', 'storage.type', 'storage.modifier']`) → `accents.structureCyan`.
         3. `Symbolic Operators` (`['keyword.operator', 'keyword.operator.assignment', 'keyword.operator.arithmetic', 'keyword.operator.comparison', 'keyword.operator.logical']`) → `neutrals.secondaryForeground`.
         4. `Word and Logical Operators` (`['keyword.operator.expression', 'keyword.operator.new', 'keyword.operator.wordlike', 'keyword.operator.logical.python']`) → `accents.structureCyan`.
         5. `Functions and Methods` (`['entity.name.function', 'meta.function-call entity.name.function', 'meta.function-call.generic', 'support.function', 'entity.name.function.decorator']`) → `accents.vividYellow` (sin `meta.function-call` suelto para no teñir argumentos).
         6. `Types, Classes and Namespaces` (`['entity.name.type', 'entity.name.class', 'entity.name.namespace', 'entity.other.inherited-class', 'support.type', 'support.class']`) → `accents.iceCyan`.
         7. `Strings` (`['string', 'string.quoted', 'string.template']`) → `accents.warmGold`.
         8. `Documentation Strings` (`['string.docstring', 'string.quoted.docstring.single.python', 'string.quoted.docstring.multi.python', 'string.quoted.docstring.raw.single.python', 'string.quoted.docstring.raw.multi.python', 'comment.block.documentation']`) → `neutrals.mutedForeground` (ubicada después de `Strings` para precedencia correcta).
         9. `String Escapes and Regular Expressions` (`['constant.character.escape', 'string.regexp']`) → `accents.warmGold`.
         10. `Language Constants` (`['constant.language']`) → `accents.structureCyan`.
         11. `Numbers and Constants` (`['constant.numeric', 'constant.other', 'constant.other.enum', 'variable.other.constant']`) → `accents.warmGold`.
         12. `Parameters` (`'variable.parameter'`) → `neutrals.foreground`.
         13. `Variables` (`['variable', 'variable.other.readwrite', 'variable.other.readwrite.alias', 'variable.other.local', 'punctuation.definition.variable']`) → `neutrals.foreground`.
         14. `Language Variables` (`['variable.language', 'variable.language.this', 'variable.language.self', 'variable.language.special.self.python']`) → `accents.structureCyan` (sin sufijo `.ts` para cubrir JS/JSX).
         15. `Properties and Attributes` (`['variable.other.property', 'variable.object.property', 'variable.other.object.property', 'entity.other.attribute-name', 'meta.object-literal.key']`) → `neutrals.foreground`.
         16. `Punctuation and Braces` (`['punctuation', 'punctuation.separator', 'punctuation.terminator', 'punctuation.accessor', 'meta.brace']`) → `neutrals.mutedForeground`.
         17. `Template Interpolation Delimiters` (`['punctuation.definition.template-expression.begin', 'punctuation.definition.template-expression.end', 'punctuation.definition.string.template.begin', 'punctuation.definition.string.template.end', 'punctuation.section.embedded', 'punctuation.definition.decorator']`) → `accents.structureCyan` (sin sufijo `.ts` para cubrir JS/JSX).
         18. `Invalid Syntax` (`['invalid', 'invalid.illegal']`) → `status.error`, `underline`.
         19. `Deprecated Syntax` (`'invalid.deprecated'`) → `neutrals.mutedForeground`, `strikethrough`.
       - *Scripting y tipados (10 reglas):*
         20. `Python Decorators` (`['entity.name.function.decorator.python', 'meta.function.decorator.python', 'meta.function.decorator.python support.type.python']`) → `accents.vividYellow`.
         21. `Python Magic Symbols` (`['support.function.magic.python', 'support.variable.magic.python']`) → `accents.vividYellow`.
         22. `Python Parameters` (`['variable.parameter.function.language.python', 'variable.parameter.function-call.python']`) → `neutrals.foreground`.
         23. `PowerShell Cmdlets and Functions` (`['support.function.powershell', 'entity.name.function.powershell']`) → `accents.vividYellow`.
         24. `PowerShell Flags and Options` (`['variable.parameter.option.powershell', 'constant.other.option.powershell']`) → `neutrals.foreground`.
         25. `PowerShell Variables and Sigils` (`['variable.other.readwrite.powershell', 'punctuation.definition.variable.powershell']`) → `neutrals.foreground`.
         26. `PowerShell Constants` (`'variable.other.constant.powershell'`) → `accents.warmGold`.
         27. `TypeScript and JavaScript Decorators` (`['meta.decorator.ts entity.name.function.ts', 'meta.decorator.tsx entity.name.function.tsx']`) → `accents.vividYellow`.
         28. `TypeScript Primitives and Builtin Types` (`['support.type.python', 'support.type.primitive.ts', 'support.type.primitive.tsx', 'support.type.builtin.ts', 'support.type.builtin.tsx', 'entity.name.type.alias.ts', 'entity.name.type.interface.ts', 'entity.name.type.enum.ts']`) → `accents.iceCyan`.
         29. `TSX and JSX Tags and Components` (`['entity.name.tag.tsx', 'support.class.component.tsx', 'entity.name.tag.jsx', 'support.class.component.jsx']`) → `accents.iceCyan`.
       - *Datos estructurados JSON/YAML (6 reglas en 3 roles cromáticos):*
         30. `JSON and YAML Keys` (`['support.type.property-name.json', 'support.type.property-name.yaml', 'entity.name.tag.yaml']`) → `accents.iceCyan`.
         31. `JSON and YAML Structural Punctuation` (`['punctuation.separator.key-value.yaml', 'punctuation.separator.dictionary.key-value.json', 'punctuation.definition.block.sequence.item.yaml', 'punctuation.support.type.property-name.begin.json', 'punctuation.support.type.property-name.end.json', 'punctuation.separator.dictionary.pair.json', 'punctuation.separator.array.json']`) → `accents.structureCyan`.
         32. `JSON and YAML Strings` (`['string.quoted.double.json', 'string.quoted.single.yaml', 'string.quoted.double.yaml', 'string.unquoted.plain.out.yaml', 'string.unquoted.plain.in.yaml', 'string.unquoted.block.yaml', 'punctuation.definition.string.begin.json', 'punctuation.definition.string.end.json']`) → `accents.warmGold`.
         33. `JSON and YAML Language Literals` (`['constant.language.json', 'constant.language.boolean.yaml', 'constant.language.null.yaml']`) → `accents.structureCyan`.
         34. `JSON and YAML Numbers` (`['constant.numeric.json', 'constant.numeric.yaml']`) → `accents.warmGold`.
         35. `YAML Anchors and Aliases` (`['entity.name.type.anchor.yaml', 'variable.other.alias.yaml']`) → `accents.vividYellow`.
       - *Markdown (8 reglas):*
         36. `Markdown Headings` (`['markup.heading', 'markup.heading.markdown', 'entity.name.section.markdown']`) → `accents.vividYellow`, `bold`.
         37. `Markdown Structural Punctuation` (`['punctuation.definition.heading.markdown', 'punctuation.definition.list.begin.markdown', 'punctuation.definition.bold.markdown', 'punctuation.definition.italic.markdown', 'punctuation.definition.strikethrough.markdown', 'punctuation.definition.raw.markdown', 'punctuation.definition.markdown', 'punctuation.definition.quote.begin.markdown', 'punctuation.definition.link.title.begin.markdown', 'punctuation.definition.link.title.end.markdown', 'punctuation.definition.metadata.markdown', 'punctuation.definition.string.begin.markdown', 'punctuation.definition.string.end.markdown']`) → `accents.structureCyan`.
         38. `Markdown Bold` (`'markup.bold.markdown'`) → `neutrals.foreground`, `bold`.
         39. `Markdown Italic` (`'markup.italic.markdown'`) → `neutrals.foreground`, `italic`.
         40. `Markdown Code` (`['markup.inline.raw', 'markup.inline.raw.string', 'markup.inline.raw.string.markdown', 'markup.fenced_code.block.markdown', 'fenced_code.block.language', 'fenced_code.block.language.markdown']`) → `accents.warmGold`.
         41. `Markdown Link Titles` (`['string.other.link.title.markdown', 'string.other.link.description.markdown']`) → `accents.warmGold`.
         42. `Markdown Link URLs` (`['markup.underline.link.markdown', 'markup.underline.link.image.markdown']`) → `accents.vividYellow`, `underline`.
         43. `Markdown Quotes` (`'markup.quote.markdown'`) → `neutrals.silverForeground`.
       - *Diff y Git (5 reglas en 3 roles):*
         44. `Diff Inserted` (`['markup.inserted', 'markup.inserted.diff', 'punctuation.definition.inserted.diff']`) → `status.success`.
         45. `Diff Deleted` (`['markup.deleted', 'markup.deleted.diff', 'punctuation.definition.deleted.diff']`) → `status.deleted`.
         46. `Diff Changed` (`['markup.changed', 'markup.changed.diff', 'punctuation.definition.changed.diff']`) → `neutrals.silverForeground`.
         47. `Diff Headers` (`['meta.diff.header', 'meta.diff.header.from-file', 'meta.diff.header.to-file']`) → `neutrals.silverForeground`, `bold`.
         48. `Diff Ranges` (`['meta.diff.range', 'punctuation.definition.range.diff']`) → `neutrals.silverForeground`.
     - **33 claves exactas en `src/theme/semantic-token-colors.ts`:**
       - `accents.vividYellow` (6): `function`, `function.defaultLibrary`, `method`, `method.defaultLibrary`, `macro`, `decorator`.
       - `accents.iceCyan` (9): `type`, `type.defaultLibrary`, `class`, `class.defaultLibrary`, `interface`, `enum`, `struct`, `typeParameter`, `namespace`.
       - `accents.warmGold` (5): `string`, `number`, `enumMember`, `regexp`, `variable.readonly.defaultLibrary`.
       - `accents.structureCyan` (2): `keyword`, `selfParameter` (respaldado por Microsoft Pylance).
       - `Object.freeze({ foreground: neutrals.commentForeground, italic: true })` (1): `comment` (único token semántico con `italic: true`).
       - `neutrals.foreground` (8): `variable`, `variable.readonly`, `variable.defaultLibrary`, `parameter`, `parameter.declaration`, `property`, `property.declaration`, `property.readonly`.
       - `neutrals.secondaryForeground` (1): `operator`.
       - `Object.freeze({ strikethrough: true })` (1): `'*.deprecated'`.
     - En `tests/token-colors.test.ts` y `tests/syntax-and-semantic.test.ts`:
       - Actualizar contrato exacto de las 48 reglas TextMate y `EXPECTED_SEMANTIC_KEYS_COUNT = 33`.
       - Verificar explícitamente que las únicas reglas `tokenColors` con `fontStyle === 'italic'` son `'Comments'` y `'Markdown Italic'`, que el resto de reglas de código omiten `fontStyle` (`undefined`), que el único token semántico con `italic: true` es `'comment'`, que `'meta.function-call'` no aparece como scope suelto y que `'builtinType'` no existe.
       - En `CA-7` de `tests/syntax-and-semantic.test.ts`, actualizar `accents.skyBlue` a `accents.structureCyan`.
   - Unidades de commit esperadas: 1) `feat(adr-006): armonizar tokenColors en 4 acentos e italicas solo en comentarios`; 2) `feat(adr-006): actualizar semanticTokenColors para const, readonly y selfParameter`; 3) `test(adr-006): actualizar pruebas de sintaxis TextMate y semantica`.
   - Cubre: `CA-5`, `CA-6`
   - Verificación del paso: `npx vitest run tests/token-colors.test.ts tests/syntax-and-semantic.test.ts`

4. **Paso 4 — Regenerar artefacto del tema, actualizar `demo/CHECKLIST-VISUAL.md` y validar verificación completa:**
   - Modificar: `themes/zed-carbon-color-theme.json` (generado vía `npm run build`), `demo/CHECKLIST-VISUAL.md`
   - Referencia (solo lectura): `scripts/verify.ps1`, `tests/theme-generator.test.ts`, `tests/vsix-packaging.test.ts`
   - Cambios / Contratos mínimos:
     - Ejecutar `npm run build` para regenerar `themes/zed-carbon-color-theme.json` de forma determinista desde `src/`.
     - Actualizar `demo/CHECKLIST-VISUAL.md` alineado a `ADR-006`: editor negro absoluto `#000000` < marco `#0a0a0a` < elevado `#141414`, 4 acentos (`#ffe600` amarillo protagonista calibrado para Marketplace, `#f2c94c` oro datos, `#3fa9cc` cian estructura, `#56d4ff` cian hielo) + `#ff5252`/`#00e676`, archivo activo en `#ffe600` en pestaña y Explorer, separación fría (`#56d4ff`) vs. cálida (`#ffe600`/`#f2c94c`), `italic` únicamente en comentarios y `*énfasis*` Markdown, `const`/`readonly` de TS en blanco neutro `#e6e6e6`, `$variable` en PowerShell unificado, JSON/YAML (claves `#56d4ff`, strings/números `#f2c94c`, booleanos/`null` `#3fa9cc`), Diff en 3 roles (`#00e676`/`#ff5252`/`#b5b5b5`), llaves anidadas por defecto de VS Code y terminal Nivel 0 `#0a0a0a` + 16 ANSI.
     - Ejecutar `pwsh scripts/verify.ps1` y validar `git diff --exit-code -- themes/`.
   - Unidades de commit esperadas: 1) `chore(adr-006): regenerar zed-carbon-color-theme.json desde paleta v2`; 2) `docs(adr-006): actualizar checklist de inspeccion visual de demo`.
   - Cubre: `CA-7`, `CA-SEC-1`
   - Verificación del paso: `pwsh scripts/verify.ps1`

### 9. Criterios de aceptación
- `CA-1`: `BASE_SEMANTIC_PALETTE` define `level1Focus: '#000000'`, `level0Frame: '#0a0a0a'`, `level2Elevated: '#141414'` (`level1Luminance < level0Luminance < level2Luminance`), 13 neutros acromáticos (`r === g === b`), 4 acentos (`vividYellow`, `warmGold`, `structureCyan`, `iceCyan`), `status` unificado (`error`/`deleted`: `#ff5252`, `success`: `#00e676`) y 16 slots `ansi`. Verificación: `npx vitest run tests/wcag-contrast.test.ts` (`CA-1`).
- `CA-2`: Todos los tokens visibles de `BASE_SEMANTIC_PALETTE` cumplen WCAG 2.1 AA en sus superficies correspondientes (`>= 4.5:1` texto normal, incluidos `commentForeground` sobre `inputSurface` e `inactiveFrameSurface`; `>= 3.0:1` `subtleForeground` y `ansi.brightBlack`), cero morado y rojo restringido. Verificación: `npx vitest run tests/wcag-contrast.test.ts` (`CA-2`, `CA-5`).
- `CA-3`: `buildWorkbenchColors` aplica las superficies `#000000` / `#0a0a0a` / `#141414` y micro-superficies neutras sin claves heredadas del tema anterior, destaca el archivo activo en pestaña y Explorer en `#ffe600`, asigna controles UI heredados (`button`, `badge`, `textLink`, `info`, `git.modified`) a `#3fa9cc`/`#56d4ff`, omite completamente `editorBracketHighlight.*` y cumple contraste WCAG 2.1 AA compuesto en todos los pares. Verificación: `npx vitest run tests/workbench-colors.test.ts` (`CA-1`, `CA-5`, `CA-6`).
- `CA-4`: La separación por temperatura (selección fría `#56d4ff` con `selectionHighlightBorder` al 50% `>= 3.0:1` vs. búsqueda cálida `#ffe600` al 20% `5.07:1` sobre keywords y `#f2c94c`), diffs en doble intensidad (`#00e676` / `#ff5252`) y terminal Nivel 0 `#0a0a0a` + 16 ANSI cumplen contraste WCAG 2.1 AA (excepción transitoria documentada: comentario `#808080` sobre selección `#56d4ff33` = `3.79:1`). Verificación: `npx vitest run tests/workbench-colors.test.ts` (`CA-2`, `CA-3`, `CA-4`).
- `CA-5`: `buildTokenColors` emite exactamente las 48 reglas en orden de cascada sin `meta.function-call` suelto, declara `italic` exclusivamente en `'Comments'` y `'Markdown Italic'` omitiendo `fontStyle` en el resto del código, unifica `$variable` en PowerShell, mantiene Diff en 3 roles (`#00e676`, `#ff5252`, `#b5b5b5`), mapea JSON/YAML en 3 roles cromáticos explícitos (claves `#56d4ff`, strings y números `#f2c94c`, literales `true`/`false`/`null` y puntuación estructural `#3fa9cc`), y cumple WCAG 2.1 AA en el 100% de reglas. Verificación: `npx vitest run tests/token-colors.test.ts tests/syntax-and-semantic.test.ts` (`CA-1`, `CA-2`, `CA-4`, `CA-5`).
- `CA-6`: `buildSemanticTokenColors` emite exactamente 33 claves: `variable.readonly` y `property.readonly` en `#e6e6e6`, `variable.readonly.defaultLibrary` en `#f2c94c`, `selfParameter` en `#3fa9cc` (Pylance), `comment` como único token semántico con `italic: true`, sin `builtinType` y en paridad con TextMate. Verificación: `npx vitest run tests/syntax-and-semantic.test.ts` (`CA-3`).
- `CA-7`: `themes/zed-carbon-color-theme.json` se regenera de forma determinista e idempotente sin deriva respecto a `src/`, `demo/CHECKLIST-VISUAL.md` refleja `ADR-006` y la verificación completa + empaquetado `.vsix` pasan en verde. Verificación: `pwsh scripts/verify.ps1` y `npx vitest run tests/vsix-packaging.test.ts`.
- `CA-SEC-1`: Cero literales hexadecimales fuera de `src/palette/`, cero dependencias de runtime, cero secretos (`gitleaks`), cero errores de lint/tipos/SCA y cero deriva entre `src/` y `themes/`. Verificación: `pwsh scripts/verify.ps1` y `npx vitest run tests/theme-generator-boundaries.test.ts`.

#### Trazabilidad `CA-n` ↔ pruebas Vitest
| Criterio ADR-006 | Archivo de prueba | Casos `it(...)` que lo acreditan |
|---|---|---|
| `CA-1` | `tests/wcag-contrast.test.ts` | `CA-1` (grupos congelados, 13 neutros acromáticos, 4 acentos, luminancia `level1 < level0 < level2`) |
| `CA-2` | `tests/wcag-contrast.test.ts` | `CA-2` (cero morado, rojo restringido), `CA-5` (WCAG AA en 3 superficies, micro-superficies y 16 ANSI) |
| `CA-3` | `tests/workbench-colors.test.ts` | `CA-1` (3 niveles y micro-superficies), `CA-5` (contraste AA compuesto de pestaña, Explorer, listas, menús y ausencia de `editorBracketHighlight.*`), `CA-6` (esquema, cero morado, 13 claves rojas autorizadas) |
| `CA-4` | `tests/workbench-colors.test.ts` | `CA-2` (selección fría vs. búsqueda cálida, keyword sobre ambos fondos), `CA-3` (diff doble intensidad), `CA-4` (terminal Nivel 0 + 16 ANSI) |
| `CA-5` | `tests/token-colors.test.ts`, `tests/syntax-and-semantic.test.ts` | `token-colors`: `CA-1, CA-2` (48 reglas en cascada); `syntax-and-semantic`: `CA-1`, `CA-2` (7 lenguajes, JSON/YAML en 3 roles, itálicas solo en comentarios y énfasis MD, sin `meta.function-call` suelto), `CA-4` (WCAG AA 100%), `CA-5` (cero morado, rojo restringido) |
| `CA-6` | `tests/syntax-and-semantic.test.ts` | `CA-3` (33 claves exactas, `const`/`readonly` neutros, `selfParameter` en `#3fa9cc`, sin `builtinType`, solo `comment` con `italic: true`) |
| `CA-7` | `tests/workbench-colors.test.ts`, `tests/syntax-and-semantic.test.ts`, `tests/vsix-packaging.test.ts` | `workbench`: `CA-7` (orden canónico y cero deriva); `syntax-and-semantic`: `CA-6` (determinismo e idempotencia); `vsix-packaging` + `pwsh scripts/verify.ps1` |
| `CA-SEC-1` | `tests/theme-generator.test.ts`, `tests/theme-generator-boundaries.test.ts` | `CA-SEC-1`, `CA-SEC-2`, `CA-SEC-3` y pasos de seguridad estática de `pwsh scripts/verify.ps1` |

### 10. Registro de cambios de la Parte B
| Fecha | Paso | Commits | Archivos afectados | Cambio / Implementación | Resultado / Validación |
|---|---|---|---|---|---|
| 2026-12-18 | Paso 1 | `7f37d1e`, `26b6969` | `src/palette/semantic-palette.ts`, `tests/wcag-contrast.test.ts` | Redefinicion de `SemanticPalette` en negro absoluto (`#000000` / `#0a0a0a` / `#141414`), 13 neutros acromaticos, 4 acentos calibrados (`vividYellow`, `warmGold`, `structureCyan`, `iceCyan`), `status` unificado y 16 slots `ansi`; pruebas WCAG actualizadas. | `npx vitest run tests/wcag-contrast.test.ts tests/wcag-contrast-reference-values.test.ts` → 10/10 OK |
| 2026-12-18 | Paso 2 | `2370657`, `d8fa1a7` | `src/theme/workbench-colors.ts`, `tests/workbench-colors.test.ts` | Mapeo integral de Workbench sin herencia residual, constantes `OPACITY_*`, controles UI heredados en `#3fa9cc`/`#56d4ff`, foco activo `#ffe600`, sin `editorBracketHighlight.*`; pruebas de contraste compuesto actualizadas. | `npx vitest run tests/workbench-colors.test.ts` → 6/7 OK (CA-7 pendiente de regenerar JSON en Paso 4) |
| 2026-12-18 | Paso 3 | `b6274cf`, `3a14e6a`, `e0e148a` | `src/theme/token-colors.ts`, `src/theme/semantic-token-colors.ts`, `tests/token-colors.test.ts`, `tests/syntax-and-semantic.test.ts` | 48 reglas TextMate en cascada con `italic` solo en `Comments` y `Markdown Italic`, sin `meta.function-call` suelto, JSON/YAML y Diff en 3 roles; 33 claves en `semanticTokenColors` con `const`/`readonly` neutros y `selfParameter` en `#3fa9cc`. | `npx vitest run tests/token-colors.test.ts tests/syntax-and-semantic.test.ts` → 7/8 OK (CA-6 pendiente de regenerar JSON en Paso 4) |
| 2026-12-18 | Paso 4 | `e1a33a9`, `ee3401b` | `themes/zed-carbon-color-theme.json`, `demo/CHECKLIST-VISUAL.md` | Regeneracion determinista del tema via `npm run build` y actualizacion de `demo/CHECKLIST-VISUAL.md` alineado a `ADR-006`. | `pwsh scripts/verify.ps1` → OK (`gitleaks`, `lint`, `typecheck`, 44/44 tests, SCA sin high/critical, cero deriva en `themes/`) |
| 2026-12-18 | r1 (REV-3) | `d57e136` | `demo/CHECKLIST-VISUAL.md` | Eliminada tilde en «oro calido» (linea 24) por hallazgo `REV-3`; resto de hallazgos de r1 descartados por instruccion del Responsable. | `pwsh scripts/verify.ps1` → OK (`gitleaks`, `lint`, `typecheck`, 44/44 tests, SCA sin high/critical, cero deriva en `themes/`) |

### 11. Enmiendas
| ID | Fecha | Clase | Secciones | Cambio y motivo | Autor (rol / modelo) | Estado |
|---|---|---|---|---|---|---|
