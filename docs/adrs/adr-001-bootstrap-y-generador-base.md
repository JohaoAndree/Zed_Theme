# ADR-001: Bootstrap del entorno y generador determinista base

<!-- Template-Version: 2.4.0. Archivo: docs/adrs/adr-001-bootstrap-y-generador-base.md -->

- Estado: Accepted (aprobado el 09-12-2026)
- Etapa: E1
- Riesgo: Medio
- Depende de: —
- Referencias:
  - Visual Studio Code — Color Theme Schema (`vscode://schemas/color-theme`) y Theme Color Reference: https://code.visualstudio.com/api/references/theme-color
  - Node.js ESM & Package Configuration (`Node.js >= 22.13.0`): https://nodejs.org/api/esm.html
  - TypeScript Compiler Options (`strict`, `NodeNext`): https://www.typescriptlang.org/tsconfig/
  - ESLint Flat Config & `typescript-eslint`: https://eslint.org/docs/latest/use/configure/configuration-files
  - Vitest Configuration (`passWithNoTests`): https://vitest.dev/config/
- Walkthrough: docs/walkthroughs/adr-001.md

---
## PARTE A — DECISIÓN (congelada al aceptar)

### 1. Contexto
El repositorio **Zed Carbon Theme** (`zed-carbon-theme`) cuenta únicamente con la gobernanza base, `scripts/verify.ps1` y el pipeline de CI en modo documental (`-DocsOnly`). Aún no existe entorno ejecutable de Node.js/TypeScript, configuración de calidad estática, suite de pruebas ni esqueleto compilable del generador determinista del tema.

Restricciones duras aplicables:
- Runtime base: Node.js `>= 22.13.0` (línea LTS activa; CI en `ubuntu-latest` con Node 22 LTS; entorno local en Windows con Node `v24.22.3` LTS y PowerShell 7 `pwsh`).
- Extensión 100% declarativa en VS Code: cero dependencias de runtime (`dependencies` ausente o vacío en `package.json`).
- `scripts/verify.ps1` exige que `npm run lint`, `npm run typecheck`, `npm test`, `npm audit --audit-level=high`, `npm run build` y `git diff --exit-code -- themes/` pasen en verde desde la primera implementación.
- El archivo `themes/zed-carbon-color-theme.json` es un artefacto generado, determinista, idempotente y versionado con verificación obligatoria de no-deriva.

### 2. Alternativas
1. **Compilación TypeScript estática (`tsc` -> `dist/` + `node`) con ESM nativo y cero runners de terceros**:
   - *Descripción:* Configurar `package.json` (`"type": "module"`), `tsconfig.json` (`strict: true`, `module: "NodeNext"`) para verificación de tipos y `tsconfig.build.json` para emitir JavaScript ESM a `dist/` (ignorado por git). El comando `npm run build` compila con `tsc -p tsconfig.build.json` y ejecuta `node dist/cli/build-theme.js`. Pruebas con `vitest`, análisis estático con `eslint` + `@eslint/js` + `typescript-eslint`.
   - *Ventajas:* Cero dependencias de transpilación/ejecución adicionales (`tsx`/`esbuild`/`ts-node`), menor superficie de cadena de suministro, comportamiento idéntico en Node 22 y 24 (LTS activos) sin banderas experimentales, y verificación real de emisión de módulos ESM en cada build.
   - *Desventajas:* Requiere mantener un `tsconfig.build.json` separado y emitir artefactos intermedios en `dist/` antes de ejecutar el CLI.

2. **Ejecución directa de TypeScript en desarrollo mediante runner externo (`tsx` / `esbuild`)**:
   - *Descripción:* Omitir la emisión a `dist/` y ejecutar `tsx src/cli/build-theme.ts` directamente en `npm run build`, manteniendo `tsc --noEmit` solo para typecheck.
   - *Ventajas:* Un paso menos en `npm run build` y sin directorio `dist/`.
   - *Desventajas:* Añade un árbol de dependencias binarias nativas por plataforma (`esbuild`) a `devDependencies`, ampliando la superficie SCA y el riesgo de incompatibilidades entre Windows y Linux; además no valida la resolución real de imports ESM compilados por `tsc`.

