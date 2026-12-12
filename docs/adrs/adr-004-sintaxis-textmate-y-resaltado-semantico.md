# ADR-004: Reglas de sintaxis TextMate y resaltado semántico

<!-- Template-Version: 2.4.1. Archivo: docs/adrs/adr-004-sintaxis-textmate-y-resaltado-semantico.md -->

- Estado: Accepted (aprobado el 12-12-2026)
- Etapa: E1
- Riesgo: Bajo
- Depende de: ADR-002
- Referencias:
  - Visual Studio Code — Syntax Highlight Guide (TextMate scopes): https://code.visualstudio.com/api/language-extensions/syntax-highlight-guide
  - Visual Studio Code — Semantic Highlight Guide (`semanticTokenColors`): https://code.visualstudio.com/api/language-extensions/semantic-highlight-guide
  - TextMate Manual — Naming Conventions: https://macromates.com/manual/en/language_grammars#naming_conventions
  - W3C WCAG 2.1 — Contrast (Minimum) SC 1.4.3: https://www.w3.org/TR/WCAG21/#contrast-minimum
- Walkthrough: docs/walkthroughs/adr-004.md

---
## PARTE A — DECISIÓN (congelada al aceptar)

### 1. Contexto
`ADR-001` estableció el generador determinista base (`buildThemeDocument` en `src/theme/theme-builder.ts`), `ADR-002` definió la paleta semántica única (`BASE_SEMANTIC_PALETTE` en `src/palette/semantic-palette.ts`) junto al verificador WCAG 2.1 (`tests/wcag-contrast.ts`), y `ADR-003` completó el mapeo de Workbench e interacción (`buildWorkbenchColors`). Sin embargo, `buildThemeDocument` sigue emitiendo `tokenColors: []` y `semanticTokenColors: {}`, dejando el resaltado de código y documentos sin implementar.

Es necesario definir el resaltado sintáctico TextMate y semántico (`semanticHighlighting: true`) cubriendo los 7 lenguajes prioritarios del proyecto (**Python**, **Markdown**, **PowerShell**, **JSON**, **YAML**, **TypeScript** y **Diff/Git**) bajo las reglas de dominio:
- Asignación estricta de la tétrada base + cian hielo + neutros carbón: ámbar dorado para funciones y cmdlets; naranja terracota para números, constantes y flags; menta/turquesa para strings y literales; azul cielo para keywords, estructura y claves (JSON/YAML); cian hielo para tipos y clases; neutros carbón para identificadores estándar, puntuación y comentarios con contraste controlado.
- Estilo tipográfico `italic` obligatorio para comentarios, keywords y parámetros.
- Prohibición total de tonos morado/violeta/púrpura y restricción de rojo/coral exclusivamente a errores sintácticos (`invalid` / `invalid.illegal`) y eliminaciones en Diff/Git (`markup.deleted*`).
- Cero literales hexadecimales fuera de `src/palette/` y compilación determinista e idempotente sin deriva.

Adicionalmente, la auditoría de `ADR-003` (`REV-1`) difirió a este ADR la extracción de un auxiliar único de análisis cromático HSL en `tests/`, dado que la verificación de sintaxis y tokens semánticos introduce el tercer consumidor de conversión HSL (*Rule of Three*).

### 2. Alternativas
1. **Mapeadores puros especializados (`buildTokenColors` y `buildSemanticTokenColors`) + auxiliar único de análisis HSL en `tests/`**:
   - *Descripción:* Implementar `buildTokenColors(palette: SemanticPalette): readonly TokenColorRule[]` en `src/theme/token-colors.ts` (estructurado en 5 sub-constructores privados cohesivos por familia de scopes) y `buildSemanticTokenColors(palette: SemanticPalette): SemanticTokenColors` en `src/theme/semantic-token-colors.ts`. Integrar ambos en `buildThemeDocument` respetando el orden explícito de cascada de `tokenColors` y el orden canónico por code point de `semanticTokenColors`. Consolidar la conversión HSL de pruebas en `tests/color-hue.ts` para eliminar duplicación entre suites.
   - *Ventajas:* Separación clara de responsabilidades (SoC) entre gramática TextMate (arreglo ordenado por especificidad/cascada) y mapa semántico (diccionario ordenado por clave), módulos acotados y legibles, paridad verificable entre ambos sistemas, cumplimiento de DRY en pruebas (`REV-1`) y cero dependencias externas nuevas.
   - *Desventajas:* Requiere mantener sincronizada la asignación de roles entre `token-colors.ts` y `semantic-token-colors.ts` mediante pruebas explícitas de consistencia.
