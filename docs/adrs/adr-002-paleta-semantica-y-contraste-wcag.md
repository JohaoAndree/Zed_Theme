# ADR-002: Paleta semántica carbón neutro y contraste WCAG 2.1

<!-- Template-Version: 2.4.1. Archivo: docs/adrs/adr-002-paleta-semantica-y-contraste-wcag.md -->

- Estado: Accepted (aprobado el 11-12-2026)
- Etapa: E1
- Riesgo: Bajo
- Depende de: ADR-001
- Referencias:
  - W3C WCAG 2.1 — Contrast (Minimum) SC 1.4.3 y definición de Relative Luminance: https://www.w3.org/TR/WCAG21/#contrast-minimum
  - W3C Compositing and Blending Level 1 — Simple Alpha Compositing (`source-over`): https://www.w3.org/TR/compositing-1/#simplealphacompositing
  - Visual Studio Code — Theme Color Reference (`terminal.ansi*`): https://code.visualstudio.com/api/references/theme-color#integrated-terminal-colors
- Walkthrough: docs/walkthroughs/adr-002.md

---
## PARTE A — DECISIÓN (congelada al aceptar)

### 1. Contexto
`ADR-001` estableció el generador determinista base del tema y una `BASE_SEMANTIC_PALETTE` inicial que contiene únicamente las tres superficies de carbón neutro (`level0Frame`, `level1Focus`, `level2Elevated`) y tres neutros mínimos (`foreground`, `mutedForeground`, `border`). Para habilitar los mapeadores completos de Workbench, interacción por temperatura y terminal (`ADR-003`) así como el resaltado sintáctico TextMate y semántico (`ADR-004`), es necesario completar la fuente única de verdad `SemanticPalette` y contar con verificación matemática de contraste antes de emitir reglas del tema.

Restricciones duras aplicables:
- Carbón neutro puro (`R === G === B`) en superficies y escala de neutros, sin tinte morado.
- Prohibición estricta de morado/violeta/púrpura en UI, sintaxis, resaltado semántico y mapeo ANSI de terminal; rojo/coral restringido exclusivamente a errores/diagnósticos, eliminaciones Git/Diff y `ansiRed` / `ansiBrightRed`.
- Tétrada base definida para asignación de roles (ámbar dorado, naranja terracota, menta/turquesa, azul cielo) más cian hielo para tipos y clases.
- Terminal integrada con fondo alineado al Nivel 0 (`level0Frame`) y 16 slots `terminal.ansi*` legibles y armonizados con Oh My Posh (el cual usa TrueColor de 24 bits cuando corresponde).
- Cero literales hexadecimales fuera de `src/palette/` (controlado también por las pruebas en `tests/`), cero dependencias de runtime y cero nuevas dependencias de desarrollo innecesarias.

### 2. Alternativas
1. **Paleta semántica completa curada en `src/palette/` (`ansiMagenta` en bronce cálido desaturado) + verificador WCAG 2.1 puro propio en `tests/wcag-contrast.ts` (cero dependencias nuevas)**:
   - *Descripción:* Declarar explícitamente todos los tokens cromáticos en `BASE_SEMANTIC_PALETTE` (`surfaces`, `neutrals`, `accents`, `status` y `ansi`), incluir una utilidad pura `applyOpacity` para variantes con canal alfa en `src/palette/`, resolver `ansiMagenta`/`ansiBrightMagenta` en un tono bronce/arena cálido desaturado para respetar la ausencia de morado incluso en terminal, e implementar la fórmula oficial W3C WCAG 2.1 con composición alfa `source-over` directamente en `tests/wcag-contrast.ts`.
   - *Ventajas:* Cero dependencias nuevas en `devDependencies` (superficie SCA sin cambios), exactitud matemática auditable contra la especificación W3C (incluyendo composición `#rrggbbaa` sobre fondos opacos), y coherencia cromática total sin introducir tintes morados ni desviar el rojo/coral.
   - *Desventajas:* Requiere mantener en el repositorio la implementación de luminancia relativa, composición alfa y sus pruebas unitarias matemáticas; además, `ansiMagenta` se aparta del púrpura clásico en utilidades CLI heredadas que dependen de los 16 colores ANSI estándar.