3. **Generador en JavaScript ESM puro (`.mjs`) sin compilación TypeScript**:
   - *Descripción:* Escribir la paleta, el generador y el CLI directamente en `.mjs` y depender únicamente de JSDoc y ESLint.
   - *Ventajas:* Sin paso de compilación ni paquete `typescript`.
   - *Desventajas:* Pierde validación estática fuerte en tiempo de compilación para los contratos del dominio (`SemanticPalette`, `ThemeDocument`, `HexColor`), debilitando la detección temprana de errores en futuras extensiones de Workbench, sintaxis y tokens semánticos.

### 3. Criterios de elección
1. **Superficie mínima de cadena de suministro (Seguridad / SCA):** Menor cantidad de `devDependencies` y ausencia de binarios nativos innecesarios reducen vulnerabilidades y fricción en `npm audit`.
2. **Determinismo y paridad multiplataforma (Windows + Linux CI):** El proceso de compilación y serialización debe producir los mismos bytes exactos (UTF-8, LF, orden canónico de claves) en Windows (Node 24) y Ubuntu CI (Node 22), cumpliendo `engines.node >= 22.13.0`.
3. **Separación de responsabilidades verificable estáticamente (SoC / DIP / POLA):** La configuración de TypeScript y ESLint debe impedir desde el día 1 que `src/palette/` o `src/theme/` importen módulos de I/O (`node:fs`, `src/cli/`) o declaren literales hexadecimales dispersos.
4. **Cobertura inmediata de `scripts/verify.ps1`:** Todos los pasos del script de verificación completa deben ejecutarse en verde al cierre de este ADR sin omisiones ni `passWithNoTests`.

### 4. Decisión
Se adopta la **Alternativa 1: compilación TypeScript estática (`tsc -p tsconfig.build.json` -> `dist/` + `node`) con ESM nativo**, acompañada de `vitest` para pruebas y `eslint` (flat config) con `typescript-eslint` para calidad estática y control de fronteras arquitectónicas.

### 5. Sustento
- **Contra Criterio 1 (Cadena de suministro):** Limita el stack a 6 `devDependencies` oficiales y ampliamente auditadas (`typescript`, `@types/node`, `vitest`, `eslint`, `@eslint/js`, `typescript-eslint`), todas con licencias MIT o Apache-2.0 y sin runners binarios extra.
- **Contra Criterio 2 (Determinismo y paridad):** La emisión ESM estándar de `tsc` ejecutada por `node` funciona de manera idéntica en Node 22 y 24 (LTS activos) sin flags experimentales; el ordenamiento por punto de código (independiente de locale del SO) y el fin de línea LF garantizan salidas byte a byte idénticas entre Windows y Linux.
- **Contra Criterio 3 (Fronteras arquitectónicas):** TypeScript en modo estricto protege los contratos inmutables (`readonly`) de `SemanticPalette` y `ThemeDocument`, mientras `eslint.config.mjs` aplica `no-restricted-imports` para bloquear I/O e inversiones de dependencia en `src/palette/` y `src/theme/`.
- **Contra Criterio 4 (Verificación en verde):** Integra todos los comandos esperados por `scripts/verify.ps1` (`lint`, `typecheck`, `test`, `audit`, `build` y `git diff --exit-code -- themes/`).

### 6. Consecuencias, riesgos y seguridad
#### 6.1 Consecuencias y riesgos aceptados
- Se requiere ejecutar `npm run build` tras cualquier cambio en `src/` para actualizar `themes/zed-carbon-color-theme.json`; se mitiga verificando automáticamente la no-deriva en `scripts/verify.ps1` y CI.
- Las versiones de `devDependencies` autorizadas en §7 se fijan verificando compatibilidad mutua de `peerDependencies` (p. ej. rango de TypeScript soportado por `typescript-eslint`) sobre el piso LTS `Node.js >= 22.13.0`; futuras actualizaciones de versión mayor se gestionan mediante enmienda o nuevo ADR.

#### 6.2 Seguridad
- **Datos que se tocan y su clasificación:** Públicos (código fuente TypeScript, configuración del proyecto, paleta base, pruebas y tema JSON compilado). Sin secretos ni datos personales.
- **Superficie expuesta:** Cadena de suministro de desarrollo (`npm` / `devDependencies`), ejecución local/CI del CLI de compilación con escritura de un archivo JSON en disco (`themes/zed-carbon-color-theme.json`). Sin superficie de red, puertos ni ejecución dentro del host de VS Code (DAST no aplica).
- **Amenazas relevantes (STRIDE) y mitigación -> criterio que la verifica:**