2. **Módulo único combinado (`src/theme/syntax-colors.ts`) o derivación automática de `semanticTokenColors` desde `tokenColors`**:
   - *Descripción:* Agrupar todas las reglas TextMate y semánticas en un solo archivo o intentar generar `semanticTokenColors` automáticamente parseando nombres de scopes TextMate.
   - *Ventajas:* Un archivo menos en `src/theme/`.
   - *Desventajas:* Un módulo combinado supera los umbrales de tamaño y mezcla dos modelos de datos distintos (`TokenColorRule[]` dependiente de orden vs. `SemanticTokenColors` indexado por token tipo+modificador). La derivación automática desde scopes TextMate es frágil ante scopes compuestos o específicos de lenguaje (p. ej. `variable.readonly`, `parameter.declaration`, `*.deprecated`).

### 3. Criterios de elección
1. **Legibilidad y contraste verificable (WCAG 2.1 AA):** Todo color de primer plano usado en `tokenColors` y `semanticTokenColors` debe alcanzar `>= 4.5:1` sobre `surfaces.level1Focus` (superficie protagonista del editor). *Efecto:* prohíbe usar neutros de contraste reducido (`neutrals.subtleForeground`) en texto de código.
2. **Consistencia cromática y tipográfica entre TextMate y Semantic Highlighting:** Un mismo concepto (función, tipo, constante, keyword, comentario, parámetro) debe recibir exactamente el mismo color y estilo (`italic` en comentarios, keywords y parámetros) en ambos motores. *Efecto:* evita saltos visuales cuando el Language Server de TypeScript resuelve tokens semánticos sobre TextMate.
3. **Gobernanza estricta de color y SSOT:** Cero literales hexadecimales fuera de `src/palette/`, cero tonos morado/violeta y rojo/coral restringido exclusivamente a errores (`invalid` / `invalid.illegal`) y eliminaciones Diff/Git (`markup.deleted*`). *Efecto:* preserva las invariantes del tema con verificación automática.
4. **Determinismo, seguridad de cascada TextMate y DRY en pruebas:** `tokenColors` conserva el orden determinista de declaración necesario para la precedencia de scopes sin reordenamiento alfabético; `semanticTokenColors` se ordena por code point; las pruebas comparten un único auxiliar HSL (`REV-1`). *Efecto:* evita colisiones de especificidad TextMate y elimina código duplicado en `tests/`.

### 4. Decisión
Se adopta la **Alternativa 1**: implementar `buildTokenColors` en `src/theme/token-colors.ts` y `buildSemanticTokenColors` en `src/theme/semantic-token-colors.ts`, integrarlos en `buildThemeDocument`, y extraer `tests/color-hue.ts` para resolver `REV-1` y validar sintaxis y resaltado semántico.

### 5. Sustento
- **Contra Criterio 1 (WCAG 2.1 AA):** Todos los colores asignados provienen de `neutrals.foreground`, `neutrals.secondaryForeground`, `neutrals.mutedForeground`, `neutrals.commentForeground`, `accents.*` y `status.*`, los cuales ya cumplen `>= 4.5:1` sobre `surfaces.level1Focus`; excluir `neutrals.subtleForeground` garantiza cumplimiento AA en el 100% de las reglas.
- **Contra Criterio 2 (Consistencia):** Separar `token-colors.ts` y `semantic-token-colors.ts` permite declarar contratos explícitos paralelos para funciones (`amberGold`), tipos (`iceCyan`), constantes/números (`terracottaOrange`), strings (`mintTurquoise`), keywords (`skyBlue` + `italic`), comentarios (`commentForeground` + `italic`) y parámetros (`foreground` + `italic`), verificados por prueba de paridad.
- **Contra Criterio 3 (Gobernanza y SSOT):** Ambos módulos importan exclusivamente tipos y `SemanticPalette` desde `src/palette/semantic-palette.ts` y `src/theme/theme-document.ts`, sin literales hexadecimales, y restringen `status.error` / `status.deleted` a los scopes autorizados.
- **Contra Criterio 4 (Determinismo y DRY):** Preservar el orden explícito de `tokenColors` asegura que reglas generales (p. ej. `keyword.operator` con `fontStyle: ""`) y especializaciones por lenguaje se evalúen de forma predecible, mientras `tests/color-hue.ts` unifica la lógica HSL usada por paleta, workbench y sintaxis.

### 6. Consecuencias, riesgos y seguridad
#### 6.1 Consecuencias y riesgos aceptados
- Gramáticas TextMate de extensiones de terceros fuera de los 7 lenguajes prioritarios pueden emitir scopes propietarios no listados explícitamente; esos scopes caerán en las reglas base (`comment`, `keyword`, `entity.name.function`, `entity.name.type`, `string`, `constant.numeric`, `variable`, `punctuation`).
- Mitigación: cobertura explícita de scopes estándar documentados por VS Code y TextMate para los 7 lenguajes prioritarios, más pruebas automatizadas de paridad, WCAG 2.1 AA y formato de reglas.

#### 6.2 Seguridad
- Datos que se tocan y su clasificación: públicos (tokens estáticos de `SemanticPalette`, reglas declarativas `tokenColors` y `semanticTokenColors`).
- Superficie expuesta: Sin superficie nueva: `buildTokenColors` y `buildSemanticTokenColors` son funciones puras ejecutadas únicamente en tiempo de compilación y pruebas, sin I/O, red, ejecución en runtime dentro de VS Code ni dependencias externas nuevas.
- Riesgo: Bajo (sin superficie nueva ni tabla STRIDE adicional requerida).