2. **Paleta con `ansiMagenta` púrpura estándar + librería externa de contraste WCAG en `devDependencies`**:
   - *Descripción:* Usar tonos púrpura/violeta convencionales para `ansiMagenta`/`ansiBrightMagenta` y delegar el cálculo de contraste WCAG 2.1 a un paquete npm externo de terceros.
   - *Ventajas:* Menor código de verificación propio en `tests/` y mapeo ANSI tradicional para herramientas heredadas.
   - *Desventajas:* Introduce morado en la terminal integrada contradiciendo la identidad carbón neutro sin morado; amplía la cadena de suministro (`devDependencies` / SCA); y la mayoría de utilidades ligeras de contraste no soportan composición alfa `#rrggbbaa` sobre fondos opacos, obligando igualmente a implementar lógica adicional.

3. **Generación paramétrica de la paleta en tiempo de compilación desde espacios HSL/OKLCH**:
   - *Descripción:* Definir unos pocos colores semilla y derivar matemáticamente en runtime de compilación el resto de neutros, estados y pares `bright*` mediante transformaciones HSL u OKLCH.
   - *Ventajas:* Permite ajustar saturación o luminosidad global modificando parámetros numéricos.
   - *Desventajas:* Introduce complejidad innecesaria (viola KISS y YAGNI para un único tema oscuro curado), dificulta auditar visualmente los valores hexadecimales exactos en la fuente única de verdad y expone las combinaciones a redondeos no obvios cerca de umbrales WCAG.

### 3. Criterios de elección
1. **Legibilidad matemática verificable (WCAG 2.1):** Toda combinación de texto normal y acento sobre los tres niveles de superficie debe alcanzar al menos `4.5:1` (WCAG 2.1 AA), los elementos sutiles/UI al menos `3.0:1`, y el verificador debe contemplar colores semitransparentes `#rrggbbaa` compuestos sobre su fondo opaco.
2. **Coherencia cromática estricta:** Superficies y escala de neutros en carbón neutro puro (`R === G === B`), cero tonos morado/violeta en todo el sistema (incluida la paleta ANSI), y rojo/coral acotado exclusivamente a errores, eliminaciones y `ansiRed`/`ansiBrightRed`.
3. **Superficie mínima de cadena de suministro:** Mantener cero dependencias nuevas de desarrollo o runtime respecto al bootstrap de `ADR-001`.
4. **Armonía con Oh My Posh en la terminal integrada:** Los 16 slots `terminal.ansi*` deben mantener legibilidad sobre `level0Frame` sin estridencias ni interferencia con secuencias TrueColor (24-bit) emitidas por Oh My Posh.

### 4. Decisión
Se adopta la **Alternativa 1: paleta semántica completa curada en `src/palette/` (con `ansiMagenta`/`ansiBrightMagenta` en bronce cálido desaturado) y verificador WCAG 2.1 puro propio con composición alfa en `tests/wcag-contrast.ts`**, sin agregar nuevas dependencias.

### 5. Sustento
- **Contra Criterio 1 (Legibilidad WCAG 2.1):** La implementación propia de luminancia relativa sRGB y composición alfa Porter-Duff `source-over` garantiza exactitud total para `#rrggbb` y `#rrggbbaa` y habilita la validación directa de `applyOpacity` en `ADR-003`.
- **Contra Criterio 2 (Coherencia cromática):** Curar explícitamente cada token en `BASE_SEMANTIC_PALETTE` permite verificar que superficies y neutros cumplen `R === G === B`, que ningún tono cae en la banda morado/violeta (al mapear `ansiMagenta` a bronce cálido `#c9a07a`) y que la banda rojo/coral permanece reservada a `status.error`, `status.deleted`, `ansi.red` y `ansi.brightRed`.
- **Contra Criterio 3 (Cadena de suministro):** Se reutilizan exclusivamente las dependencias ya instaladas y auditadas en `ADR-001`, evitando ampliar `package-lock.json` y el análisis SCA.
- **Contra Criterio 4 (Oh My Posh):** Los 16 slots ANSI comparten la misma temperatura e intensidad controlada de la tétrada base sobre `level0Frame`, garantizando contraste legible en salidas de consola estándar sin colisionar con prompts TrueColor.