| Amenaza | Categoría | Mitigación | Verificación (SAST / Prueba / DAST) | Criterio |
|---|---|---|---|---|
| Compromiso de dependencias o introducción accidental de dependencias de runtime en `package.json` | T (Tampering) | Solo 6 `devDependencies` autorizadas con licencias MIT/Apache-2.0, lockfile `package-lock.json` fijado, `npm ci`, `npm audit --audit-level=high` y prueba que verifica ausencia de `dependencies`. | SCA (`npm audit`) + Prueba automatizada | `CA-SEC-1` |
| Deriva o alteración manual del artefacto generado `themes/zed-carbon-color-theme.json` o hexadecimales dispersos fuera de la paleta | T (Tampering) | Generador puro determinista + chequeo de no-deriva en `scripts/verify.ps1` (`git diff --exit-code -- themes/`) + prueba que valida cero literales hex en `src/theme/`. | Estática + Prueba funcional | `CA-SEC-2` |
| Escritura fuera de ruta permitida (*path traversal*) al invocar la función de escritura del CLI | T / E (Tampering / Elevation) | `writeThemeFile` normaliza con `path.resolve`, exige que el destino permanezca dentro del directorio base permitido y tenga extensión `.json`, rechazando rutas inválidas antes de tocar disco. | Prueba negativa | `CA-SEC-3` |
| Fuga accidental de secretos o credenciales en commits o archivos de configuración | I (Information Disclosure) | Escaneo obligatorio con `gitleaks git . --redact --no-banner` en `scripts/verify.ps1` y CI. | SAST (`gitleaks`) | `CA-SEC-4` |

---
## PARTE B — ESPECIFICACIÓN DE IMPLEMENTACIÓN (compresor de contexto para el agente)

### 7. Alcance y fuera de alcance
- **Incluye:**
  - Bootstrap de `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.build.json`, `eslint.config.mjs` y `vitest.config.ts`.
  - Contratos base y paleta inicial neutra en carbón (`src/palette/semantic-palette.ts`): `HexColor`, `SurfaceHierarchy`, `NeutralPalette`, `SemanticPalette`, `BASE_SEMANTIC_PALETTE` e `isValidHexColor`.
  - Contratos del documento de tema (`src/theme/theme-document.ts`): `WorkbenchColors`, `TokenColorSettings`, `TokenColorRule`, `SemanticTokenRule`, `SemanticTokenColors`, `ThemeDocument` y constantes del esquema VS Code.
  - Ensamblador puro (`src/theme/theme-builder.ts`): `buildThemeDocument(palette: SemanticPalette): ThemeDocument` con validación Fail Fast y ordenamiento canónico por punto de código.
  - Serializador puro (`src/theme/json-serializer.ts`): `serializeThemeDocument(document: ThemeDocument): string` (UTF-8, indentación de 2 espacios, fin de línea LF y salto final `\n`).
  - Borde CLI de compilación (`src/cli/build-theme.ts`): `writeThemeFile` con validación de ruta y punto de entrada que genera `themes/zed-carbon-color-theme.json`.
  - Artefacto inicial generado y versionado `themes/zed-carbon-color-theme.json`.
  - Suite inicial de pruebas Vitest (`tests/theme-generator.test.ts`) cubriendo contratos, determinismo, idempotencia, no-deriva, Fail Fast y controles `CA-SEC-n`.
- **NO incluye (YAGNI estricto — prohibido construir en este ADR):**
  - La paleta cromática completa (tétrada base, cian hielo, estados, 16 slots `terminal.ansi*`) ni el módulo de cálculo de contraste WCAG 2.1 (pertenecen a ADR-002).
  - Mapeadores completos de Workbench (`buildWorkbenchColors`), sintaxis TextMate (`buildTokenColors`) o tokens semánticos (`buildSemanticTokenColors`) (pertenecen a ADR-003 y ADR-004).
  - Metadatos de publicación en Marketplace (`publisher`, `contributes.themes`, `engines.vscode`), `@vscode/vsce` o `.vscodeignore` (pertenecen a ADR-005).
  - Banderas CLI (`--watch`, `--output`, `--check`), cargadores de archivos de configuración externos, patrones Factory/Strategy, interfaces de una sola implementación o capas `utils`/`helpers`.