---
## PARTE B — ESPECIFICACIÓN DE IMPLEMENTACIÓN (compresor de contexto para el agente)

### 7. Alcance y fuera de alcance
- **Incluye:**
  - Creación de `src/theme/token-colors.ts` con `buildTokenColors(palette: SemanticPalette): readonly TokenColorRule[]`.
  - Creación de `src/theme/semantic-token-colors.ts` con `buildSemanticTokenColors(palette: SemanticPalette): SemanticTokenColors`.
  - Integración de ambos mapeadores en `buildThemeDocument` (`src/theme/theme-builder.ts`) y regeneración determinista de `themes/zed-carbon-color-theme.json`.
  - Actualización de `tests/theme-generator.test.ts` para reflejar que `tokenColors` y `semanticTokenColors` dejan de estar vacíos.
  - Resolución de `REV-1` (`docs/reviews/adr-003-r1.md`): extracción del auxiliar único `tests/color-hue.ts` y refactorización de `tests/wcag-contrast.test.ts` y `tests/workbench-colors.test.ts` para eliminar copias duplicadas de conversión HSL.
  - Creación de `tests/syntax-and-semantic.test.ts` para validar sintaxis TextMate, tokens semánticos, los 7 lenguajes prioritarios, paridad de estilos/colores, WCAG 2.1 AA, gobernanza cromática y ausencia de deriva.
- **Reglas de dominio y arquitectura aplicables (obligatorias):**
  - **Cero literales hexadecimales fuera de `src/palette/`:** prohibido escribir literales `#RRGGBB` o `#RRGGBBAA` en `src/theme/`, `tests/` (incluso en comentarios). Toda referencia cromática usa propiedades de `SemanticPalette`.
  - **Funciones puras y fronteras limpias:** prohibido usar I/O de disco, `Date`, `Math.random` o `process.env` en `src/theme/`. Prohibido `any`, aserciones evasivas (`as unknown as ...`) o supresiones (`eslint-disable`, `@ts-ignore`, `@ts-expect-error`).
  - **Asignación cromática obligatoria:**
    - Funciones, métodos, decoradores y cmdlets → `palette.accents.amberGold`.
    - Números, constantes, `variable.readonly`, flags/opciones, escapes y regex → `palette.accents.terracottaOrange`.
    - Strings y literales de texto/código Markdown → `palette.accents.mintTurquoise`.
    - Keywords, operadores palabra, `self`/`this`, claves JSON/YAML y encabezados Markdown/Diff → `palette.accents.skyBlue`.
    - Tipos, clases, interfaces, enums, namespaces y URLs de enlaces → `palette.accents.iceCyan`.
    - Comentarios y citas Markdown → `palette.neutrals.commentForeground`.
    - Variables estándar y parámetros → `palette.neutrals.foreground`.
    - Propiedades, atributos y operadores simbólicos → `palette.neutrals.secondaryForeground`.
    - Puntuación y delimitadores neutros → `palette.neutrals.mutedForeground`.
    - **Prohibición de `neutrals.subtleForeground`:** no se asigna como `foreground` en `tokenColors` ni `semanticTokenColors`, porque su contraste sobre `surfaces.level1Focus` es inferior a `4.5:1` (WCAG AA normal).
  - **Estilo tipográfico obligatorio:** `italic` aplicado en comentarios, keywords (incluidos `storage` y `this`/`self`) y parámetros (`variable.parameter`, `parameter`, `parameter.declaration`, parámetros específicos de Python). En operadores simbólicos (`keyword.operator` y derivados) fijar explícitamente `fontStyle: ""` (`FONT_STYLE_NONE`) para neutralizar herencia si una gramática los anida bajo `keyword`.
  - **Cero morado y rojo/coral restringido:** ningún color emitido tiene tono morado/violeta (`hue` en `[255, 330]` con `saturation > 0`); `status.error` y `status.deleted` (banda roja) solo pueden aparecer en reglas de error sintáctico (`invalid`, `invalid.illegal`) y eliminaciones Diff/Git (`markup.deleted`, `markup.deleted.diff`, `punctuation.definition.deleted.diff`), nunca en `semanticTokenColors` ni en otros tokens sintácticos.
  - **Estándares de código (`AGENTS.md`):** archivos y directorios en `kebab-case`, tipos/interfaces en `PascalCase`, funciones/parámetros/variables en `camelCase`, constantes en `UPPER_SNAKE_CASE`; documentación JSDoc (`/** ... */`) en español sin tildes en todo módulo, tipo y función exportada; elementos internos sin `export`; mensajes de `Error` en español sin tildes; UTF-8 y saltos de línea LF.