### 6. Consecuencias, riesgos y seguridad
#### 6.1 Consecuencias y riesgos aceptados
- Mapear `ansiMagenta` / `ansiBrightMagenta` a bronce cálido desaturado se aparta del púrpura tradicional en utilidades CLI heredadas que usan colores ANSI básicos; se mitiga asegurando contraste `>= 7.5:1` sobre `level0Frame` y diferenciación clara frente a `ansiYellow` y `ansiRed`, mientras Oh My Posh opera en TrueColor.
- El mantenimiento propio de `tests/wcag-contrast.ts` se mitiga anclando sus pruebas unitarias a valores exactos de la especificación W3C WCAG 2.1 (`21:1`, `1:1`, umbral sRGB `0.04045` y composición `source-over`).

#### 6.2 Seguridad
- **Datos que se tocan y su clasificación:** Públicos (constantes hexadecimales de paleta en `src/palette/`, validación pura en `src/theme/` y pruebas locales WCAG 2.1 en `tests/`). Sin secretos ni datos personales.
- **Superficie expuesta:** Sin superficie nueva. Este ADR no introduce dependencias, I/O, entradas externas de usuario, red, puertos ni código ejecutable en el host de VS Code (DAST no aplica).
- **Controles vigentes:** Permanecen activos los controles de `ADR-001` (`gitleaks` en `scripts/verify.ps1`, `eslint` con `no-restricted-imports` entre capas, `npm audit`, no-deriva de `themes/zed-carbon-color-theme.json` y verificación de cero literales hexadecimales fuera de `src/palette/`).

---
## PARTE B — ESPECIFICACIÓN DE IMPLEMENTACIÓN (compresor de contexto para el agente)

### 7. Alcance y fuera de alcance
- **Incluye:**
  - Ampliación de `src/palette/semantic-palette.ts` con `NeutralPalette` completa, `AccentPalette`, `StatusPalette`, `AnsiPalette` (16 slots), `SemanticPalette` actualizada, `BASE_SEMANTIC_PALETTE` inmutable (congelamiento profundo con `Object.freeze`) y función pura `applyOpacity(color: HexColor, opacity: number): HexColor`.
  - Extensión de la validación Fail Fast en `src/theme/theme-builder.ts` para cubrir los 5 grupos de `SemanticPalette` (`surfaces`, `neutrals`, `accents`, `status`, `ansi`), manteniendo intacto el mapeo base de claves `colors` de `ADR-001` (el artefacto `themes/zed-carbon-color-theme.json` no cambia en este ADR).
  - Módulo puro de verificación WCAG 2.1 en `tests/wcag-contrast.ts`: `ContrastReport`, `WCAG_AA_NORMAL_CONTRAST = 4.5`, `WCAG_AA_LARGE_CONTRAST = 3.0`, `calculateRelativeLuminance`, `compositeAlphaOverOpaque`, `calculateContrastRatio` y `evaluateContrast`.
  - Suite de pruebas Vitest en `tests/wcag-contrast.test.ts` validando todos los `CA-1`..`CA-6`.
- **NO incluye (YAGNI estricto — prohibido construir en este ADR):**
  - Mapeador completo de Workbench (`buildWorkbenchColors`), claves interactivas (selección, `selectionHighlight`, búsqueda, diffs doble intensidad) o claves `terminal.ansi*` en `themes/zed-carbon-color-theme.json` (pertenecen a `ADR-003`).
  - Mapeadores de sintaxis TextMate (`buildTokenColors`) o resaltado semántico (`buildSemanticTokenColors`) (pertenecen a `ADR-004`).
  - Manifiesto de extensión para Marketplace (`publisher`, `contributes.themes`, `engines.vscode`), `@vscode/vsce` o `.vscodeignore` (pertenecen a `ADR-005`).
  - Conversores dinámicos HSL/OKLCH/LAB en producción, variantes claras/alto contraste, configuración externa o carpetas cajón de sastre (`utils`/`helpers`).