- **Dependencias autorizadas (exclusivamente en `devDependencies`; `dependencies` debe permanecer ausente):**
  - `typescript@^6.0.3` (registro oficial `npm`, licencia `Apache-2.0`; máxima compatible con `typescript-eslint@8.75.0` `<6.1.0`)
  - `@types/node@^22.20.8` (registro oficial `npm`, licencia `MIT`; línea LTS 22 alineada con CI `node-version: '22'` y `engines.node >= 22.13.0`)
  - `vitest@^5.1.2` (registro oficial `npm`, licencia `MIT`; `latest`, compatible con `Node.js ^22.12.0 || ^24.0.0 || >=26.0.0`, 0 vulnerabilidades SCA)
  - `eslint@^10.16.0` (registro oficial `npm`, licencia `MIT`; `latest`, compatible con `Node.js ^22.13.0 || >=24` y `typescript-eslint@^8.75.0`)
  - `@eslint/js@^10.0.1` (registro oficial `npm`, licencia `MIT`; `latest`, emparejada con `eslint@^10.16.0`)
  - `typescript-eslint@^8.75.0` (registro oficial `npm`, licencia `MIT`; `latest`, compatible con `eslint@^10.16.0` y `typescript@^6.0.3`)

### 8. Pasos de implementación

> **Reglas transversales trasladadas a esta Parte B (obligatorias en todos los pasos):**
> - **Vocabulario único:** usar exactamente los nombres `SurfaceHierarchy` (`level0Frame`, `level1Focus`, `level2Elevated`), `SemanticPalette`, `WorkbenchColors`, `TokenColorRule`, `SemanticTokenColors`, `ThemeDocument`, `buildThemeDocument`, `serializeThemeDocument`.
> - **Fronteras de módulos:** `src/palette/` no importa de `src/theme/`, `src/cli/` ni módulos de Node (`node:*`); `src/theme/` importa solo de `src/palette/` (sin I/O, sin `Date`, sin `Math.random`, sin `process.env`); `src/cli/` concentra el I/O de disco.
> - **Hexadecimales:** formato canónico en minúsculas `#rrggbb` (o `#rrggbbaa` cuando exista canal alfa). Prohibido declarar literales `#rrggbb` / `#rrggbbaa` fuera de `src/palette/`.
> - **Colores base iniciales:** exclusivamente carbón neutro (`R === G === B`, cero tinte morado, cero rojo/coral).
> - **Sin edición manual del artefacto:** `themes/zed-carbon-color-theme.json` se genera únicamente ejecutando `npm run build`.
> - **Estilo y errores:** JSDoc en español sin tildes en todo módulo, tipo y función pública; errores explícitos `Error` con mensajes accionables en español sin tildes; sin `any`, sin `eslint-disable`, sin `@ts-ignore`/`@ts-expect-error`; archivos UTF-8 con LF.

1. **Configurar entorno Node.js, TypeScript, ESLint y Vitest**:
   - Crear / modificar: `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.build.json`, `eslint.config.mjs`, `vitest.config.ts`
   - Referencia (solo lectura): `scripts/verify.ps1`, `.github/workflows/ci.yml`, `.gitignore`, `.gitattributes`
   - Cambios / Contratos mínimos:
     - `package.json`: `"name": "zed-carbon-theme"`, `"version": "0.1.0"`, `"private": true`, `"type": "module"`, `"engines": { "node": ">=22.13.0" }`, scripts exactos `"build": "tsc -p tsconfig.build.json && node dist/cli/build-theme.js"`, `"typecheck": "tsc --noEmit"`, `"lint": "eslint ."`, `"test": "vitest run"`. Sin campo `dependencies`. Solo las 6 `devDependencies` autorizadas en §7. Instalar dependencias con `npm install` para generar `package-lock.json` y verificar que `npm ci` funciona limpio.
     - `tsconfig.json`: `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `noImplicitOverride: true`, `noEmit: true`, `target: "ES2022"`, `lib: ["ES2022"]`, `module: "NodeNext"`, `moduleResolution: "NodeNext"`, `types: ["node"]`, `skipLibCheck: true`, `include: ["src/**/*.ts", "tests/**/*.ts", "vitest.config.ts"]`.
     - `tsconfig.build.json`: extiende `./tsconfig.json`, `noEmit: false`, `outDir: "dist"`, `rootDir: "src"`, `include: ["src/**/*.ts"]`.
     - `eslint.config.mjs`: flat config con `@eslint/js` (`configs.recommended`) y `typescript-eslint` (`configs.strict`), ignorando `dist/**` y `node_modules/**`; reglas explícitas `@typescript-eslint/no-explicit-any: "error"` y `no-restricted-imports` para:
       - `src/palette/**/*.ts`: prohibir imports desde `../theme/*`, `../cli/*` y módulos nativos de Node (`node:*`, `fs`, `path`, `child_process`, `os`, `http`, `https`, `url`).
       - `src/theme/**/*.ts`: prohibir imports desde `../cli/*` y módulos nativos de Node (`node:*`, `fs`, `path`, `child_process`, `os`, `http`, `https`, `url`).
       - En ambas capas, la prohibición de cada módulo nativo listado incluye sus subrutas (p. ej. `fs/promises`, `path/posix`) mediante patrones `<modulo>/*` (E-1).
     - `vitest.config.ts`: `passWithNoTests: false`, `include: ['tests/**/*.test.ts']`.
   - Unidades de commit esperadas:
     1) `chore(adr-001): configurar package.json y lockfile base` (`package.json`, `package-lock.json`)
     2) `chore(adr-001): configurar typescript, eslint y vitest` (`tsconfig.json`, `tsconfig.build.json`, `eslint.config.mjs`, `vitest.config.ts`)
   - Cubre: `CA-1`, `CA-SEC-1`
   - Verificación del paso: `node --version; npm ci; npm audit --audit-level=high`