- **NO incluye (YAGNI estricto — abstracciones, banderas o extensiones prohibidas):**
  - Variantes sin itálicas, modo claro o configuración dinámica del tema en runtime.
  - Definición o empaquetado de gramáticas TextMate (`.tmLanguage.json`).
  - Motores genéricos de composición/fusión de reglas o diccionarios configurables en JSON externos.
  - Modificaciones a `src/palette/semantic-palette.ts`, `src/theme/workbench-colors.ts`, `src/theme/json-serializer.ts`, `src/cli/build-theme.ts` o `package.json`.
- **Dependencias autorizadas:** ninguna.

### 8. Pasos de implementación
Antes de editar código, verificar `git branch --show-current` y `git status` (trabajar siempre en rama de tarea `feat/adr-004/sintaxis-textmate-y-resaltado-semantico`, nunca en `main`). Cerrar cada paso con un commit separado `docs(adr-004): registrar avance del paso N` actualizando la Sección 10.

1. **Implementar mapeador de sintaxis TextMate (`buildTokenColors`)**:
   - Crear: `src/theme/token-colors.ts`
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/theme/theme-document.ts`
   - Cambios / Contratos mínimos:
     - Declarar constantes nombradas no exportadas para estilos tipográficos:
       - `FONT_STYLE_ITALIC = 'italic'`
       - `FONT_STYLE_BOLD = 'bold'`
       - `FONT_STYLE_UNDERLINE = 'underline'`
       - `FONT_STYLE_STRIKETHROUGH = 'strikethrough'`
       - `FONT_STYLE_NONE = ''`
     - Declarar auxiliar privado `createTokenRule(name: string, scope: string | readonly string[], foreground: HexColor, fontStyle?: string): TokenColorRule` para evitar duplicación de objetos literales y respetar el umbral de líneas por función.
     - Exportar `buildTokenColors(palette: SemanticPalette): readonly TokenColorRule[]` concatenando en orden explícito 5 sub-constructores privados puros:
       1. `buildCoreSyntaxRules(palette)`:
          - `Comments`: `['comment', 'punctuation.definition.comment']` → `palette.neutrals.commentForeground`, `FONT_STYLE_ITALIC`
          - `Keywords and Storage`: `['keyword', 'keyword.control', 'storage', 'storage.type', 'storage.modifier']` → `palette.accents.skyBlue`, `FONT_STYLE_ITALIC`
          - `Symbolic Operators`: `['keyword.operator', 'keyword.operator.assignment', 'keyword.operator.arithmetic', 'keyword.operator.comparison', 'keyword.operator.logical']` → `palette.neutrals.secondaryForeground`, `FONT_STYLE_NONE`
          - `Word Operators`: `['keyword.operator.expression', 'keyword.operator.new', 'keyword.operator.wordlike', 'keyword.operator.logical.python']` → `palette.accents.skyBlue`, `FONT_STYLE_ITALIC`
          - `Functions and Methods`: `['entity.name.function', 'meta.function-call entity.name.function', 'support.function']` → `palette.accents.amberGold`
          - `Types, Classes and Namespaces`: `['entity.name.type', 'entity.name.class', 'entity.name.namespace', 'entity.other.inherited-class', 'support.type', 'support.class']` → `palette.accents.iceCyan`
          - `Strings`: `['string', 'string.quoted', 'string.template']` → `palette.accents.mintTurquoise`
          - `String Escapes and Regular Expressions`: `['constant.character.escape', 'string.regexp']` → `palette.accents.terracottaOrange`
          - `Numbers and Constants`: `['constant.numeric', 'constant.language', 'constant.other.enum', 'variable.other.constant']` → `palette.accents.terracottaOrange`
          - `Parameters`: `'variable.parameter'` → `palette.neutrals.foreground`, `FONT_STYLE_ITALIC`
          - `Variables`: `['variable', 'variable.other.readwrite', 'variable.other.local']` → `palette.neutrals.foreground`
          - `Language Variables`: `['variable.language', 'variable.language.this', 'variable.language.self']` → `palette.accents.skyBlue`, `FONT_STYLE_ITALIC`
          - `Properties and Attributes`: `['variable.other.property', 'variable.other.object.property', 'entity.other.attribute-name', 'meta.object-literal.key']` → `palette.neutrals.secondaryForeground`
          - `Punctuation and Braces`: `['punctuation', 'punctuation.separator', 'punctuation.terminator', 'punctuation.accessor', 'meta.brace']` → `palette.neutrals.mutedForeground`
          - `Template Interpolation Delimiters`: `['punctuation.definition.template-expression.begin', 'punctuation.definition.template-expression.end', 'punctuation.section.embedded']` → `palette.accents.skyBlue`
          - `Invalid Syntax`: `['invalid', 'invalid.illegal']` → `palette.status.error`, `FONT_STYLE_UNDERLINE`
          - `Deprecated Syntax`: `'invalid.deprecated'` → `palette.neutrals.mutedForeground`, `FONT_STYLE_STRIKETHROUGH`
       2. `buildScriptingAndTypedLanguageRules(palette)`:
          - `Python Decorators`: `['entity.name.function.decorator.python', 'punctuation.definition.decorator.python', 'meta.function.decorator.python support.type.python']` → `palette.accents.amberGold`
          - `Python Magic Symbols`: `['support.function.magic.python', 'support.variable.magic.python']` → `palette.accents.amberGold`
          - `Python Parameters`: `['variable.parameter.function.language.python', 'variable.parameter.function-call.python']` → `palette.neutrals.foreground`, `FONT_STYLE_ITALIC`
          - `PowerShell Cmdlets and Functions`: `['support.function.powershell', 'entity.name.function.powershell']` → `palette.accents.amberGold`
          - `PowerShell Flags and Options`: `['variable.parameter.option.powershell', 'constant.other.option.powershell']` → `palette.accents.terracottaOrange`, `FONT_STYLE_ITALIC`
          - `PowerShell Variables`: `'variable.other.readwrite.powershell'` → `palette.neutrals.foreground`
          - `PowerShell Variable Sigils`: `'punctuation.definition.variable.powershell'` → `palette.neutrals.mutedForeground`
          - `PowerShell Constants`: `'variable.other.constant.powershell'` → `palette.accents.terracottaOrange`
          - `TypeScript Decorators`: `['meta.decorator.ts entity.name.function.ts', 'meta.decorator.tsx entity.name.function.tsx']` → `palette.accents.amberGold`
          - `TypeScript Primitives and Builtin Types`: `['support.type.primitive.ts', 'support.type.primitive.tsx', 'support.type.builtin.ts', 'support.type.builtin.tsx', 'entity.name.type.alias.ts', 'entity.name.type.interface.ts', 'entity.name.type.enum.ts']` → `palette.accents.iceCyan`
          - `TSX Tags and Components`: `['entity.name.tag.tsx', 'support.class.component.tsx']` → `palette.accents.iceCyan`
       3. `buildStructuredDataRules(palette)`:
          - `JSON and YAML Keys`: `['support.type.property-name.json', 'support.type.property-name.yaml', 'entity.name.tag.yaml']` → `palette.accents.skyBlue`
          - `JSON and YAML Strings`: `['string.quoted.double.json', 'string.quoted.single.yaml', 'string.quoted.double.yaml', 'string.unquoted.plain.out.yaml']` → `palette.accents.mintTurquoise`
          - `JSON and YAML Constants and Numbers`: `['constant.language.json', 'constant.numeric.json', 'constant.language.boolean.yaml', 'constant.language.null.yaml', 'constant.numeric.yaml']` → `palette.accents.terracottaOrange`
          - `YAML Anchors and Aliases`: `['entity.name.type.anchor.yaml', 'variable.other.alias.yaml']` → `palette.accents.amberGold`
       4. `buildMarkdownRules(palette)`:
          - `Markdown Headings`: `['markup.heading.markdown', 'entity.name.section.markdown', 'punctuation.definition.heading.markdown']` → `palette.accents.skyBlue`, `FONT_STYLE_BOLD`
          - `Markdown Bold`: `'markup.bold.markdown'` → `palette.neutrals.foreground`, `FONT_STYLE_BOLD`
          - `Markdown Italic`: `'markup.italic.markdown'` → `palette.neutrals.foreground`, `FONT_STYLE_ITALIC`
          - `Markdown Code`: `['markup.inline.raw.string.markdown', 'markup.fenced_code.block.markdown', 'fenced_code.block.language.markdown']` → `palette.accents.mintTurquoise`
          - `Markdown Link Titles`: `['string.other.link.title.markdown', 'string.other.link.description.markdown']` → `palette.accents.amberGold`
          - `Markdown Link URLs`: `['markup.underline.link.markdown', 'markup.underline.link.image.markdown']` → `palette.accents.iceCyan`, `FONT_STYLE_UNDERLINE`
          - `Markdown Quotes`: `'markup.quote.markdown'` → `palette.neutrals.commentForeground`, `FONT_STYLE_ITALIC`
          - `Markdown List Bullets`: `'punctuation.definition.list.begin.markdown'` → `palette.accents.terracottaOrange`
       5. `buildDiffAndGitRules(palette)`:
          - `Diff Inserted`: `['markup.inserted', 'markup.inserted.diff', 'punctuation.definition.inserted.diff']` → `palette.status.success`
          - `Diff Deleted`: `['markup.deleted', 'markup.deleted.diff', 'punctuation.definition.deleted.diff']` → `palette.status.deleted`
          - `Diff Changed`: `['markup.changed', 'markup.changed.diff', 'punctuation.definition.changed.diff']` → `palette.status.modified`
          - `Diff Headers`: `['meta.diff.header', 'meta.diff.header.from-file', 'meta.diff.header.to-file']` → `palette.accents.skyBlue`, `FONT_STYLE_BOLD`
          - `Diff Ranges`: `['meta.diff.range', 'punctuation.definition.range.diff']` → `palette.accents.amberGold`
   - Unidades de commit esperadas:
     1) `feat(adr-004): implementar mapeador de reglas textmate` (`src/theme/token-colors.ts`)
   - Cubre: `CA-1`, `CA-2`, `CA-4`, `CA-5`
   - Verificación del paso: `npm run typecheck; npm run lint`

2. **Implementar mapeador de resaltado semántico (`buildSemanticTokenColors`)**:
   - Crear: `src/theme/semantic-token-colors.ts`
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/theme/theme-document.ts`
   - Cambios / Contratos mínimos:
     - Exportar `buildSemanticTokenColors(palette: SemanticPalette): SemanticTokenColors` devolviendo un objeto inmutable con todas las claves estándar de VS Code mapeadas exactamente así:
       - Funciones y métodos (`palette.accents.amberGold`): `function`, `'function.defaultLibrary'`, `method`, `'method.defaultLibrary'`, `macro`.
       - Tipos, clases y namespaces (`palette.accents.iceCyan`): `type`, `'type.defaultLibrary'`, `class`, `'class.defaultLibrary'`, `interface`, `enum`, `struct`, `typeParameter`, `namespace`.
       - Números, constantes e inmutables (`palette.accents.terracottaOrange`): `number`, `enumMember`, `'variable.readonly'`, `'variable.defaultLibrary'`, `'property.readonly'`, `regexp`.
       - Strings (`palette.accents.mintTurquoise`): `string`.
       - Keywords y comentarios (`italic: true`): `keyword` → `{ foreground: palette.accents.skyBlue, italic: true }`, `comment` → `{ foreground: palette.neutrals.commentForeground, italic: true }`.
       - Parámetros (`italic: true`): `parameter` → `{ foreground: palette.neutrals.foreground, italic: true }`, `'parameter.declaration'` → `{ foreground: palette.neutrals.foreground, italic: true }`.
       - Variables, propiedades y operadores: `variable` → `palette.neutrals.foreground`, `property` → `palette.neutrals.secondaryForeground`, `'property.declaration'` → `palette.neutrals.secondaryForeground`, `operator` → `palette.neutrals.secondaryForeground`.
       - Deprecados: `'*.deprecated'` → `{ strikethrough: true }`.
   - Unidades de commit esperadas:
     1) `feat(adr-004): implementar mapeador de tokens semanticos` (`src/theme/semantic-token-colors.ts`)
   - Cubre: `CA-3`, `CA-4`, `CA-5`
   - Verificación del paso: `npm run typecheck; npm run lint`