- **Dependencias autorizadas:** ninguna (reutiliza exclusivamente las 6 `devDependencies` instaladas y auditadas en `ADR-001`).

### 8. Pasos de implementación

> **Reglas transversales trasladadas a esta Parte B (obligatorias en todos los pasos):**
> - **Vocabulario único:** usar exactamente `SurfaceHierarchy` (`level0Frame`, `level1Focus`, `level2Elevated`), `NeutralPalette`, `AccentPalette`, `StatusPalette`, `AnsiPalette`, `SemanticPalette`, `BASE_SEMANTIC_PALETTE`, `applyOpacity`, `ContrastReport`, `calculateContrastRatio`, `evaluateContrast`.
> - **Fronteras de módulos:** `src/palette/` no importa de `src/theme/`, `src/cli/` ni módulos nativos de Node (`node:*`, `fs`, `path`, etc.); `src/theme/` importa solo de `src/palette/` (sin I/O, sin `Date`, sin `Math.random`, sin `process.env`).
> - **Cero literales hexadecimales fuera de `src/palette/` (incluyendo `tests/`):** `tests/theme-generator-boundaries.test.ts` exige que ningún archivo `.ts` en `src/` (fuera de `src/palette/`) ni en `tests/` contenga literales que coincidan con `/#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?/`. En `tests/wcag-contrast.ts` y `tests/wcag-contrast.test.ts`, **no escribas literales `#rrggbb`/`#rrggbbaa` directamente**: importa `BASE_SEMANTIC_PALETTE` para la paleta real y usa un auxiliar local en la prueba (por ejemplo `const toSyntheticHex = (digits: string): HexColor => \`#\${digits}\`;`) para los casos matemáticos sintéticos. Prohibido modificar o debilitar `tests/theme-generator-boundaries.test.ts`.
> - **Estilo y errores:** JSDoc en español sin tildes en todo módulo, tipo, constante y función pública; errores explícitos `Error` con mensajes accionables en español sin tildes; sin `any`, sin `eslint-disable`, sin `@ts-ignore`/`@ts-expect-error`; archivos en UTF-8 con fin de línea LF.