2. **Definir contratos base de paleta semántica y documento de tema**:
   - Crear / modificar: `src/palette/semantic-palette.ts`, `src/theme/theme-document.ts`
   - Referencia (solo lectura): `tsconfig.json`, `eslint.config.mjs`
   - Cambios / Contratos mínimos:
     - `src/palette/semantic-palette.ts`:
       - Exportar `type HexColor = \`#${string}\`` y constante `HEX_COLOR_PATTERN = /^#[0-9a-f]{6}([0-9a-f]{2})?$/`.
       - Exportar `interface SurfaceHierarchy` (`readonly level0Frame: HexColor`, `readonly level1Focus: HexColor`, `readonly level2Elevated: HexColor`).
       - Exportar `interface NeutralPalette` (`readonly foreground: HexColor`, `readonly mutedForeground: HexColor`, `readonly border: HexColor`).
       - Exportar `interface SemanticPalette` (`readonly surfaces: SurfaceHierarchy`, `readonly neutrals: NeutralPalette`).
       - Exportar `function isValidHexColor(value: string): value is HexColor`.
       - Exportar `BASE_SEMANTIC_PALETTE: SemanticPalette` congelada (`Object.freeze`) con carbón neutro puro (`R === G === B`, sin tinte morado): `level0Frame: '#161616'`, `level1Focus: '#1e1e1e'`, `level2Elevated: '#262626'`, `foreground: '#e0e0e0'`, `mutedForeground: '#9a9a9a'`, `border: '#323232'`.
     - `src/theme/theme-document.ts`:
       - Exportar constantes `VSCODE_THEME_SCHEMA = 'vscode://schemas/color-theme'`, `THEME_DISPLAY_NAME = 'Zed Carbon Theme'`, `THEME_TYPE = 'dark'`.
       - Exportar `type WorkbenchColors = Readonly<Record<string, HexColor>>`.
       - Exportar `interface TokenColorSettings` (`readonly foreground?: HexColor`, `readonly background?: HexColor`, `readonly fontStyle?: string`).
       - Exportar `interface TokenColorRule` (`readonly name: string`, `readonly scope: string | readonly string[]`, `readonly settings: TokenColorSettings`).
       - Exportar `interface SemanticTokenRule` (`readonly foreground?: HexColor`, `readonly fontStyle?: string`, `readonly bold?: boolean`, `readonly italic?: boolean`, `readonly underline?: boolean`, `readonly strikethrough?: boolean`).
       - Exportar `type SemanticTokenColors = Readonly<Record<string, HexColor | SemanticTokenRule>>`.
       - Exportar `interface ThemeDocument` con propiedades exactas en orden: `$schema: typeof VSCODE_THEME_SCHEMA`, `name: typeof THEME_DISPLAY_NAME`, `type: typeof THEME_TYPE`, `semanticHighlighting: true`, `colors: WorkbenchColors`, `tokenColors: readonly TokenColorRule[]`, `semanticTokenColors: SemanticTokenColors`.
   - Unidades de commit esperadas:
     1) `feat(adr-001): definir contrato base de paleta semantica` (`src/palette/semantic-palette.ts`)
     2) `feat(adr-001): definir contrato base de documento de tema` (`src/theme/theme-document.ts`)
   - Cubre: `CA-2`
   - Verificación del paso: `npm run typecheck; npm run lint`

