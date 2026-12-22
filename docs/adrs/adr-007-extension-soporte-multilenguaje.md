# ADR-007: Extensión de soporte multilenguaje

- Estado: Accepted (aprobado el 21-12-2026)
- Etapa: E1
- Riesgo: Bajo
- Depende de: ADR-006
- Referencias:
  - Visual Studio Code — Built-in Language Grammars (`html`, `css`, `scss`, `go`, `rust`, `cpp`, `csharp`, `java`, `php`, `shellscript`, `sql`, `ini`): https://github.com/microsoft/vscode/tree/main/extensions
  - Visual Studio Code — Default Dark Themes (`dark_vs.json` y `dark_plus.json`, scopes `token.{info,warn,error,debug}-token`): https://github.com/microsoft/vscode/tree/main/extensions/theme-defaults/themes
  - Visual Studio Code — Semantic Highlighting Guide (Standard Token Types and Modifiers): https://code.visualstudio.com/api/language-extensions/semantic-highlight-guide
  - rust-analyzer — Semantic Syntax Highlighting (`builtinType`, `lifetime`): https://rust-analyzer.github.io/manual.html#semantic-syntax-highlighting
  - TextMate — Language Grammars / Scope Naming Conventions: https://macromates.com/manual/en/language_grammars
  - Kotlin TextMate Grammar (`vscode-kotlin` — scopes `storage.type.annotation.kotlin`, `entity.name.type.class.kotlin`, `support.class.kotlin`): https://github.com/fwcd/vscode-kotlin
  - W3C — Web Content Accessibility Guidelines (WCAG) 2.1 (1.4.3 Contrast Minimum): https://www.w3.org/TR/WCAG21/
- Entregas: única
- Walkthrough: docs/walkthroughs/adr-007.md

---
## PARTE A — DECISIÓN (congelada al aceptar)

### 1. Contexto
Tras aprobar y validar visualmente la identidad definitiva de **Zed Carbon Theme** en `ADR-006` (negro absoluto `#000000` / marco `#0a0a0a` / elevado `#141414`, 4 acentos calibrados `#ffe600`, `#f2c94c`, `#3fa9cc`, `#56d4ff`, rojo/verde unificados `#ff5252` / `#00e676`, `italic` solo en comentarios y énfasis Markdown), la cobertura sintáctica actual (48 reglas TextMate y 33 claves semánticas) está diseñada específicamente para los 7 lenguajes prioritarios (Python, Markdown, PowerShell, JSON, YAML, TypeScript y Diff/Git).

Antes de preparar los metadatos y la publicación final en el VS Code Marketplace (`ADR-008`), el análisis de las gramáticas integradas de VS Code (`microsoft/vscode/extensions/*/syntaxes/*.tmLanguage.json`) revela deficiencias concretas al abrir archivos de lenguajes de uso cotidiano fuera de los 7 prioritarios:

1. **Web (HTML, CSS y SCSS):** `entity.name.tag` solo está mapeado para `.tsx`/`.jsx`, dejando etiquetas HTML sin acento; selectores CSS/SCSS (`.class`, `#id`, `:hover`) caen en `entity.other.attribute-name` (`#e6e6e6`) sin jerarquía; entidades HTML (`&amp;`), valores de propiedad CSS (`flex`, `none`), colores y unidades (`px`, `rem`) carecen de mapeo específico.
2. **Tipos primitivos y constructos de lenguajes compilados (Go, Rust, C/C++, C#, Java y Kotlin):** las gramáticas nativas de VS Code emiten `storage.type.*.go`, `storage.type.{primitive,numeric}.rust`, `storage.type.built-in.primitive.{c,cpp}`, `keyword.type.cs` y `storage.type.primitive.java` / `storage.type.java`, que hoy caen en `Keywords and Storage` (`#3fa9cc`) en lugar de `iceCyan` (`#56d4ff`). Además, faltan reglas para macros y lifetimes de Rust (`'a`, `builtinType`/`lifetime` de `rust-analyzer`), preprocesador y `entity.name.scope-resolution` (`std::`) de C/C++, variables/enum members de C#, y anotaciones `@Override`/`@Serializable` de Java y Kotlin (que hoy se tiñen como `storage.type` en lugar de igualar a los decoradores de Python/TypeScript en `#ffe600`).
3. **Scripting, SQL, INI y Logs:** en PHP faltan primitivos (`storage.type.primitive.php`) y namespaces (`support.other.namespace.php`); en Shell/Bash las banderas (`constant.other.option`) caen en oro (`#f2c94c`) en lugar de neutralizarse como en PowerShell (`#e6e6e6`) y falta cobertura explícita de comandos; en SQL `storage.type.sql` (`VARCHAR`, `INT`) y `constant.other.{table,database}-name.sql` se confunden con keywords o literales; en INI las secciones `[section]` quedan sin color y las claves (`keyword.other.definition.ini`) caen en keyword en lugar de igualar a JSON/YAML (`#56d4ff`); en archivos `.log` y el panel Output de VS Code faltan `token.{error,warn,info,debug}-token` y `log.{error,warning,info,verbose,debug,date,constant}` (donde `token.debug-token` puede heredar morado por defecto si no se declara).
4. **Límite nativo de `plaintext` y gramática de Kotlin:** VS Code no asigna gramática TextMate a `plaintext` (`*.txt`) ni incluye una gramática integrada para Kotlin (que depende de una extensión de lenguaje en VS Code). Inyectar gramáticas propias rompería el principio de extensión 100% declarativa de color (`contributes.themes` únicamente).

### 2. Alternativas
1. **Extensión modular declarativa de reglas TextMate por familia de lenguaje y tokens semánticos oficiales (respetando la paleta fija y el límite nativo de `plaintext`):**
   - *Descripción:* Mantener intactos `SemanticPalette` y `WorkbenchColors` de `ADR-006`, extraer la fábrica `createTokenRule` a `src/theme/theme-document.ts`, agregar un módulo puro cohesivo `src/theme/extended-language-token-colors.ts` con 39 reglas TextMate específicas (HTML, CSS/SCSS, Go, Rust, C/C++, C#, Java/Kotlin, PHP, Shell/Bash, SQL, INI y Log) encadenadas tras las 48 reglas base, añadir 4 tokens semánticos respaldados por referencia oficial (`builtinType`, `lifetime`, `label`, `event`), incorporar muestras sintéticas en `demo/` para verificación empírica en VS Code (`Developer: Inspect Editor Tokens and Scopes`) y documentar el límite nativo de `plaintext` sin inyectar gramáticas.
   - *Ventajas:* Corrige de raíz las desalineaciones cromáticas en 12 familias de lenguajes manteniendo los 4 acentos calibrados, cero morado, rojo restringido a errores/diagnósticos (`Log Errors`), 100% WCAG 2.1 AA, cero dependencias nuevas y tema 100% declarativo (`contributes.themes` únicamente); evita convertir `src/theme/token-colors.ts` en un archivo monolítico.
   - *Desventajas:* Incrementa el tamaño del JSON compilado (de 48 a 87 reglas TextMate y de 33 a 37 tokens semánticos) y requiere mantener 16 muestras adicionales en `demo/` (excluidas del `.vsix`).
2. **Confiar únicamente en las 48 reglas genéricas actuales de `ADR-006` sin reglas específicas por lenguaje:**
   - *Descripción:* No añadir reglas TextMate ni tokens semánticos adicionales y depender de los selectores genéricos (`keyword`, `storage.type`, `entity.name.type`, `entity.other.attribute-name`) para el resto de lenguajes.
   - *Ventajas:* Mínimo número de reglas en el tema compilado y cero cambios de código.
   - *Desventajas:* Deja sin estilizar etiquetas HTML, selectores CSS/SCSS, secciones INI y niveles de Log (con riesgo de morado en `token.debug-token`); pinta primitivos de Go/Rust/C/C++/C#/Java/PHP/SQL como keywords y anotaciones Java/Kotlin fuera del rol de decoradores, degradando la calidad percibida al publicar en el Marketplace.
3. **Extensión multilenguaje con inyección de gramáticas TextMate propias (`contributes.grammars`) para `plaintext`, Kotlin y `log`:**
   - *Descripción:* Además de las reglas de color, empaquetar gramáticas `.tmLanguage.json` propias e inyectar una sobre `text.plain` para colorear texto plano.
   - *Ventajas:* Permitiría colorear archivos `.txt` y `.kt` sin extensiones de lenguaje instaladas.
   - *Desventajas:* Violenta la restricción dura de extensión declarativa exclusivamente de tema (`contributes.themes`), introduce expresiones regulares frágiles sobre prosa arbitraria en `plaintext`, aumenta el tamaño y superficie de mantenimiento del `.vsix` y puede colisionar con extensiones oficiales de lenguaje instaladas por el usuario.

### 3. Criterios de elección
1. **Paridad semántica de los 4 acentos en todos los lenguajes:** cada constructo (tipos/primitivos/claves en `#56d4ff`, funciones/macros/anotaciones/secciones en `#ffe600`, keywords/directivas/lifetimes/puntuación estructural en `#3fa9cc`, datos/literales/valores en `#f2c94c`, variables/sigilos/banderas en `#e6e6e6`) debe comportarse de forma uniforme entre los 7 lenguajes prioritarios y los nuevos lenguajes.
2. **Preservación estricta de invariantes de calidad y accesibilidad (`ADR-006`):** 100% WCAG 2.1 AA (`>= 4.5:1` sobre `#000000`), cero morado (bloqueando explícitamente `token.debug-token`), rojo restringido únicamente a errores/diagnósticos/eliminaciones, `italic` exclusivo en `Comments` / `comment` y `Markdown Italic`, y cero regresiones en las 48 reglas existentes.
3. **Extensión 100% declarativa y mantenibilidad modular (KISS/SoC):** cero `contributes.grammars`, cero dependencias nuevas y separación limpia de las nuevas reglas declarativas en un módulo puro sin inflar `src/theme/token-colors.ts` por encima de un tamaño manejable ni romper el grafo de capas.
4. **Verificabilidad empírica y determinismo:** cada scope y token semántico está respaldado por documentación o gramática oficial de VS Code / servidor de lenguaje, probado contra contrato exacto en Vitest e inspeccionable visualmente en `demo/` mediante `Developer: Inspect Editor Tokens and Scopes`.

### 4. Decisión
Se adopta la **Alternativa 1**: extender el soporte multilenguaje mediante un módulo declarativo puro `src/theme/extended-language-token-colors.ts` (39 reglas TextMate para HTML, CSS/SCSS, Go, Rust, C/C++, C#, Java/Kotlin, PHP, Shell/Bash, SQL, INI y Log) más 4 tokens semánticos oficiales (`builtinType`, `lifetime`, `label`, `event`), manteniendo intacta la paleta de `ADR-006`, documentando el límite nativo de `plaintext` sin inyectar gramáticas y añadiendo muestras sintéticas de verificación en `demo/`.

### 5. Sustento
- **Criterio 1 (Paridad semántica):** las 39 reglas nuevas corrigen exactamente las divergencias entre las gramáticas integradas de VS Code y los 4 acentos del tema (p. ej., primitivos `storage.type.*.go`, `storage.type.{primitive,numeric}.rust`, `storage.type.built-in.primitive.{c,cpp}`, `keyword.type.cs`, `storage.type.primitive.java`, `storage.type.primitive.php` y `storage.type.sql` pasan a `#56d4ff`; anotaciones `@Override`/`@Serializable` igualan a decoradores Python/TS en `#ffe600`; claves INI y propiedades CSS igualan a claves JSON/YAML en `#56d4ff`; variables y flags de Shell/PHP igualan a PowerShell en `#e6e6e6`).
- **Criterio 2 (Invariantes de calidad y WCAG):** todas las reglas nuevas consumen exclusivamente tokens ya verificados de `SemanticPalette` (`>= 5.32:1` sobre `#000000`, sin `subtleForeground`), ninguna agrega `italic`, `Log Errors` (`log.error`, `token.error-token`) constituye un uso estrictamente diagnóstico/error de `status.error` (`#ff5252`), y `Log Debug and Verbose` (`token.debug-token`) asigna `neutrals.mutedForeground` (`#9a9a9a`) para neutralizar el morado por defecto de VS Code.
- **Criterio 3 (Declaratividad y KISS/SoC):** `package.json` conserva exclusivamente `contributes.themes` sin inyección de gramáticas sobre `plaintext`; extraer `createTokenRule` a `src/theme/theme-document.ts` permite encapsular las 39 reglas en `src/theme/extended-language-token-colors.ts` sin dependencias circulares y manteniendo intacta la firma pública `buildTokenColors(palette)`.
- **Criterio 4 (Verificabilidad):** todas las nuevas reglas se validan en contrato exacto de cascada, WCAG 2.1 AA, ausencia de morado y determinismo byte a byte en Vitest, mientras 16 muestras sintéticas en `demo/` permiten al Responsable inspeccionar scopes en vivo en VS Code (`F5` + `Developer: Inspect Editor Tokens and Scopes`) quedando excluidas del `.vsix`.

### 6. Consecuencias, riesgos y seguridad
#### 6.1 Consecuencias y riesgos aceptados
- El tema compilado `themes/zed-carbon-color-theme.json` crece de 48 a 87 reglas `tokenColors` y de 33 a 37 claves `semanticTokenColors`; el impacto en carga de VS Code y tiempo de compilación es despreciable (milisegundos).
- *Límite nativo de `plaintext` aceptado:* los archivos `.txt` sin gramática seguirán renderizándose en blanco neutro `#e6e6e6` sobre `#000000` (`16.84:1`), sin coloreado heurístico.
- *Dependencia de extensión de lenguaje para Kotlin y `log.*` extendido:* VS Code incluye gramáticas integradas para HTML, CSS, SCSS, Go, Rust, C/C++, C#, Java, PHP, Shell/Bash, SQL, INI y modo nativo `log`/Output (`token.*-token`), pero los archivos `.kt` requieren una extensión de gramática Kotlin (p. ej. `fwcd.kotlin`) y los scopes `log.date`/`log.constant` requieren una extensión de gramática Log (p. ej. *Log File Highlighter*). En ambos casos el tema es pasivo y no falla si esas extensiones no están instaladas.

#### 6.2 Seguridad
- Datos que se tocan y su clasificación: públicos (reglas declarativas de color en `src/theme/`, artefacto JSON compilado en `themes/`, pruebas en `tests/` y muestras sintéticas en `demo/` sin datos reales ni personales).
- Superficie expuesta: Sin superficie nueva; no introduce dependencias externas, código en runtime, gramáticas ejecutables ni cambios en `package.json` o `.vscodeignore`.
- Amenazas relevantes (STRIDE) y mitigación → criterio que la verifica:

| Amenaza | Categoría | Mitigación | Verificación (SAST / Prueba / DAST) | Criterio |
|---|---|---|---|---|
| Dispersión de literales hexadecimales fuera de `src/palette/` o deriva manual en `themes/` | Tampering (T) | Prohibir hexadecimales en `src/theme/` (incluido el nuevo módulo) y regenerar `themes/zed-carbon-color-theme.json` de forma determinista | Prueba estática + `npm run build` + `git status --porcelain -- themes/` vacío | `CA-SEC-1` |
| Filtración de las 16 nuevas muestras de `demo/` en el paquete `.vsix` publicado | Information Disclosure (I) | Mantener `.vscodeignore` *deny-by-default* y validar con `vsce ls` y paquete `.vsix` real que ningún archivo de `demo/` se incluya | Prueba de empaquetado `.vsix` (`tests/vsix-packaging.test.ts`) + `gitleaks` | `CA-SEC-1` |

---
## PARTE B — ESPECIFICACIÓN DE IMPLEMENTACIÓN (compresor de contexto para el agente)

### 7. Alcance y fuera de alcance
- **Incluye:**
  - Extracción de la función pura `createTokenRule` a `src/theme/theme-document.ts` (reutilizada por `src/theme/token-colors.ts` y el nuevo módulo).
  - Creación del módulo puro `src/theme/extended-language-token-colors.ts` exportando `buildExtendedLanguageTokenColors(palette: SemanticPalette): readonly TokenColorRule[]` con exactamente **39 reglas TextMate** para HTML, CSS/SCSS, Go, Rust, C/C++, C#, Java/Kotlin, PHP, Shell/Bash, SQL, INI y Log.
  - Integración de `buildExtendedLanguageTokenColors(palette)` al final de `buildTokenColors(palette)` en `src/theme/token-colors.ts`, pasando de 48 a **87 reglas** en orden estricto de cascada sin alterar ninguna de las 48 reglas previas.
  - Extensión de `buildSemanticTokenColors(palette)` en `src/theme/semantic-token-colors.ts` con exactamente **4 claves nuevas** respaldadas por referencia oficial (`builtinType`, `lifetime`, `label`, `event`), pasando de 33 a **37 claves**.
  - Actualización de `tests/token-colors.test.ts`, `tests/syntax-and-semantic.test.ts` y `tests/vsix-packaging.test.ts` (citando `adr-007:CA-n` y `adr-007:CA-SEC-1`).
  - Regeneración determinista de `themes/zed-carbon-color-theme.json` vía `npm run build`.
  - Incorporación de 16 archivos de muestra sintéticos en `demo/` (HTML, CSS, SCSS, Go, Rust, C, C++, C#, Java, Kotlin, PHP, Shell/Bash, SQL, INI, Log y Plaintext) y actualización de `demo/CHECKLIST-VISUAL.md` (incluyendo guía de inspección con `Developer: Inspect Editor Tokens and Scopes`, documentación explícita del límite nativo de `plaintext`, requisito de gramática externa solo para Kotlin y confirmación de soporte nativo `extensions/log` para `log.date`/`log.constant`).
  - *(Enmienda `E-1`)* Excepción puntual `!demo/log-sample.log` en `.gitignore` (aplicada por Arquitectura) para versionar `demo/log-sample.log` sin recurrir a `git add -f` y conservando el bloqueo global `*.log` para el resto del repositorio.
  - *(Enmienda `E-2`)* Sustitución de selectores TextMate inactivos en las reglas 50 (`HTML Doctype`), 65 (`C# Primitive Types`) y 72 (`PHP Primitive Types and Namespaces`) por los selectores verificados empíricamente en `microsoft/vscode@main`, más aclaración de que `log.date` y `log.constant` son nativos vía `extensions/log` (fe de erratas de `§6.1`, que permanece congelada en Parte A).
- **NO incluye (YAGNI estricto):**
  - Modificaciones a `src/palette/semantic-palette.ts`, `src/theme/workbench-colors.ts`, `src/theme/theme-builder.ts`, `src/theme/json-serializer.ts` o `src/cli/build-theme.ts`.
  - Modificaciones a `package.json`, `.vscodeignore`, `README.md`, `CHANGELOG.md`, `LICENSE` o `.vscode/launch.json` (los metadatos y documentación de publicación pertenecen a `ADR-008`).
  - Inyección de gramáticas TextMate propias (`contributes.grammars`), gramáticas embebidas para `plaintext`/Kotlin/Log o lógica runtime en VS Code.
  - Nuevas dependencias `devDependencies` o `dependencies`.
  - Reglas `editorBracketHighlight.*` ni variantes adicionales del tema.
- **Dependencias autorizadas:** ninguna (cero dependencias nuevas).
- **Reglas transversales aplicables (de cumplimiento obligatorio):**
  - Paleta fija de `ADR-006`: superficies carbón neutro `#000000` (`level1Focus`), `#0a0a0a` (`level0Frame`), `#141414` (`level2Elevated`); 4 acentos calibrados `vividYellow` (`#ffe600`), `warmGold` (`#f2c94c`), `structureCyan` (`#3fa9cc`), `iceCyan` (`#56d4ff`); estados `error`/`deleted` (`#ff5252`), `warning` (`#f2c94c`), `info` (`#56d4ff`), `success` (`#00e676`), `modified` (`#3fa9cc`).
  - Cero literales hexadecimales `#rrggbb` / `#rrggbbaa` fuera de `src/palette/`.
  - Prohibido editar manualmente `themes/zed-carbon-color-theme.json` (solo mediante `npm run build`).
  - Cero tonos morado/violeta/púrpura en el tema generado (rango HSL `255..330°` con saturación `> 0`); rojo/coral restringido exclusivamente a `Invalid Syntax`, `Diff Deleted` y `Log Errors` en `tokenColors` (y prohibido en `semanticTokenColors`).
  - `italic` declarado exclusivamente en `'Comments'` y `'Markdown Italic'` en `tokenColors` y en `'comment'` en `semanticTokenColors`; omitir `fontStyle` en todas las demás reglas de código nuevas (única excepción con estilo en el lote nuevo: `'INI Section Headers'` con `'bold'`, en paridad con `'Markdown Headings'` y `'Diff Headers'`).
  - 100% de colores `foreground` en `tokenColors` y `semanticTokenColors` cumplen WCAG 2.1 AA (`>= 4.5:1`) sobre `surfaces.level1Focus` (`#000000`) y excluyen `neutrals.subtleForeground`.
  - Cero `any`, `as unknown as ...`, `eslint-disable`, `@ts-ignore`, `@ts-expect-error`, ni efectos secundarios (`fs`, `Date`, `Math.random`, `process.env`) ni imports de Node.js en `src/theme/`.
  - Identificadores en inglés; JSDoc, comentarios, mensajes de `Error`, `demo/CHECKLIST-VISUAL.md` y comentarios en muestras de `demo/` en español sin tildes; archivos UTF-8 con saltos de línea LF; cero datos reales o personales en `demo/` o `tests/`.

### 8. Pasos de implementación

1. **Paso 1 — Extraer `createTokenRule`, crear `src/theme/extended-language-token-colors.ts`, integrar las 39 reglas TextMate, actualizar pruebas y regenerar el tema:**
   - Crear: `src/theme/extended-language-token-colors.ts`
   - Modificar: `src/theme/theme-document.ts`, `src/theme/token-colors.ts`, `tests/token-colors.test.ts`, `tests/syntax-and-semantic.test.ts`, `themes/zed-carbon-color-theme.json` (regenerado vía `npm run build`)
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `tests/wcag-contrast.ts`, `tests/color-hue.ts`, `tests/theme-generator.test.ts`, `tests/theme-generator-boundaries.test.ts`
   - Cambios / Contratos mínimos:
     - **En `src/theme/theme-document.ts`:** exportar la función pura `createTokenRule(name: string, scope: string | readonly string[], foreground: HexColor, fontStyle?: string): TokenColorRule` (idéntica a la función interna actual de `src/theme/token-colors.ts`, devolviendo `Object.freeze(...)` y omitiendo `fontStyle` cuando es `undefined`), y eliminar su definición local en `src/theme/token-colors.ts` importándola desde `./theme-document.js`.
     - **En `src/theme/extended-language-token-colors.ts`:** implementar y exportar `buildExtendedLanguageTokenColors(palette: SemanticPalette): readonly TokenColorRule[]`, organizada en 3 funciones internas puras (`buildWebLanguageRules`, `buildSystemsAndJvmLanguageRules`, `buildScriptingDataAndLogRules`), declarando `const FONT_STYLE_BOLD = 'bold'` y emitiendo exactamente las **39 reglas** siguientes en este orden estricto de cascada (sin `fontStyle` salvo donde se indica `bold`, y sin literales hexadecimales):
       - *`buildWebLanguageRules` (9 reglas — #49 a #57):*
         49. `HTML Tags` (`['entity.name.tag', 'entity.name.tag.html']`) → `accents.iceCyan`.
         50. `HTML Doctype` (`['meta.tag.metadata.doctype.html entity.name.tag.html']`) → `accents.structureCyan` *(Enmienda `E-2`: sustituye `meta.tag.sgml.doctype.html` y `entity.name.tag.doctype.html`, inactivos en `extensions/html` de VS Code)*.
         51. `HTML Character Entities` (`['constant.character.entity', 'constant.character.entity.html', 'punctuation.definition.entity.html']`) → `accents.warmGold`.
         52. `CSS and SCSS Selectors` (`['entity.other.attribute-name.class.css', 'entity.other.attribute-name.id.css', 'entity.other.attribute-name.class.scss', 'entity.other.attribute-name.id.scss']`) → `accents.vividYellow`.
         53. `CSS and SCSS Pseudo Selectors` (`['entity.other.attribute-name.pseudo-class.css', 'entity.other.attribute-name.pseudo-element.css', 'entity.other.attribute-name.pseudo-class.scss', 'entity.other.attribute-name.pseudo-element.scss']`) → `accents.structureCyan`.
         54. `CSS and SCSS Properties` (`['support.type.property-name.css', 'support.type.property-name.scss', 'support.type.vendored.property-name.css']`) → `accents.iceCyan`.
         55. `CSS and SCSS Values and Colors` (`['support.constant.property-value.css', 'support.constant.property-value.scss', 'support.constant.font-name.css', 'constant.other.color', 'constant.other.color.rgb-value.hex.css', 'support.constant.color.w3c-standard-color-name.css']`) → `accents.warmGold`.
         56. `CSS and SCSS At-Rules and Units` (`['keyword.control.at-rule.css', 'keyword.control.at-rule.scss', 'punctuation.definition.keyword.css', 'punctuation.definition.keyword.scss', 'keyword.other.unit', 'keyword.other.important.css']`) → `accents.structureCyan`.
         57. `CSS and SCSS Variables` (`['variable.css', 'variable.argument.css', 'variable.scss', 'variable.other.scss']`) → `neutrals.foreground`.
       - *`buildSystemsAndJvmLanguageRules` (14 reglas — #58 a #71):*
         58. `Go Primitive Types and Packages` (`['storage.type.boolean.go', 'storage.type.byte.go', 'storage.type.error.go', 'storage.type.numeric.go', 'storage.type.rune.go', 'storage.type.string.go', 'storage.type.uintptr.go', 'entity.name.package.go']`) → `accents.iceCyan`.
         59. `Rust Primitive Types` (`['storage.type.primitive.rust', 'storage.type.numeric.rust']`) → `accents.iceCyan`.
         60. `Rust Macros and Attributes` (`['entity.name.function.macro.rust', 'entity.name.function.macro.rules.rust', 'support.macro.rust', 'entity.name.function.attribute.rust', 'meta.attribute.rust entity.name.function.rust']`) → `accents.vividYellow`.
         61. `Rust Lifetimes and Attribute Punctuation` (`['entity.name.type.lifetime.rust', 'punctuation.definition.lifetime.rust', 'storage.modifier.lifetime.rust', 'punctuation.definition.attribute.rust']`) → `accents.structureCyan`.
         62. `C and C++ Primitive Types and Namespaces` (`['storage.type.built-in.primitive.c', 'storage.type.built-in.primitive.cpp', 'storage.type.built-in.c', 'storage.type.built-in.cpp', 'entity.name.scope-resolution', 'entity.name.scope-resolution.cpp']`) → `accents.iceCyan`.
         63. `C and C++ Preprocessor Directives` (`['keyword.control.directive', 'punctuation.definition.directive']`) → `accents.structureCyan`.
         64. `C and C++ Preprocessor Macros` (`['entity.name.function.preprocessor', 'entity.name.function.preprocessor.c', 'entity.name.function.preprocessor.cpp']`) → `accents.vividYellow`.
         65. `C# Primitive Types` (`['source.cs keyword.type']`) → `accents.iceCyan` *(Enmienda `E-2`: sustituye `keyword.type.cs` porque `extensions/csharp` emite `keyword.type.$1.cs` bajo `source.cs`; el calificador `source.cs` evita colisionar con `keyword.type.go` en Go)*.
         66. `C# Preprocessor Directives` (`['keyword.preprocessor', 'punctuation.separator.hash.cs']`) → `accents.structureCyan`.
         67. `C# Variables and Properties` (`['entity.name.variable.local.cs', 'entity.name.variable.field.cs', 'entity.name.variable.property.cs', 'entity.name.variable.parameter.cs']`) → `neutrals.foreground`.
         68. `C# Enum Members` (`['entity.name.variable.enum-member.cs']`) → `accents.warmGold`.
         69. `Java and Kotlin Types` (`['storage.type.primitive.java', 'storage.type.object.array.java', 'storage.type.generic.java', 'storage.type.java', 'entity.name.type.class.java', 'entity.name.type.class.kotlin', 'support.class.kotlin']`) → `accents.iceCyan`.
         70. `Java and Kotlin Annotations` (`['storage.type.annotation.java', 'storage.type.annotation.kotlin']`) → `accents.vividYellow`.
         71. `Java Annotation Punctuation` (`['punctuation.definition.annotation.java']`) → `accents.structureCyan`.
       - *`buildScriptingDataAndLogRules` (16 reglas — #72 a #87):*
         72. `PHP Primitive Types and Namespaces` (`['keyword.other.type.php', 'support.other.namespace.php', 'entity.name.type.class.php', 'entity.name.type.namespace.php']`) → `accents.iceCyan` *(Enmienda `E-2`: sustituye `storage.type.primitive.php`, ausente en `extensions/php` de VS Code)*.
         73. `PHP Embedded Tags` (`['punctuation.section.embedded.begin.php', 'punctuation.section.embedded.end.php']`) → `accents.structureCyan`.
         74. `PHP Variables and Sigils` (`['variable.other.php', 'variable.other.php punctuation.definition.variable.php']`) → `neutrals.foreground`.
         75. `Shell Commands and Builtins` (`['support.function.builtin.shell', 'entity.name.command.shell', 'entity.name.function.shell']`) → `accents.vividYellow`.
         76. `Shell Variables, Flags and Sigils` (`['variable.other.normal.shell', 'variable.other.positional.shell', 'variable.other.special.shell', 'variable.other.bracket.shell', 'punctuation.definition.variable.shell', 'constant.other.option', 'constant.other.option.shell']`) → `neutrals.foreground`.
         77. `SQL Data Types and Objects` (`['storage.type.sql', 'constant.other.table-name.sql', 'constant.other.database-name.sql']`) → `accents.iceCyan`.
         78. `SQL Functions` (`['support.function.aggregate.sql', 'support.function.sql']`) → `accents.vividYellow`.
         79. `INI Section Headers` (`['entity.name.section.group-title.ini']`) → `accents.vividYellow`, `bold`.
         80. `INI Keys` (`['keyword.other.definition.ini']`) → `accents.iceCyan`.
         81. `INI Structural Punctuation` (`['punctuation.definition.entity.ini', 'punctuation.separator.key-value.ini']`) → `accents.structureCyan`.
         82. `Log Errors` (`['log.error', 'token.error-token']`) → `status.error`.
         83. `Log Warnings` (`['log.warning', 'token.warn-token']`) → `status.warning`.
         84. `Log Info` (`['log.info', 'token.info-token']`) → `status.info`.
         85. `Log Debug and Verbose` (`['log.verbose', 'log.debug', 'token.debug-token']`) → `neutrals.mutedForeground`.
         86. `Log Timestamps` (`['log.date']`) → `neutrals.silverForeground`.
         87. `Log Constants` (`['log.constant']`) → `accents.warmGold`.
     - **En `src/theme/token-colors.ts`:** añadir `...buildExtendedLanguageTokenColors(palette)` al final del arreglo congelado devuelto por `buildTokenColors(palette)` sin modificar el contenido ni el orden de las 48 reglas previas.
     - **En `tests/token-colors.test.ts`:** ampliar el contrato exacto de cascada de 48 a 87 reglas (citando `adr-007:CA-1`).
     - **En `tests/syntax-and-semantic.test.ts`:**
       - Actualizar `EXPECTED_TOKEN_RULES_COUNT = 87`, agregar `'INI Section Headers'` a `styledCodeRuleNames` (manteniendo `italicRules` estrictamente igual a `['Comments', 'Markdown Italic']`) y agregar `'Log Errors'` a `ALLOWED_RED_RULE_NAMES` (`['Invalid Syntax', 'Diff Deleted', 'Log Errors']`).
       - Añadir pruebas con cita calificada `adr-007:CA-2` y `adr-007:CA-3` que verifiquen: cobertura y roles cromáticos de HTML, CSS/SCSS, Go, Rust, C/C++, C#, Java/Kotlin, PHP, Shell/Bash, SQL, INI y Log; precedencia de cascada (`Java and Kotlin Annotations` después de `Java and Kotlin Types`, `INI Keys` después de `Keywords and Storage`, `CSS and SCSS Selectors` después de `Properties and Attributes`, `PHP Variables and Sigils` sin sobreescribir `variable.language.this`); *(Enmienda `E-2`)* presencia exacta de `'meta.tag.metadata.doctype.html entity.name.tag.html'` en `HTML Doctype`, `'source.cs keyword.type'` (y ausencia de `'keyword.type'` sin calificar) en `C# Primitive Types`, y `'keyword.other.type.php'` en `PHP Primitive Types and Namespaces`; ausencia de `meta.function-call` y `meta.attribute.rust` sueltos; `token.debug-token` neutralizado en `neutrals.mutedForeground` (cero morado); y 100% WCAG 2.1 AA sobre `#000000`.
     - Ejecutar `npm run build` para regenerar `themes/zed-carbon-color-theme.json` en la misma unidad que conecta las 39 reglas (manteniendo cero deriva y verde continuo).
   - Unidades de commit esperadas:
     1. `feat(adr-007): extraer fabrica de reglas y modulo multilenguaje` (`src/theme/theme-document.ts`, `src/theme/token-colors.ts` solo importando `createTokenRule`, `src/theme/extended-language-token-colors.ts` — compila y pasa `verify.ps1` en verde sin alterar aún la salida del tema).
     2. `feat(adr-007): integrar reglas multilenguaje, pruebas y tema compilado` (`src/theme/token-colors.ts`, `tests/token-colors.test.ts`, `tests/syntax-and-semantic.test.ts`, `themes/zed-carbon-color-theme.json` regenerado vía `npm run build` — cierra el paso en verde con cero deriva).
     - *(Enmienda `E-2`)* Tras aprobarse `E-2`, Implementación corrige las reglas 50, 65 y 72, actualiza las pruebas y regenera el tema en un commit atómico `fix(adr-007): corregir selectores textmate de html, csharp y php` (`src/theme/extended-language-token-colors.ts`, `tests/token-colors.test.ts`, `tests/syntax-and-semantic.test.ts`, `themes/zed-carbon-color-theme.json` regenerado vía `npm run build`).
   - Cubre: `CA-1`, `CA-2`, `CA-3`
   - Verificación del paso: `pwsh scripts/verify.ps1`

2. **Paso 2 — Extender `semanticTokenColors` con tokens oficiales multilenguaje, actualizar pruebas y regenerar el tema:**
   - Modificar: `src/theme/semantic-token-colors.ts`, `tests/syntax-and-semantic.test.ts`, `themes/zed-carbon-color-theme.json` (regenerado vía `npm run build`)
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/theme/theme-document.ts`, `src/theme/theme-builder.ts`
   - Cambios / Contratos mínimos:
     - **En `src/theme/semantic-token-colors.ts`:** conservar intactas las 33 claves existentes y agregar exactamente 4 claves respaldadas por referencia oficial (37 claves en total):
       - `builtinType: accents.iceCyan` (con comentario conciso citando `rust-analyzer Semantic Syntax Highlighting` — paridad con `Rust Primitive Types`).
       - `lifetime: accents.structureCyan` (con comentario conciso citando `rust-analyzer Semantic Syntax Highlighting` — paridad con `Rust Lifetimes and Attribute Punctuation`).
       - `label: accents.structureCyan` (token estándar de VS Code Semantic Highlighting Guide para etiquetas de salto/bucle en Go, Rust, Java, C# y C/C++).
       - `event: neutrals.foreground` (token estándar de VS Code Semantic Highlighting Guide para eventos en C# y TypeScript).
     - Mantener `comment` como único token semántico con `italic: true`, cero morado y cero rojo/coral en `semanticTokenColors`.
     - **En `tests/syntax-and-semantic.test.ts`:** actualizar `EXPECTED_SEMANTIC_KEYS_COUNT = 37`, eliminar la aserción negativa sobre `'builtinType'` heredada de `ADR-006` y agregar aserciones con cita `adr-007:CA-4` validando `builtinType`, `lifetime`, `label`, `event`, paridad cromática con TextMate, orden canónico por code point en `buildThemeDocument`, WCAG 2.1 AA y cero morado/rojo.
     - Ejecutar `npm run build` para regenerar `themes/zed-carbon-color-theme.json` de forma determinista sin deriva.
   - Unidades de commit esperadas:
     1. `feat(adr-007): agregar tokens semanticos oficiales y regenerar tema` (`src/theme/semantic-token-colors.ts`, `tests/syntax-and-semantic.test.ts`, `themes/zed-carbon-color-theme.json` regenerado vía `npm run build`).
   - Cubre: `CA-4`, `CA-6`
   - Verificación del paso: `pwsh scripts/verify.ps1`

3. **Paso 3 — Crear muestras visuales multilenguaje en `demo/`, actualizar `demo/CHECKLIST-VISUAL.md` y validar empaquetado `.vsix`:**
   - Crear:
     - `demo/html-sample.html`
     - `demo/css-sample.css`
     - `demo/scss-sample.scss`
     - `demo/go-sample.go`
     - `demo/rust-sample.rs`
     - `demo/c-sample.c`
     - `demo/cpp-sample.cpp`
     - `demo/csharp-sample.cs`
     - `demo/java-sample.java`
     - `demo/kotlin-sample.kt`
     - `demo/php-sample.php`
     - `demo/shell-sample.sh`
     - `demo/sql-sample.sql`
     - `demo/ini-sample.ini`
     - `demo/log-sample.log`
     - `demo/plaintext-sample.txt`
   - Modificar: `demo/CHECKLIST-VISUAL.md`, `tests/vsix-packaging.test.ts`
   - Referencia (solo lectura): `demo/typescript-sample.ts`, `demo/python-sample.py`, `.vscodeignore`, `.gitignore`, `eslint.config.mjs`
   - Cambios / Contratos mínimos:
     - **Muestras sintéticas en `demo/`:** cada archivo (15–35 líneas, UTF-8 / LF, dominio sintético de paleta/métricas sin datos reales ni personales, comentarios en español sin tildes) debe ejercitar los constructos mapeados en este ADR para su lenguaje:
       - `html-sample.html`: `<!DOCTYPE html>`, etiquetas estructurales, atributos, strings, entidades (`&amp;`, `&copy;`) y comentarios.
       - `css-sample.css`: selectores de etiqueta, `.class`, `#id`, `:hover`/`::before`, propiedades, valores (`flex`, `none`), colores hexadecimales, unidades (`px`, `rem`), `--custom-property`, `var()`, `@media`.
       - `scss-sample.scss`: `$variable`, `@mixin`, `@include`, anidamiento `.card`/`:focus`, propiedades, valores y unidades.
       - `go-sample.go`: `package`, `import`, primitivos (`int`, `string`, `bool`, `error`), `struct`, `func`, `make`/`len`, `nil`, etiqueta de bucle.
       - `rust-sample.rs`: `#[derive(Debug)]`, lifetimes `<'a>`, primitivos (`u32`, `usize`, `bool`, `str`), `struct`, `impl`, `fn`, `macro_rules!`, `println!`.
       - `c-sample.c`: `#include`, `#define` con macro funcional, `int`/`double`/`void`/`size_t`, `struct`, operadores y comentarios.
       - `cpp-sample.cpp`: `#include`, `#define`, `namespace`, `std::string`, `std::vector`, `class`, primitivos, templates y `constexpr`.
       - `csharp-sample.cs`: `#nullable`, `#region`, `namespace`, `enum`, `interface`, `class`, primitivos (`int`, `string`, `bool`), propiedades, campos, eventos y atributos (`[Obsolete]`).
       - `java-sample.java`: `package`, `import`, `@Override`, `@Deprecated`, `class`, primitivos (`int`, `boolean`), genéricos `List<String>`, arreglos `String[]`.
       - `kotlin-sample.kt`: `package`, `import`, `@Deprecated`, `data class`, `fun`, `val`/`var`, `when`, tipos anulables.
       - `php-sample.php`: `<?php`, `namespace`, `class`, primitivos (`int`, `string`, `bool`, `array`), `$variable`, `$this`, `array_map`.
       - `shell-sample.sh`: shebang `#!/usr/bin/env bash`, `set -euo pipefail`, función, builtins (`echo`, `export`, `local`), comandos externos, banderas (`--strict`, `-n`), `$VAR`/`${VAR}`/`$1`.
       - `sql-sample.sql`: `CREATE TABLE`, `INT`/`VARCHAR`/`TIMESTAMP`/`BOOLEAN`, `SELECT`, `FROM`, `JOIN`, `WHERE`, `COUNT`/`AVG`, `NULL`/`TRUE`.
       - `ini-sample.ini`: encabezados `[section]`, claves `key = value`, números, strings y comentarios.
       - `log-sample.log`: marcas temporales ISO y líneas con `INFO`, `WARN`, `ERROR`, `DEBUG` y constantes.
       - `plaintext-sample.txt`: muestra breve en texto plano que explica el límite nativo de `plaintext` en VS Code (`#e6e6e6` sobre `#000000`, sin inyección de gramática).
     - **En `demo/CHECKLIST-VISUAL.md`:** actualizar la referencia a `ADR-006` / `ADR-007` (en español sin tildes) agregando una sección de inspección multilenguaje con los puntos de verificación para las 16 nuevas muestras, el procedimiento de verificación empírica en VS Code mediante `Developer: Inspect Editor Tokens and Scopes`, la nota de extensión de gramática externa para Kotlin (`demo/kotlin-sample.kt`) y la documentación del límite nativo de `plaintext` (`demo/plaintext-sample.txt`). *(Enmienda `E-2`)* Documentar que `log.date` y `log.constant` funcionan de forma nativa en VS Code mediante la gramática integrada `extensions/log` (`text.log`), sin requerir extensión externa.
     - **En `tests/vsix-packaging.test.ts`:** actualizar `EXPECTED_DEMO_FILES` para incluir los 24 archivos de `demo/` (8 existentes + 16 nuevos), añadir el campo opcional `readonly grammars?: readonly unknown[];` en `PackageManifest['contributes']` y agregar pruebas/citas `adr-007:CA-5` y `adr-007:CA-SEC-1` verificando que los 24 archivos existen, no están vacíos, `manifest.contributes?.grammars` es `undefined` y ninguno de los archivos de `demo/` se filtra en `vsce ls` ni en el `.vsix` real.
   - Unidades de commit esperadas:
     1. `docs(adr-007): agregar muestras visuales multilenguaje y checklist` (las 16 muestras en `demo/` y `demo/CHECKLIST-VISUAL.md`).
     2. `test(adr-007): validar muestras multilenguaje y exclusion en vsix` (`tests/vsix-packaging.test.ts`).
     - *(Enmienda `E-1`)* Tras aplicar Arquitectura la excepción `!demo/log-sample.log` en `.gitignore` en esta rama, Implementación cierra el bloqueo posterior a `8ea9067` versionando `demo/log-sample.log` en un commit atómico `docs(adr-007): agregar muestra visual de log`, verificando que `tests/vsix-packaging.test.ts` y `pwsh scripts/verify.ps1` pasen en verde, y registrando el cierre del Paso 3 en `§10`.
   - Cubre: `CA-5`, `CA-6`, `CA-SEC-1`
   - Verificación del paso: `pwsh scripts/verify.ps1`

### 9. Criterios de aceptación
- `CA-1`: `buildTokenColors(BASE_SEMANTIC_PALETTE)` conserva intactas las 48 reglas de `ADR-006` y añade exactamente las 39 reglas de `buildExtendedLanguageTokenColors(palette)` en orden estricto de cascada (87 reglas en total), reutilizando `createTokenRule` desde `src/theme/theme-document.ts`. Verificación: `npx vitest run tests/token-colors.test.ts` (`adr-007:CA-1`).
- `CA-2`: Las 39 reglas nuevas cubren HTML, CSS/SCSS, Go, Rust, C/C++, C#, Java/Kotlin, PHP, Shell/Bash, SQL, INI y Log con paridad en los 4 acentos calibrados —incluyendo selectores efectivos de VS Code para `HTML Doctype` (`meta.tag.metadata.doctype.html entity.name.tag.html`), `C# Primitive Types` (`source.cs keyword.type`, sin `keyword.type` sin calificar) y `PHP Primitive Types and Namespaces` (`keyword.other.type.php`)—, sin `meta.function-call` ni `meta.attribute.rust` sueltos, con orden de cascada correcto (`Java and Kotlin Annotations` tras `Java and Kotlin Types`, `INI Keys` tras `Keywords and Storage`, `CSS and SCSS Selectors` tras `Properties and Attributes`, y `$this` de PHP preservado en `structureCyan`). Verificación: `npx vitest run tests/syntax-and-semantic.test.ts` (`adr-007:CA-2`).
- `CA-3`: El 100% de las 87 reglas `tokenColors` cumplen WCAG 2.1 AA (`>= 4.5:1`) sobre `#000000`, excluyen `subtleForeground`, mantienen cero morado (incluyendo `token.debug-token` en `neutrals.mutedForeground`), restringen rojo/coral exclusivamente a `'Invalid Syntax'`, `'Diff Deleted'` y `'Log Errors'`, y restringen `italic` exclusivamente a `'Comments'` y `'Markdown Italic'` (único estilo nuevo: `'bold'` en `'INI Section Headers'`). Verificación: `npx vitest run tests/syntax-and-semantic.test.ts` (`adr-007:CA-3`).
- `CA-4`: `buildSemanticTokenColors(BASE_SEMANTIC_PALETTE)` emite exactamente 37 claves (33 previas + `builtinType`, `lifetime`, `label`, `event`) en paridad cromática con TextMate, ordenadas por code point en `buildThemeDocument`, con `comment` como único token semántico en itálica, cero morado, cero rojo/coral y 100% WCAG 2.1 AA. Verificación: `npx vitest run tests/syntax-and-semantic.test.ts` (`adr-007:CA-4`).
- `CA-5`: `demo/` contiene las 16 nuevas muestras sintéticas multilenguaje (24 archivos en total junto con las 7 originales y `CHECKLIST-VISUAL.md`), todas no vacías, y `demo/CHECKLIST-VISUAL.md` documenta la inspección multilenguaje con `Developer: Inspect Editor Tokens and Scopes`, el requisito de gramática externa para Kotlin y el límite nativo de `plaintext` sin inyección de gramática. Verificación: `npx vitest run tests/vsix-packaging.test.ts` (`adr-007:CA-5`).
- `CA-6`: `themes/zed-carbon-color-theme.json` se regenera de forma determinista e idempotente sin deriva respecto a `src/`, y la suite completa de verificación pasa en verde. Verificación: `pwsh scripts/verify.ps1`.
- `CA-SEC-1`: Cero literales hexadecimales fuera de `src/palette/` (incluido `src/theme/extended-language-token-colors.ts`), cero dependencias de runtime, cero `contributes.grammars` en `package.json`, exclusión total de los 24 archivos de `demo/` en `vsce ls` y en el `.vsix` real, cero secretos (`gitleaks`), cero errores de lint/tipos/SCA y cero deriva en `themes/`. Verificación: `pwsh scripts/verify.ps1` y `npx vitest run tests/theme-generator-boundaries.test.ts tests/vsix-packaging.test.ts` (`adr-007:CA-SEC-1`).

#### Trazabilidad `CA-n` ↔ pruebas Vitest
| Criterio ADR-007 | Archivo de prueba | Casos `it(...)` que lo acreditan |
|---|---|---|
| `CA-1` | `tests/token-colors.test.ts` | `adr-007:CA-1` (contrato exacto de las 87 reglas en orden de cascada) |
| `CA-2` | `tests/syntax-and-semantic.test.ts` | `adr-007:CA-2` (cobertura y roles cromáticos de HTML, CSS/SCSS, Go, Rust, C/C++, C#, Java/Kotlin, PHP, Shell/Bash, SQL, INI, Log, precedencia y ausencia de contenedores `meta.*` sueltos) |
| `CA-3` | `tests/syntax-and-semantic.test.ts` | `adr-007:CA-3` (100% WCAG AA, cero `subtleForeground`, cero morado incl. `token.debug-token`, rojo limitado a 3 reglas diagnósticas, `italic` solo en `Comments` y `Markdown Italic`) |
| `CA-4` | `tests/syntax-and-semantic.test.ts` | `adr-007:CA-4` (37 claves exactas con `builtinType`, `lifetime`, `label`, `event`, paridad con TextMate, orden canónico, WCAG AA y cero morado/rojo) |
| `CA-5` | `tests/vsix-packaging.test.ts` | `adr-007:CA-5` (existencia y contenido no vacío de los 24 archivos de `demo/` y checklist actualizado) |
| `CA-6` | `tests/syntax-and-semantic.test.ts`, `tests/theme-generator.test.ts` | Determinismo, idempotencia, cero deriva en `themes/` y `pwsh scripts/verify.ps1` |
| `CA-SEC-1` | `tests/theme-generator-boundaries.test.ts`, `tests/vsix-packaging.test.ts` | `adr-007:CA-SEC-1` (cero hexadecimales fuera de `src/palette/`, exclusión total de `demo/` en `.vsix`, cero runtime/grammars y pasos estáticos de `pwsh scripts/verify.ps1`) |

### 10. Registro de cambios de la Parte B
| Fecha | Paso | Commits | Archivos afectados | Cambio / Implementación | Resultado / Validación |
|---|---|---|---|---|---|
| 21-12-2026 | Paso 1 | `feat(adr-007): extraer fabrica de reglas y modulo multilenguaje` (`a219384`), `feat(adr-007): integrar reglas multilenguaje, pruebas y tema compilado` (`3059c61`) | `src/theme/theme-document.ts`, `src/theme/extended-language-token-colors.ts`, `src/theme/token-colors.ts`, `tests/token-colors.test.ts`, `tests/syntax-and-semantic.test.ts`, `themes/zed-carbon-color-theme.json` | Se extrajo `createTokenRule`, se creo el modulo de 39 reglas multilenguaje, se integro en `buildTokenColors` (87 reglas), se actualizaron pruebas (`adr-007:CA-1`, `adr-007:CA-2`, `adr-007:CA-3`) y se regenero el tema sin deriva | `pwsh scripts/verify.ps1` -> OK (46/46 pruebas) |
| 21-12-2026 | Paso 2 | `feat(adr-007): agregar tokens semanticos oficiales y regenerar tema` (`f210fa8`) | `src/theme/semantic-token-colors.ts`, `tests/syntax-and-semantic.test.ts`, `themes/zed-carbon-color-theme.json` | Se agregaron `builtinType`, `lifetime`, `label` y `event` (37 claves semanticas), se actualizo la suite (`adr-007:CA-4`) y se regenero el tema de forma determinista | `pwsh scripts/verify.ps1` -> OK (47/47 pruebas) |
| 21-12-2026 | Paso 3 | `docs(adr-007): agregar muestras visuales multilenguaje y checklist` (`8b2d369`), `wip(adr-007): pruebas vsix pendientes por log-sample ignorado` (`8ea9067`), `chore(adr-007): permitir demo/log-sample.log y aprobar enmienda e-1` (`b66d4c9`), `docs(adr-007): agregar muestra visual de log` (`ca166bf`) | `demo/*.{html,css,scss,go,rs,c,cpp,cs,java,kt,php,sh,sql,ini,log,txt}`, `demo/CHECKLIST-VISUAL.md`, `tests/vsix-packaging.test.ts`, `.gitignore` | Se agregaron las 16 muestras sinteticas (24 archivos en `demo/`), se actualizo el checklist con inspeccion de scopes y limite de `plaintext`, se valido la exclusion total en `.vsix` y ausencia de `grammars` (`adr-007:CA-5`, `adr-007:CA-SEC-1`) y se cerro el bloqueo de `demo/log-sample.log` bajo la enmienda `E-1` | `pwsh scripts/verify.ps1` -> OK (47/47 pruebas) |
| 22-12-2026 | r1 | `fix(adr-007): corregir selectores textmate de html, csharp y php` (`e4e9698`), `docs(adr-007): corregir checklist y muestras visuales multilenguaje` (`2221968`) | `src/theme/extended-language-token-colors.ts`, `tests/token-colors.test.ts`, `tests/syntax-and-semantic.test.ts`, `themes/zed-carbon-color-theme.json`, `demo/CHECKLIST-VISUAL.md`, `demo/css-sample.css`, `demo/go-sample.go`, `demo/csharp-sample.cs`, `demo/ini-sample.ini`, `demo/log-sample.log`, `demo/plaintext-sample.txt` | Ciclo de correccion `r1` (`REV-1`, `REV-2`, `REV-3`, `REV-4`) bajo enmienda `E-2`: selectores efectivos de HTML Doctype, C# y PHP, tema regenerado sin deriva, checklist corregido con soporte nativo `extensions/log` y muestras ajustadas a 15-35 lineas con constructos requeridos | `pwsh scripts/verify.ps1` -> OK (47/47 pruebas) |
| 22-12-2026 | r2 | `docs(adr-007): ajustar checklist visual para html, scss, go y log` (`cdf82e4`) | `demo/CHECKLIST-VISUAL.md` | Ciclo de correccion `r2` (`REV-1`, `REV-2`): colores reales de HTML Doctype, SCSS anidado y Go `package`, mas excepcion aceptada de italica heredada en timestamps de `demo/log-sample.log` (`comment log.date`) | `pwsh scripts/verify.ps1` -> OK (47/47 pruebas) |

### 11. Enmiendas
| ID | Fecha | Clase | Secciones | Cambio y motivo | Autor (rol / modelo) | Estado |
|---|---|---|---|---|---|---|
| E-1 | 21-12-2026 | Mayor | §7, §8 paso 3 | Agregar excepción `!demo/log-sample.log` en `.gitignore` (gestionada por Arquitectura) para versionar `demo/log-sample.log` sin usar `git add -f` ni debilitar la regla global `*.log`, y definir el cierre atómico del Paso 3 tras `wip` (`8ea9067`). | Arquitectura / Gemini 4 Neon | Aprobada |
| E-2 | 22-12-2026 | Mayor | §7, §8 pasos 1 y 3, §9 (`CA-2`) | Atender `REV-1` y `REV-2` de `docs/reviews/adr-007-r1.md` manteniendo congelada la Parte A: (1) sustituir en reglas 50, 65 y 72 los selectores inactivos por los verificados en `microsoft/vscode@main` (`meta.tag.metadata.doctype.html entity.name.tag.html`, `source.cs keyword.type` —calificado para no colisionar con `keyword.type.go`— y `keyword.other.type.php`), conservando las 39 reglas y los demás selectores inocuos de cobertura defensiva; (2) fe de erratas de `§6.1`: `log.date` y `log.constant` son emitidos nativamente por `extensions/log` (`text.log`) de VS Code, por lo que `demo/CHECKLIST-VISUAL.md` debe corregir esa nota. | Arquitectura / Gemini 4 Neon | Aprobada |