1. **Completar `SemanticPalette` y agregar `applyOpacity` en `src/palette/semantic-palette.ts`**:
   - Crear / modificar: `src/palette/semantic-palette.ts`
   - Referencia (solo lectura): `tsconfig.json`, `eslint.config.mjs`
   - Cambios / Contratos mínimos:
     - Mantener `HexColor`, `HEX_COLOR_PATTERN`, `SurfaceHierarchy` y `isValidHexColor`.
     - Exportar `OPAQUE_HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/`.
     - Ampliar `interface NeutralPalette` con las propiedades `readonly`:
       - `foreground`, `secondaryForeground`, `mutedForeground`, `commentForeground`, `subtleForeground`, `border`, `borderStrong` (todas `HexColor`).
     - Exportar `interface AccentPalette` con las propiedades `readonly`:
       - `amberGold`, `terracottaOrange`, `mintTurquoise`, `skyBlue`, `iceCyan` (todas `HexColor`).
     - Exportar `interface StatusPalette` con las propiedades `readonly`:
       - `error`, `warning`, `info`, `success`, `modified`, `deleted` (todas `HexColor`).
     - Exportar `interface AnsiPalette` con las 16 propiedades `readonly` (`HexColor`):
       - `black`, `red`, `green`, `yellow`, `blue`, `magenta`, `cyan`, `white`, `brightBlack`, `brightRed`, `brightGreen`, `brightYellow`, `brightBlue`, `brightMagenta`, `brightCyan`, `brightWhite`.
     - Ampliar `interface SemanticPalette` agregando `readonly accents: AccentPalette`, `readonly status: StatusPalette` y `readonly ansi: AnsiPalette`.
     - Definir `BASE_SEMANTIC_PALETTE: SemanticPalette` profundamente congelada (`Object.freeze` en raíz y en cada subobjeto `surfaces`, `neutrals`, `accents`, `status`, `ansi`) con estos valores exactos pre-verificados:
       - `surfaces`: `level0Frame: '#161616'`, `level1Focus: '#1e1e1e'`, `level2Elevated: '#262626'`
       - `neutrals`: `foreground: '#e0e0e0'`, `secondaryForeground: '#bdbdbd'`, `mutedForeground: '#9a9a9a'`, `commentForeground: '#878787'`, `subtleForeground: '#6b6b6b'`, `border: '#323232'`, `borderStrong: '#484848'`
       - `accents`: `amberGold: '#e5b567'`, `terracottaOrange: '#e08a5b'`, `mintTurquoise: '#6bc5a8'`, `skyBlue: '#76b4e8'`, `iceCyan: '#88d4e6'`
       - `status`: `error: '#e57373'`, `warning: '#e5b567'`, `info: '#76b4e8'`, `success: '#6bc5a8'`, `modified: '#76b4e8'`, `deleted: '#e57373'`
       - `ansi`: `black: '#1e1e1e'`, `red: '#e57373'`, `green: '#6bc5a8'`, `yellow: '#e5b567'`, `blue: '#76b4e8'`, `magenta: '#c9a07a'`, `cyan: '#88d4e6'`, `white: '#d4d4d4'`, `brightBlack: '#767676'`, `brightRed: '#f08c8c'`, `brightGreen: '#86d6bc'`, `brightYellow: '#f0c980'`, `brightBlue: '#93c6f0'`, `brightMagenta: '#dbb896'`, `brightCyan: '#a3e1ef'`, `brightWhite: '#f0f0f0'`
     - Exportar `function applyOpacity(color: HexColor, opacity: number): HexColor`:
       - Valida Fail Fast que `OPAQUE_HEX_COLOR_PATTERN.test(color)` sea verdadero (si falla o ya tiene canal alfa, lanza `Error` explícito en español sin tildes).
       - Valida Fail Fast que `Number.isFinite(opacity) && opacity >= 0 && opacity <= 1` (si falla, lanza `Error` explícito en español sin tildes).
       - Calcula `Math.round(opacity * 255).toString(16).padStart(2, '0')` y retorna `` `${color}${alphaHex}` `` en minúsculas.
   - Unidades de commit esperadas:
     1) `feat(adr-002): completar paleta semantica carbon neutro y applyOpacity` (`src/palette/semantic-palette.ts`)
   - Cubre: `CA-1`, `CA-2`, `CA-3`
   - Verificación del paso: `npm run typecheck; npm run lint`