3. **Implementar ensamblador puro, serializador canónico y CLI determinista**:
   - Crear / modificar: `src/theme/theme-builder.ts`, `src/theme/json-serializer.ts`, `src/cli/build-theme.ts`, `themes/zed-carbon-color-theme.json`
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/theme/theme-document.ts`
   - Cambios / Contratos mínimos:
     - `src/theme/theme-builder.ts`:
       - Exportar `function buildThemeDocument(palette: SemanticPalette): ThemeDocument`.
       - Validar con `isValidHexColor` todos los valores de `palette.surfaces` y `palette.neutrals` al inicio (Fail Fast: lanzar `Error` con mensaje accionable indicando la clave inválida si falla).
       - Mapear claves base de Workbench usando solo tokens de `palette` (cero literales hex): `activityBar.background`, `panel.background`, `sideBar.background`, `terminal.background` -> `palette.surfaces.level0Frame`; `editor.background`, `tab.activeBackground` -> `palette.surfaces.level1Focus`; `editorHoverWidget.background` -> `palette.surfaces.level2Elevated`; `editor.foreground` -> `palette.neutrals.foreground`; `focusBorder` -> `palette.neutrals.border`.
       - Ordenar las claves de `colors` (y `semanticTokenColors`) por orden de punto de código (`a < b ? -1 : a > b ? 1 : 0`), independiente del locale del sistema operativo.
       - Inicializar `tokenColors: []` y `semanticTokenColors: {}` con `semanticHighlighting: true`.
     - `src/theme/json-serializer.ts`:
       - Exportar `function serializeThemeDocument(document: ThemeDocument): string`.
       - Serializar con `JSON.stringify(document, null, 2)` garantizando fin de línea LF (`\n`) y exactamente un salto de línea final `\n` (sin `\r\n`, sin timestamps ni metadatos variables).
     - `src/cli/build-theme.ts`:
       - Exportar constante `THEME_OUTPUT_RELATIVE_PATH = 'themes/zed-carbon-color-theme.json'`.
       - Exportar `function writeThemeFile(options: { readonly baseDir: string; readonly relativeOutputPath: string; readonly palette?: SemanticPalette }): string`.
       - Validación de seguridad en `writeThemeFile` (Fail Fast): rechazar `relativeOutputPath` vacío, absoluto o sin extensión `.json`; resolver `resolvedBase = path.resolve(baseDir)` y `resolvedTarget = path.resolve(resolvedBase, relativeOutputPath)` y verificar que `resolvedTarget` permanezca estrictamente dentro de `resolvedBase` (usando `path.relative(resolvedBase, resolvedTarget)` sin prefijo `'..'` ni ruta absoluta); lanzar `Error` explícito si se viola.
       - Crear directorio destino con `mkdirSync(path.dirname(resolvedTarget), { recursive: true })`, escribir UTF-8 con `writeFileSync(resolvedTarget, serialized, { encoding: 'utf8' })` y retornar `serialized`.
       - Ejecutar `writeThemeFile` automáticamente solo cuando el módulo sea invocado como script principal (`process.argv[1]` coincide con `fileURLToPath(import.meta.url)`).
     - Ejecutar `npm run build` para generar `themes/zed-carbon-color-theme.json` (prohibido editarlo a mano).
   - Unidades de commit esperadas:
     1) `feat(adr-001): implementar ensamblador y serializador determinista` (`src/theme/theme-builder.ts`, `src/theme/json-serializer.ts`)
     2) `feat(adr-001): implementar cli de compilacion y generar tema base` (`src/cli/build-theme.ts`, `themes/zed-carbon-color-theme.json`)
   - Cubre: `CA-3`, `CA-4`, `CA-SEC-2`, `CA-SEC-3`
   - Verificación del paso: `npm run typecheck; npm run lint; npm run build; git diff --exit-code -- themes/`

4. **Implementar suite inicial de pruebas Vitest y validar verificación completa**:
   - Crear / modificar: `tests/theme-generator.test.ts`
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/theme/theme-document.ts`, `src/theme/theme-builder.ts`, `src/theme/json-serializer.ts`, `src/cli/build-theme.ts`, `themes/zed-carbon-color-theme.json`, `package.json`
   - Cambios / Contratos mínimos:
     - Cada caso `it('CA-n: ...')` o `it('CA-SEC-n: ...')` cita explícitamente su criterio:
       - `CA-2`: verifica estructura del `ThemeDocument` (`$schema`, `name`, `type: 'dark'`, `semanticHighlighting: true`), jerarquía de 3 superficies (`level0Frame` compartido en `activityBar`/`panel`/`sideBar`/`terminal`, `level1Focus` en `editor`/`tab.activeBackground`, `level2Elevated` en `editorHoverWidget`), orden canónico por punto de código de `colors` y rechazo Fail Fast de un color hexadecimal inválido en `buildThemeDocument`.
       - `CA-3`: verifica determinismo e idempotencia (dos invocaciones sucesivas de `serializeThemeDocument(buildThemeDocument(BASE_SEMANTIC_PALETTE))` producen exactamente los mismos bytes, UTF-8, sin `\r\n`, terminando en `\n`).
       - `CA-4`: verifica no-deriva comparando byte a byte el contenido real en disco de `themes/zed-carbon-color-theme.json` contra la salida recién serializada por el generador.
       - `CA-SEC-1`: verifica que `package.json` no declara `dependencies` de runtime (ausente o vacío) y que `package-lock.json` existe en la raíz del repositorio.
       - `CA-SEC-2`: recorre todos los archivos `.ts` en `src/theme/` y verifica que ninguno contiene literales hexadecimales (`/#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?/`) fuera de `src/palette/`.
       - `CA-SEC-3`: prueba negativa que invoca `writeThemeFile` sobre un directorio temporal (`mkdtempSync`) comprobando escritura válida dentro de `baseDir` y rechazo explícito con `Error` ante intentos de *path traversal* (`../escape.json`), rutas absolutas externas o extensiones no `.json` (`themes/out.txt`), limpiando el directorio temporal en `finally`.
   - Unidades de commit esperadas:
     1) `test(adr-001): agregar pruebas de determinismo, contratos y seguridad` (`tests/theme-generator.test.ts`)
   - Cubre: `CA-2`, `CA-3`, `CA-4`, `CA-5`, `CA-SEC-1`, `CA-SEC-2`, `CA-SEC-3`, `CA-SEC-4`
   - Verificación del paso: `pwsh scripts/verify.ps1`