3. **Integrar en `buildThemeDocument`, regenerar el tema y actualizar aserción base**:
   - Modificar: `src/theme/theme-builder.ts`, `themes/zed-carbon-color-theme.json` (generado vía `npm run build`), `tests/theme-generator.test.ts`
   - Referencia (solo lectura): `src/theme/token-colors.ts`, `src/theme/semantic-token-colors.ts`, `src/cli/build-theme.ts`
   - Cambios / Contratos mínimos:
     - En `src/theme/theme-builder.ts`: importar `buildTokenColors` y `buildSemanticTokenColors`; en `buildThemeDocument(palette)`, asignar `tokenColors: buildTokenColors(palette)` (conservando su orden explícito sin ordenar alfabéticamente) y `semanticTokenColors: sortRecordByCodePoint(buildSemanticTokenColors(palette))`.
     - Ejecutar `npm run build` para regenerar `themes/zed-carbon-color-theme.json`.
     - En `tests/theme-generator.test.ts` (caso `CA-2`), reemplazar las dos aserciones que esperaban arreglos/objetos vacíos (`expect(document.tokenColors).toEqual([])` y `expect(document.semanticTokenColors).toEqual({})`) por aserciones que verifiquen que `document.tokenColors.length > 0`, `Object.keys(document.semanticTokenColors).length > 0` y que las claves de `document.semanticTokenColors` están ordenadas por code point.
     - Nota sobre prueba existente `tests/workbench-colors.test.ts`: revisar si el caso `CA-7` en ese archivo aserta `document.tokenColors` vacío (si lo hace, actualizar en el Paso 4 o coordinar la aserción sin debilitar ninguna cobertura de `ADR-003`).
   - Unidades de commit esperadas:
     1) `feat(adr-004): integrar sintaxis y semantica en el generador` (`src/theme/theme-builder.ts`, `themes/zed-carbon-color-theme.json`, `tests/theme-generator.test.ts`)
   - Cubre: `CA-6`
   - Verificación del paso: `npm run build; npm test; git diff --exit-code -- themes/`