2. **Extender validación Fail Fast de la paleta en `src/theme/theme-builder.ts`**:
   - Crear / modificar: `src/theme/theme-builder.ts`
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/theme/theme-document.ts`
   - Cambios / Contratos mínimos:
     - En `buildThemeDocument(palette: SemanticPalette)`, validar también los grupos `'accents'`, `'status'` y `'ansi'` invocando `assertValidPaletteGroup` (además de `'surfaces'` y `'neutrals'`), manteniendo el formato de mensaje `palette.<grupo>.<clave>`.
     - Conservar intacto el mapeo de `rawColors`, `tokenColors: []` y `semanticTokenColors: {}` definido en `ADR-001` para que `themes/zed-carbon-color-theme.json` no sufra cambios ni deriva.
   - Unidades de commit esperadas:
     1) `feat(adr-002): validar grupos completos de paleta en theme-builder` (`src/theme/theme-builder.ts`)
   - Cubre: `CA-6`
   - Verificación del paso: `npm run typecheck; npm run lint; npm run build; git diff --exit-code -- themes/`

3. **Implementar módulo de contraste WCAG 2.1 con composición alfa en `tests/wcag-contrast.ts`**:
   - Crear / modificar: `tests/wcag-contrast.ts`
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `tests/theme-generator-boundaries.test.ts`
   - Cambios / Contratos mínimos:
     - Exportar constantes semánticas W3C WCAG 2.1:
       - `WCAG_AA_NORMAL_CONTRAST = 4.5`
       - `WCAG_AA_LARGE_CONTRAST = 3.0`
       - `SRGB_LINEARIZATION_THRESHOLD = 0.04045`
       - `SRGB_LOW_SLOPE = 12.92`
       - `SRGB_GAMMA_OFFSET = 0.055`
       - `SRGB_GAMMA_DIVISOR = 1.055`
       - `SRGB_GAMMA_EXPONENT = 2.4`
       - `RELATIVE_LUMINANCE_OFFSET = 0.05`
     - Exportar `interface ContrastReport` (`readonly foreground: HexColor`, `readonly background: HexColor`, `readonly compositedForeground: HexColor`, `readonly ratio: number`, `readonly minRatio: number`, `readonly isAccessible: boolean`).
     - Exportar `function calculateRelativeLuminance(hexColor: string): number`: valida que `hexColor` cumpla `OPAQUE_HEX_COLOR_PATTERN` (Fail Fast con `Error` si es inválido o contiene alfa), extrae `r, g, b` en `[0, 1]`, aplica linealización sRGB (`c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)`) y retorna `0.2126 * R + 0.7152 * G + 0.0722 * B`.
     - Exportar `function compositeAlphaOverOpaque(foregroundHex: string, backgroundHex: string): HexColor`: valida que `foregroundHex` cumpla `HEX_COLOR_PATTERN` (`#rrggbb` o `#rrggbbaa`) y `backgroundHex` cumpla `OPAQUE_HEX_COLOR_PATTERN` (`#rrggbb`); si `foregroundHex` tiene 7 caracteres lo retorna tal cual; si tiene 9 caracteres extrae `alpha = alphaByte / 255`, compone cada canal `Math.round(fgChannel * alpha + bgChannel * (1 - alpha))` (Porter-Duff `source-over`) y retorna `#rrggbb` en minúsculas.
     - Exportar `function calculateContrastRatio(foregroundHex: string, backgroundHex: string): number`: compone `foregroundHex` sobre `backgroundHex` con `compositeAlphaOverOpaque`, calcula ambas luminancias relativas y retorna `(Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)`.
     - Exportar `function evaluateContrast(foregroundHex: string, backgroundHex: string, minRatio: number = WCAG_AA_NORMAL_CONTRAST): ContrastReport`: valida que `Number.isFinite(minRatio) && minRatio >= 1`, calcula `compositedForeground` y `ratio`, y retorna `ContrastReport` con `isAccessible: ratio >= minRatio`.
     - Cero literales `#rrggbb`/`#rrggbbaa` en el archivo.
   - Unidades de commit esperadas:
     1) `feat(adr-002): implementar modulo de contraste wcag 2.1 con composicion alfa` (`tests/wcag-contrast.ts`)
   - Cubre: `CA-4`
   - Verificación del paso: `npm run typecheck; npm run lint`