### 9. Criterios de aceptación
- `CA-1`: El entorno compila y pasa análisis estático en Node.js `>= 22.13.0` con `npm ci`, `npm run typecheck` y `npm run lint` sin errores ni supresiones, y ESLint bloquea imports prohibidos entre capas (`src/palette/` y `src/theme/`). Verificación: `npm ci; npm run typecheck; npm run lint`.
- `CA-2`: `buildThemeDocument(BASE_SEMANTIC_PALETTE)` produce un `ThemeDocument` válido con `$schema: "vscode://schemas/color-theme"`, `name: "Zed Carbon Theme"`, `type: "dark"`, `semanticHighlighting: true`, jerarquía de 3 superficies carbón neutro, claves de `colors` en orden canónico por punto de código, y lanza `Error` explícito ante colores hexadecimales inválidos. Verificación: `npm test` (casos `CA-2`).
- `CA-3`: `serializeThemeDocument(buildThemeDocument(BASE_SEMANTIC_PALETTE))` es determinista e idempotente (misma salida byte a byte en ejecuciones repetidas, formato JSON indentado a 2 espacios, fin de línea LF sin `\r\n` y salto final `\n`). Verificación: `npm test` (casos `CA-3`).
- `CA-4`: `npm run build` genera `themes/zed-carbon-color-theme.json` con contenido byte a byte idéntico al archivo versionado en git (cero deriva). Verificación: `npm test` (casos `CA-4`) y `npm run build; git diff --exit-code -- themes/`.
- `CA-5`: La verificación completa del repositorio pasa íntegramente en verde sin omitir pasos ni `passWithNoTests`. Verificación: `pwsh scripts/verify.ps1`.
- `CA-SEC-1`: `package.json` no declara dependencias de runtime (`dependencies` ausente o vacío), todas las `devDependencies` están fijadas en `package-lock.json` con licencias permitidas y sin vulnerabilidades altas o críticas. Verificación: `npm test` (casos `CA-SEC-1`) y `npm audit --audit-level=high`.
- `CA-SEC-2`: No existen literales hexadecimales (`#rrggbb` / `#rrggbbaa`) fuera de `src/palette/` y `themes/zed-carbon-color-theme.json` no presenta deriva frente al código fuente. Verificación: `npm test` (casos `CA-SEC-2`) y `git diff --exit-code -- themes/`.
- `CA-SEC-3`: `writeThemeFile` rechaza explícitamente con `Error` rutas con *path traversal* (`../`), rutas absolutas fuera de `baseDir` o extensiones distintas de `.json`, sin escribir en disco. Verificación: `npm test` (casos `CA-SEC-3`).
- `CA-SEC-4`: El historial y árbol de trabajo del repositorio están libres de secretos detectables. Verificación: `gitleaks git . --redact --no-banner` (ejecutado dentro de `pwsh scripts/verify.ps1`).