4. **Resolver `REV-1` (auxiliar único HSL en pruebas) y crear suite de sintaxis/semántica**:
   - Crear / modificar: `tests/color-hue.ts` (nuevo), `tests/wcag-contrast.test.ts`, `tests/workbench-colors.test.ts`, `tests/syntax-and-semantic.test.ts` (nuevo)
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/theme/token-colors.ts`, `src/theme/semantic-token-colors.ts`, `src/theme/theme-builder.ts`, `tests/wcag-contrast.ts`
   - Cambios / Contratos mínimos:
     - Crear `tests/color-hue.ts` (auxiliar único para pruebas con vocabulario unificado y constantes nombradas):
       - Exportar interfaz `HslColor` (`readonly hue: number; readonly saturation: number`).
       - Exportar constantes `PURPLE_HUE_MIN = 255`, `PURPLE_HUE_MAX = 330`, `RED_LOW_HUE_MAX = 15`, `RED_HIGH_HUE_MIN = 345`.
       - Usar constantes privadas nombradas `HEX_RADIX = 16`, `MAX_CHANNEL_BYTE = 255`, `HUE_DEGREES_PER_SECTOR = 60`, `FULL_HUE_DEGREES = 360`, `RED_SECTOR_MODULO = 6`, `GREEN_SECTOR_OFFSET = 2`, `BLUE_SECTOR_OFFSET = 4` y los índices de corte `RED_SLICE_START`..`BLUE_SLICE_END`.
       - Exportar `convertHexToHsl(hexColor: HexColor): HslColor`: valida entrada con `isValidHexColor(hexColor)` lanzando `Error` Fail Fast si es inválida; parsea los bytes RGB de `#rrggbb` o `#rrggbbaa` y retorna `{ hue, saturation }`.
       - Exportar predicados `isPurpleHue(hslColor: HslColor): boolean` (`hslColor.saturation > 0 && hslColor.hue >= PURPLE_HUE_MIN && hslColor.hue <= PURPLE_HUE_MAX`) e `isRedCoralHue(hslColor: HslColor): boolean` (`hslColor.saturation > 0 && (hslColor.hue <= RED_LOW_HUE_MAX || hslColor.hue >= RED_HIGH_HUE_MIN)`).
     - Refactorizar `tests/wcag-contrast.test.ts` y `tests/workbench-colors.test.ts` para importar `convertHexToHsl`, `isPurpleHue` e `isRedCoralHue` desde `./color-hue.js`, eliminando sus implementaciones locales duplicadas y constantes repetidas de conversión HSL (`REV-1`). Si `tests/workbench-colors.test.ts` (`CA-7`) contiene una aserción residual de `document.tokenColors` vacío heredada de `ADR-003`, actualizarla para verificar que `document.tokenColors` proviene de `buildTokenColors(BASE_SEMANTIC_PALETTE)` sin debilitar la verificación de `colors` ni de no-deriva.
     - Crear `tests/syntax-and-semantic.test.ts` con casos `CA-1` a `CA-7`:
       - `CA-1`: verifica roles cromáticos de la tétrada + cian hielo + neutros y `italic` en comentarios, keywords y parámetros dentro de `buildTokenColors(BASE_SEMANTIC_PALETTE)`, además de `FONT_STYLE_NONE` (`""`) en operadores simbólicos.
       - `CA-2`: verifica presencia y asignación correcta de scopes específicos para los 7 lenguajes prioritarios (**Python**, **Markdown**, **PowerShell**, **JSON**, **YAML**, **TypeScript** y **Diff/Git**).
       - `CA-3`: verifica `buildSemanticTokenColors(BASE_SEMANTIC_PALETTE)` y su paridad exacta de color e `italic` con TextMate para funciones, tipos/clases, números/constantes, strings, keywords, comentarios, parámetros, variables, propiedades, operadores y `*.deprecated`.
       - `CA-4`: verifica contraste WCAG 2.1 AA (`>= 4.5:1` sobre `surfaces.level1Focus`) de todos los colores `foreground` emitidos en `tokenColors` y `semanticTokenColors`, y verifica que ninguno usa `neutrals.subtleForeground`.
       - `CA-5`: verifica gobernanza cromática y formato válido: todo color en `tokenColors` y `semanticTokenColors` cumple `HEX_COLOR_PATTERN`, cero tonos morados (`isPurpleHue`), y rojo/coral (`isRedCoralHue`) restringido exclusivamente a las reglas `Invalid Syntax` y `Diff Deleted`.
       - `CA-6`: verifica integración en `buildThemeDocument(BASE_SEMANTIC_PALETTE)`, orden de cascada de `tokenColors` preservado (igual al de `buildTokenColors`), orden canónico por code point en `semanticTokenColors`, determinismo e idempotencia, y coincidencia byte a byte de `themes/zed-carbon-color-theme.json`.
       - `CA-7`: verifica el auxiliar único `tests/color-hue.ts` (Fail Fast ante formato hexadecimal inválido y conversión consistente para colores acromáticos y cromáticos) y ausencia de funciones duplicadas `computeHueAndSaturation` / `convertHexToHsl` fuera de `tests/color-hue.ts`.
   - Unidades de commit esperadas:
     1) `refactor(adr-004): extraer auxiliar unico de analisis hsl para pruebas` (`tests/color-hue.ts`, `tests/wcag-contrast.test.ts`, `tests/workbench-colors.test.ts`)
     2) `test(adr-004): agregar pruebas de sintaxis textmate, semantica y wcag` (`tests/syntax-and-semantic.test.ts`)
   - Cubre: `CA-1`, `CA-2`, `CA-3`, `CA-4`, `CA-5`, `CA-6`, `CA-7`
   - Verificación del paso: `pwsh scripts/verify.ps1`