4. **Implementar suite de pruebas WCAG 2.1 y restricciones cromáticas en `tests/wcag-contrast.test.ts`**:
   - Crear / modificar: `tests/wcag-contrast.test.ts`
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/theme/theme-builder.ts`, `tests/wcag-contrast.ts`, `tests/theme-generator-boundaries.test.ts`
   - Cambios / Contratos mínimos:
     - Usar exclusivamente `BASE_SEMANTIC_PALETTE` y un auxiliar local sin literales `#rrggbb` directos (p. ej. `toSyntheticHex`) para mantener intacto `tests/theme-generator-boundaries.test.ts`.
     - Incluir casos `it('CA-n: ...')` verificando todos los criterios:
       - `CA-1`: verifica que `BASE_SEMANTIC_PALETTE` define los 5 grupos completos (`surfaces`, `neutrals`, `accents`, `status`, `ansi` con 16 slots), todos congelados y válidos `#rrggbb`, que todas las entradas de `surfaces` y `neutrals` son carbón neutro puro (`R === G === B`), y que la luminancia relativa es estrictamente creciente (`level0Frame < level1Focus < level2Elevated`).
       - `CA-2`: convierte cada color de `BASE_SEMANTIC_PALETTE` a HSL para verificar que cero tokens con saturación `> 0` tienen hue en banda morado/violeta `[255, 330]`, y que los únicos tokens con saturación `> 0` y hue en banda rojo/coral (`[0, 15]` o `[345, 360]`) son `status.error`, `status.deleted`, `ansi.red` y `ansi.brightRed`.
       - `CA-3`: verifica `applyOpacity` en `0`, `0.5` y `1` (`#rrggbb00`, `#rrggbb80`, `#rrggbbff`) y rechazo Fail Fast ante color inválido, color que ya tiene canal alfa, `opacity < 0`, `opacity > 1` y `NaN`.
       - `CA-4`: verifica `calculateContrastRatio` y `evaluateContrast` con valores sintéticos exactos W3C (`21:1` negro/blanco, `1:1` idénticos, simetría en opacos), composición alfa `source-over` (`alpha = 0` produce `1:1`, `alpha = 1` iguala opaco, `alpha = 0.5` compone correctamente sobre el fondo), y rechazo Fail Fast ante hex inválidos o fondo con canal alfa.
       - `CA-5`: verifica con `evaluateContrast` sobre `BASE_SEMANTIC_PALETTE` los ratios mínimos reales:
         - `>= 4.5:1` sobre `level0Frame`, `level1Focus` y `level2Elevated` para `neutrals.foreground`, `neutrals.secondaryForeground`, `neutrals.mutedForeground`, los 5 tokens de `accents` y los 6 tokens de `status`.
         - `>= 4.5:1` sobre `level0Frame` y `level1Focus` para `neutrals.commentForeground`.
         - `>= 3.0:1` sobre `level0Frame` y `level1Focus` para `neutrals.subtleForeground`.
         - `>= 4.5:1` sobre `level0Frame` para los 14 slots ANSI visibles (`red`, `green`, `yellow`, `blue`, `magenta`, `cyan`, `white`, `brightRed`, `brightGreen`, `brightYellow`, `brightBlue`, `brightMagenta`, `brightCyan`, `brightWhite`) y `>= 3.0:1` sobre `level0Frame` para `ansi.brightBlack`.
       - `CA-6`: verifica que `buildThemeDocument` rechaza Fail Fast un hexadecimal inválido en `accents`, `status` y `ansi`, incluyendo `palette.<grupo>.<clave>` en el mensaje de `Error`.
   - Unidades de commit esperadas:
     1) `test(adr-002): agregar pruebas de paleta semantica, wcag 2.1 y restricciones cromaticas` (`tests/wcag-contrast.test.ts`)
   - Cubre: `CA-1`, `CA-2`, `CA-3`, `CA-4`, `CA-5`, `CA-6`
   - Verificación del paso: `pwsh scripts/verify.ps1`