### 10. Registro de cambios de la Parte B
<!-- Solo Implementación. Una fila al cerrar cada paso (en commit separado docs(adr-001): registrar avance del paso N), listando los commits atómicos del paso. -->
| Fecha | Paso | Commits | Archivos afectados | Cambio / Implementación | Resultado / Validación |
|---|---|---|---|---|---|
| 2026-12-10 | 1 | `a324083`, `ef9f58b` | `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.build.json`, `eslint.config.mjs`, `vitest.config.ts` | Bootstrap de entorno Node.js, TypeScript estricto, ESLint con fronteras por capa y Vitest | `node --version` (`v24.22.3`), `npm ci`, `npm audit --audit-level=high` (0 vulnerabilidades), `npm run typecheck`, `npm run lint`, `gitleaks` OK (`npm test` pendiente de paso 4) |
| 2026-12-10 | 2 | `3ebd401`, `d0a8569` | `src/palette/semantic-palette.ts`, `src/theme/theme-document.ts` | Contratos base de paleta semantica y documento de tema VS Code | `npm run typecheck`, `npm run lint` OK (`npm test` pendiente de paso 4) |
| 2026-12-10 | 3 | `87c8b69`, `3a9d6f5` | `src/theme/theme-builder.ts`, `src/theme/json-serializer.ts`, `src/cli/build-theme.ts`, `themes/zed-carbon-color-theme.json` | Ensamblador puro, serializador canonico LF, CLI con validacion de ruta y artefacto generado | `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --exit-code -- themes/` OK (`npm test` pendiente de paso 4) |
| 2026-12-10 | 4 | `e38229f` | `tests/theme-generator.test.ts` | Suite Vitest cubriendo contratos, determinismo, no-deriva, Fail Fast y CA-SEC-1..3 | `pwsh scripts/verify.ps1` (`Secretos`, `Lint y SAST`, `Tipos`, `Pruebas` 7/7, `SCA` 0 vulns, `build` y cero deriva) OK |
| 2026-12-10 | r1 (E-1, REV-4, REV-10) | `f447a6e`, `a8fd9c4` | `eslint.config.mjs`, `src/cli/build-theme.ts` | Bloqueo de subrutas `<modulo>/*` (E-1), JSDoc en `eslint.config.mjs` (REV-10) y encapsulamiento de `WriteThemeFileOptions` (REV-4) | `pwsh scripts/verify.ps1` (`Secretos`, `Lint y SAST`, `Tipos`, `Pruebas` 11/11, `SCA` 0 vulns, `build` y cero deriva) y sondas `eslint --stdin` (`fs/promises`, `path/posix`) OK |

### 11. Enmiendas
<!-- Menores: Auditoría. Mayores: Arquitectura. Solo rigen en estado Aprobada; el estado lo cambia el Responsable. La Parte A nunca se enmienda: se reemplaza con un nuevo ADR. -->
| ID | Fecha | Clase | Secciones | Cambio y motivo | Autor (rol / modelo) | Estado |
|---|---|---|---|---|---|---|
| E-1 | 10-12-2026 | Menor | §8 paso 1 (`eslint.config.mjs`) | Extender la prohibición de módulos nativos listados a sus subrutas (`<modulo>/*`). Motivo: `import 'fs/promises'` y `import 'path/posix'` pasan `eslint .` en `src/theme/` y `src/palette/`, eludiendo la frontera ya decidida para `fs` y `path` (CA-1). | Auditoría / Claude Opus 5.5 | Aprobada |