### 9. Criterios de aceptación
- `CA-1`: `buildTokenColors(palette)` asigna los roles estrictos de la tétrada, cian hielo y neutros carbón con `fontStyle: "italic"` en comentarios, keywords y parámetros y sin itálicas en operadores simbólicos. Verificación: `npm test` (casos `CA-1`).
- `CA-2`: `buildTokenColors(palette)` cubre los scopes clave de Python, Markdown, PowerShell, JSON, YAML, TypeScript y Diff/Git respetando la precedencia de cascada TextMate. Verificación: `npm test` (casos `CA-2`).
- `CA-3`: `buildSemanticTokenColors(palette)` mapea los tokens semánticos estándar manteniendo paridad cromática y tipográfica exacta con TextMate (incluyendo `italic` en `keyword`, `comment`, `parameter` y `parameter.declaration`). Verificación: `npm test` (casos `CA-3`).
- `CA-4`: El 100% de los colores de primer plano emitidos en `tokenColors` y `semanticTokenColors` cumplen contraste WCAG 2.1 AA (`>= 4.5:1`) sobre `surfaces.level1Focus` y excluyen `neutrals.subtleForeground`. Verificación: `npm test` (casos `CA-4`).
- `CA-5`: Todos los colores emitidos cumplen `HEX_COLOR_PATTERN`, sin tonos morado/violeta en ninguna regla y con rojo/coral restringido exclusivamente a `Invalid Syntax` y `Diff Deleted`. Verificación: `npm test` (casos `CA-5`).
- `CA-6`: `buildThemeDocument` integra `buildTokenColors` (preservando orden de cascada) y `buildSemanticTokenColors` (ordenado por code point), regenerando `themes/zed-carbon-color-theme.json` sin deriva ni literales hexadecimales fuera de `src/palette/`. Verificación: `npm test` (casos `CA-6`), `CA-SEC-2` en `tests/theme-generator-boundaries.test.ts` y `pwsh scripts/verify.ps1`.
- `CA-7`: `tests/color-hue.ts` centraliza la conversión HSL y detección de bandas cromáticas con validación Fail Fast y constantes nombradas, eliminando la duplicación en `tests/wcag-contrast.test.ts` y `tests/workbench-colors.test.ts` (`REV-1`). Verificación: `npm test` (casos `CA-7`) y `pwsh scripts/verify.ps1`.