### 9. Criterios de aceptación
- `CA-1`: `BASE_SEMANTIC_PALETTE` define los 5 grupos completos (`surfaces`, `neutrals`, `accents`, `status`, `ansi` con 16 slots) profundamente congelados con formato `#rrggbb` válido, todas las `surfaces` y `neutrals` cumplen carbón neutro puro (`R === G === B`), y su luminancia relativa cumple `level0Frame < level1Focus < level2Elevated`. Verificación: `npm test` (casos `CA-1`).
- `CA-2`: Ningún token de `BASE_SEMANTIC_PALETTE` pertenece a la gama morado/violeta (hue en `[255, 330]` con saturación `> 0`), y los únicos tokens en gama rojo/coral (hue en `[0, 15]` o `[345, 360]` con saturación `> 0`) son `status.error`, `status.deleted`, `ansi.red` y `ansi.brightRed`. Verificación: `npm test` (casos `CA-2`).
- `CA-3`: `applyOpacity(color, opacity)` genera salidas canónicas `#rrggbbaa` en minúsculas para `opacity` en `[0, 1]` y rechaza Fail Fast con `Error` colores inválidos, colores con alfa previo y opacidades fuera de rango o no finitas. Verificación: `npm test` (casos `CA-3`).
- `CA-4`: `calculateContrastRatio` y `evaluateContrast` implementan WCAG 2.1 y composición alfa `source-over` (`21:1`, `1:1`, composición `#rrggbbaa` sobre `#rrggbb`) y rechazan Fail Fast entradas hexadecimales inválidas, fondos con canal alfa o `minRatio < 1`. Verificación: `npm test` (casos `CA-4`).
- `CA-5`: Todos los tokens de texto, acentos, estados y terminal ANSI visibles de `BASE_SEMANTIC_PALETTE` cumplen sus umbrales WCAG 2.1 (`>= 4.5:1` o `>= 3.0:1` según el rol definido en el paso 4) sobre las superficies correspondientes. Verificación: `npm test` (casos `CA-5`) y `pwsh scripts/verify.ps1`.
- `CA-6`: `buildThemeDocument(palette)` valida Fail Fast los 5 grupos de `SemanticPalette` nombrando `palette.<grupo>.<clave>` ante cualquier valor inválido, sin introducir deriva en `themes/zed-carbon-color-theme.json`. Verificación: `npm test` (casos `CA-6`) y `pwsh scripts/verify.ps1`.

### 10. Registro de cambios de la Parte B
<!-- Solo Implementación. Una fila al cerrar cada paso (en commit separado docs(adr-002): registrar avance del paso N), listando los commits atómicos del paso. -->
| Fecha | Paso | Commits | Archivos afectados | Cambio / Implementación | Resultado / Validación |
|---|---|---|---|---|---|
| 2026-12-11 | 1 | `3faf271` | `src/palette/semantic-palette.ts` | Completar `SemanticPalette`, `BASE_SEMANTIC_PALETTE` y `applyOpacity` | `typecheck`, `lint` y `pwsh scripts/verify.ps1` OK |
| 2026-12-11 | 2 | `bf8a2f5` | `src/theme/theme-builder.ts` | Extender validacion Fail Fast a `accents`, `status` y `ansi` | `pwsh scripts/verify.ps1` OK (sin deriva en `themes/`) |
| 2026-12-11 | 3 | `f15f013` | `tests/wcag-contrast.ts` | Implementar modulo WCAG 2.1 con composicion alfa `source-over` | `pwsh scripts/verify.ps1` OK |
| 2026-12-11 | 4 | `8398340` | `tests/wcag-contrast.test.ts` | Agregar pruebas WCAG 2.1 (`CA-1`..`CA-6`) y restricciones cromaticas | `pwsh scripts/verify.ps1` OK (17 pruebas en verde) |
| 2026-12-12 | r1 | `04cd617`, `87520d5`, `83fabaa` | `src/palette/semantic-palette.ts`, `tests/wcag-contrast.ts`, `tests/wcag-contrast.test.ts` | Correccion `REV-1` (nombres descriptivos y sin tildes) y `REV-2` (eliminar `as HexColor` superfluos) | `pwsh scripts/verify.ps1` OK (21 pruebas en verde) |

### 11. Enmiendas
<!-- Menores: Auditoría. Mayores: Arquitectura. Solo rigen en estado Aprobada; el estado lo cambia el Responsable. La Parte A nunca se enmienda: se reemplaza con un nuevo ADR. -->
| ID | Fecha | Clase | Secciones | Cambio y motivo | Autor (rol / modelo) | Estado |
|---|---|---|---|---|---|---|