### 10. Registro de cambios de la Parte B
<!-- Solo Implementación. Una fila al cerrar cada paso (en commit separado docs(adr-004): registrar avance del paso N), listando los commits atómicos del paso. -->
| Fecha | Paso | Commits | Archivos afectados | Cambio / Implementación | Resultado / Validación |
|---|---|---|---|---|---|
| 2026-12-12 | 1 | `d63f0b3` | `src/theme/token-colors.ts` | Mapeador puro `buildTokenColors` con 5 sub-constructores y estilos de fuentes | `typecheck`, `lint` y `verify.ps1` OK |
| 2026-12-12 | 2 | `523efe6` | `src/theme/semantic-token-colors.ts` | Mapeador puro `buildSemanticTokenColors` con paridad de roles e italicas | `typecheck`, `lint` y `verify.ps1` OK |
| 2026-12-12 | 3 | `4921631` | `src/theme/theme-builder.ts`, `themes/zed-carbon-color-theme.json`, `tests/theme-generator.test.ts`, `tests/workbench-colors.test.ts` | Integracion de `buildTokenColors` y `buildSemanticTokenColors`, regeneracion de tema y ajuste de aserciones base | `build`, `test` y `verify.ps1` OK |
| 2026-12-12 | 4 | `6dbebd3`, `278c369` | `tests/color-hue.ts`, `tests/wcag-contrast.test.ts`, `tests/workbench-colors.test.ts`, `tests/syntax-and-semantic.test.ts` | Extraccion de auxiliar unico HSL (`REV-1`) y suite de sintaxis, semantica, WCAG y gobernanza | `verify.ps1` OK (6 archivos, 35 pruebas) |

### 11. Enmiendas
<!-- Menores: Auditoría. Mayores: Arquitectura. Solo rigen en estado Aprobada; el estado lo cambia el Responsable. La Parte A nunca se enmienda: se reemplaza con un nuevo ADR. -->
| ID | Fecha | Clase | Secciones | Cambio y motivo | Autor (rol / modelo) | Estado |
|---|---|---|---|---|---|---|
