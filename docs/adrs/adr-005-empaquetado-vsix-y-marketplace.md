# ADR-005: Empaquetado VSIX limpio, demo visual local y preparación para Marketplace

<!-- Template-Version: 2.4.1. Archivo: docs/adrs/adr-005-empaquetado-vsix-y-marketplace.md -->

- Estado: Accepted (aprobado el 17-12-2026)
- Etapa: E1
- Riesgo: Medio
- Depende de: ADR-003, ADR-004
- Referencias:
  - Visual Studio Code — Extension Manifest (`package.json` y `contributes.themes`): https://code.visualstudio.com/api/references/extension-manifest
  - Visual Studio Code — Color Theme Extension Guide (Extension Development Host): https://code.visualstudio.com/api/extension-guides/color-theme
  - Visual Studio Code — Publishing Extensions (`@vscode/vsce` y `.vscodeignore`): https://code.visualstudio.com/api/working-with-extensions/publishing-extension
- Walkthrough: docs/walkthroughs/adr-005.md

---
## PARTE A — DECISIÓN (congelada al aceptar)

### 1. Contexto
`ADR-001` a `ADR-004` completaron el generador determinista base (`src/`), la paleta semántica única en carbón neutro (`BASE_SEMANTIC_PALETTE`), el mapeo de Workbench e interacción (`buildWorkbenchColors`) y el resaltado TextMate y semántico (`buildTokenColors`, `buildSemanticTokenColors`), generando el artefacto `themes/zed-carbon-color-theme.json` con cobertura de pruebas WCAG 2.1, esquema y no-deriva. Sin embargo, `package.json` carece aún de los metadatos y puntos de contribución de extensión de VS Code (`publisher`, `displayName`, `engines.vscode`, `categories`, `contributes.themes`), lo que impide cargar el tema en VS Code mediante Extension Development Host (`F5`) o empaquetarlo como `.vsix`.

Adicionalmente, hasta este punto toda la validación ha sido matemática y estructural: el Responsable no ha ejecutado todavía una demo visual en vivo dentro de VS Code para inspeccionar la jerarquía de 3 superficies carbón neutro, la separación por temperatura entre selección azul cielo, `selectionHighlight` con borde nítido y búsqueda ámbar/naranja, los diffs en doble intensidad, el estilo `italic` en comentarios/keywords/parámetros y la convivencia de la terminal Nivel 0 con su prompt Oh My Posh. Emprender capturas finales o publicar sin esa validación visual previa elevaría el riesgo de retrabajo si se detectan ajustes finos deseables.

### 2. Alternativas
1. **Empaquetado oficial con `@vscode/vsce` + `.vscodeignore` *deny-by-default* + kit de demo visual local (`F5` y `demo/`) excluidos del `.vsix`:**
   - *Descripción:* Completar el manifiesto declarativo en `package.json`, incorporar `@vscode/vsce` en `devDependencies`, configurar `.vscodeignore` bajo lista blanca estricta (bloqueando todo por defecto y habilitando únicamente los archivos de distribución), añadir `.vscode/launch.json` y un directorio `demo/` con muestras sintéticas de los 7 lenguajes prioritarios más una guía de inspección visual (excluidos ambos del `.vsix`), redactar `LICENSE`, `CHANGELOG.md` y `README.md` base, y validar mediante Vitest tanto el listado previo como el contenido real del `.vsix` generado.
   - *Ventajas:* Habilita en un único paso coherente la previsualización inmediata en vivo (`F5`) y la instalación local del `.vsix` real; garantiza por construcción y prueba negativa que código fuente, pruebas, documentación interna y archivos de demo jamás entren al paquete distribuible; evita reimplementar el formato `.vsix`.
   - *Desventajas:* Añade `@vscode/vsce` y su árbol transitivo a `devDependencies`; difiere intencionalmente el icono definitivo y las capturas de pantalla del Marketplace hasta completar la validación visual en vivo.
2. **Empaquetado `.vsix` sin kit de demo local o dividido en dos ADRs secuenciales:**
   - *Descripción:* Declarar únicamente el manifiesto y lanzar primero una demo sin empaquetado (o viceversa, empaquetar `.vsix` sin muestras controladas de demo y `.vscode/launch.json`).
   - *Ventajas:* Reduce el número de archivos tocados en un solo ADR.
   - *Desventajas:* Si se omite el kit de demo, la inspección visual queda ad hoc sin cobertura sistemática de los 7 lenguajes ni de interacciones específicas (`selectionHighlight`, búsqueda, `@deprecated`, diffs); si se pospone el empaquetado, no se valida tempranamente la instalación real del `.vsix` ni la ausencia de fugas en el paquete.
3. **Empaquetado ZIP/VSIX artesanal sin `@vscode/vsce`:**
   - *Descripción:* Escribir un script propio en Node.js para generar `extension.vsixmanifest`, `[Content_Types].xml` y comprimir el `.vsix`.
   - *Ventajas:* Evita instalar `@vscode/vsce` en `devDependencies`.
   - *Desventajas:* Reimplementa el estándar OPC/VSIX sujeto a cambios del VS Code Marketplace y pierde las validaciones oficiales de manifiesto y secretos integradas en `@vscode/vsce`.

### 3. Criterios de elección
1. **Integridad y aislamiento *fail-closed* del `.vsix`:** El paquete distribuible no debe contener código fuente (`src/`), pruebas (`tests/`), documentación interna (`docs/`), muestras (`demo/`), scripts de desarrollo, dependencias ni archivos ejecutables; cualquier archivo no incluido explícitamente en lista blanca debe quedar excluido por defecto. *Efecto:* exige `.vscodeignore` *deny-by-default* y verificación automatizada del archivo `.vsix` real.
2. **Validación visual temprana y reproducible antes de publicar:** El Responsable debe poder lanzar VS Code sobre un conjunto controlado que ejercite las 3 superficies, los 7 lenguajes prioritarios, contraste interactivo por temperatura, `semanticHighlighting`, itálicas y terminal integrada antes de fijar activos de marketing o publicar. *Efecto:* exige `.vscode/launch.json` y muestras sintéticas reproducibles en `demo/` excluidas del paquete.
3. **Compatibilidad oficial con VS Code Marketplace y cero runtime:** El `.vsix` debe generarse con la herramienta oficial del ecosistema para garantizar compatibilidad de esquema y empaquetado, manteniendo cero `dependencies` y cero puntos de entrada ejecutables (`main`, `browser`, `activationEvents`). *Efecto:* selecciona `@vscode/vsce` como `devDependency` invocada con `--no-dependencies`.
4. **Gobernanza SSOT, no-deriva y protección contra publicación accidental:** Se mantiene `private: true` para impedir `npm publish` accidental al registro npm, `vscode:prepublish` regenera el tema antes de empaquetar verificando consistencia con `src/`, y no se introducen literales hexadecimales fuera de `src/palette/`. *Efecto:* preserva las invariantes de `ADR-001`..`ADR-004` hasta la publicación manual del Responsable.

### 4. Decisión
Se adopta la **Alternativa 1**: empaquetado oficial limpio mediante `@vscode/vsce` (`--no-dependencies`) con `.vscodeignore` *deny-by-default*, manifiesto declarativo en `package.json`, documentación y licencia base, más configuración de Extension Development Host (`F5`) y kit de demo visual local (`demo/`) excluidos del `.vsix`, quedando abierta la compuerta de validación visual del Responsable antes de generar capturas finales, icono y publicar manualmente en el Marketplace.

### 5. Sustento
- Frente al **criterio 1**, `.vscodeignore` basado en `**` con exclusiones negadas explícitas (`!`) impide fugas ante cualquier archivo futuro agregado al repositorio, y las pruebas sobre el `.vsix` real verifican la ausencia de rutas prohibidas o ejecutables.
- Frente al **criterio 2**, `.vscode/launch.json` apuntando a `demo/` permite abrir con `F5` los 7 lenguajes prioritarios, casos de selección vs. búsqueda, diffs y terminal Oh My Posh sin contaminar el paquete distribuible ni el código fuente.
- Frente al **criterio 3**, `@vscode/vsce` produce manifiestos VSIX conformes al VS Code Marketplace mientras `package.json` conserva cero `dependencies` de runtime y cero código ejecutable dentro de `extension/`.
- Frente al **criterio 4**, `private: true` protege contra publicación en npm, `vscode:prepublish` ejecuta `npm run build` asegurando sincronía con la paleta única, y la omisión deliberada de icono/capturas definitivas evita retrabajo antes de la aprobación visual del Responsable.

### 6. Consecuencias, riesgos y seguridad
#### 6.1 Consecuencias y riesgos aceptados
- Añadir `@vscode/vsce` incrementa el número de `devDependencies` en `package-lock.json` y el tiempo de `npm ci` en CI; se mitiga fijando versiones en el lockfile, ejecutando `npm audit --audit-level=high` en cada verificación y usando `--no-dependencies` al empaquetar.
- El `.vsix` generado en esta etapa incluye `README.md`, `CHANGELOG.md` y `LICENSE` base pero difiere el icono y las capturas definitivas del Marketplace hasta superar la revisión visual en vivo del Responsable (eventualmente complementada por un `ADR-006` de ajuste fino si hiciera falta).

#### 6.2 Seguridad
- Datos que se tocan y su clasificación: públicos únicamente (manifiesto de extensión, tema JSON compilado, licencia, documentación pública y muestras de código sintéticas en `demo/`). Cero datos personales, cero credenciales y cero tokens PAT en el repositorio o artefactos.
- Superficie expuesta: cadena de suministro de desarrollo/CI (`@vscode/vsce` en `devDependencies`) y archivo `.vsix` empaquetado. Sin superficie en ejecución, puertos ni interfaces de red en runtime (`No aplica` DAST).
- Amenazas relevantes (STRIDE) y mitigación → criterio que la verifica:

| Amenaza | Categoría | Mitigación | Verificación (SAST / Prueba / DAST) | Criterio |
|---|---|---|---|---|
| Fuga de código fuente, pruebas, `demo/`, configuraciones locales (`.vscode/`, `.env`) o docs internos dentro del `.vsix` | Information Disclosure | `.vscodeignore` estricto *deny-by-default* (`**` + lista blanca explícita de 5 archivos) y validación de listado y ZIP real | Prueba negativa en Vitest sobre `vsce ls` y entradas del `.vsix` | `CA-SEC-1` |
| Inclusión de código ejecutable, `node_modules/` o `dependencies` de runtime en el manifiesto o `.vsix` | Tampering / Elevation of Privilege | `dependencies`, `main`, `browser` y `activationEvents` prohibidos en `package.json`; empaquetado con `--no-dependencies` y cero extensiones ejecutables en `.vsix` | Prueba negativa en Vitest sobre `package.json` y extensiones de archivos en `.vsix` | `CA-SEC-2` |
| Compromiso o vulnerabilidad crítica en `@vscode/vsce` o sus transitivas (cadena de suministro) | Tampering | Versión pre-validada fijada en `package-lock.json`, instalación vía `npm ci`, licencia MIT verificada y auditoría SCA obligatoria | `npm audit --audit-level=high` en `scripts/verify.ps1` y CI | `CA-SEC-3` |
| Confusión de identidad/marca (*spoofing*) o `npm publish` accidental del paquete | Spoofing / Tampering | Mantener `"private": true`, `name: "zed-carbon-theme"`, `displayName: "Zed Carbon Theme"` y `publisher: "JohaoAndree"` alineados entre `package.json` y `ThemeDocument` | Prueba de contrato sobre `package.json` en Vitest | `CA-SEC-4` |

---
## PARTE B — ESPECIFICACIÓN DE IMPLEMENTACIÓN (compresor de contexto para el agente)

### 7. Alcance y fuera de alcance
- **Reglas transversales aplicables (de cumplimiento obligatorio):**
  - Identificadores en inglés; documentación, JSDoc y comentarios en español sin tildes. Archivos y directorios en `kebab-case` (salvo nombres estándar del ecosistema como `README.md`, `CHANGELOG.md`, `LICENSE`, `CHECKLIST-VISUAL.md` o carpetas `demo/`).
  - Cero literales hexadecimales (`#RRGGBB` / `#RRGGBBAA`) en cualquier `.ts` fuera de `src/palette/` (incluyendo `tests/` — validado por `tests/theme-generator-boundaries.test.ts`), y tampoco en `package.json` (prohibido usar `galleryBanner.color`).
  - Cero modificación manual de `themes/zed-carbon-color-theme.json`; cero uso de `any`, aserciones evasivas (`as unknown as ...`) o supresiones (`eslint-disable`, `@ts-ignore`, `@ts-expect-error`).
  - Funciones auxiliares en pruebas con responsabilidad única, JSDoc en español sin tildes y tamaño acotado (`<= 40` líneas).
  - Encoding `UTF-8` y saltos de línea `LF` en todos los archivos de texto.
  - Los commits respetan atomicidad por unidad lógica y separan código/pruebas de la actualización del Registro (§10).
- **Incluye:**
  1. Manifiesto de extensión declarativo en `package.json` (`name: "zed-carbon-theme"`, `displayName: "Zed Carbon Theme"`, `publisher: "JohaoAndree"`, `engines.vscode: "^1.90.0"`, `categories: ["Themes"]`, `contributes.themes`, `private: true`, scripts `vscode:prepublish` y `package`) y registro de `@vscode/vsce` en `devDependencies` + `package-lock.json`.
  2. `.vscodeignore` con estrategia *deny-by-default* (lista blanca de los 5 archivos permitidos en el `.vsix`).
  3. Documentación y licencia base de distribución: `LICENSE` (MIT), `CHANGELOG.md` y `README.md`.
  4. Configuración de previsualización en Extension Development Host (`.vscode/launch.json` y excepción correspondiente en `.gitignore`), más exclusión de `demo/**` en `eslint.config.mjs`.
  5. Kit de demo visual local en `demo/`: 7 archivos de muestra sintéticos (Python, Markdown, PowerShell, JSON, YAML, TypeScript y Diff) y `demo/CHECKLIST-VISUAL.md` para guiar la revisión visual del Responsable (todo `demo/` excluido del `.vsix`).
  6. Suite de pruebas `tests/vsix-packaging.test.ts` con lector puro de entradas ZIP sobre `Buffer` y verificación real de `vsce ls` y `vsce package --no-dependencies` en directorio temporal.
- **NO incluye (YAGNI estricto — prohibido construir o agregar):**
  - Publicación automatizada (`vsce publish`), manejo de PATs o workflows de release en `.github/workflows/`.
  - Cambios en `src/palette/`, `src/theme/`, `src/cli/` o en los colores/reglas de `themes/zed-carbon-color-theme.json`.
  - Icono gráfico (`.png`/`.svg`), capturas de pantalla finales o `galleryBanner` con códigos hexadecimales.
  - Dependencias externas para leer archivos ZIP (p. ej. `yauzl`, `adm-zip`, `jszip`).
  - `dependencies` de runtime, `main`, `browser`, `activationEvents` o código ejecutable dentro de la extensión.
- **Dependencias autorizadas (pre-validadas en vivo en el registro npm el 17-12-2026):**
  - `@vscode/vsce@4.1.1` (registro oficial npm, solo en `devDependencies`, licencia `MIT`, `engines.node: ">= 22"` compatible con `>= 22.13.0` y CI Node 22 LTS, sin `peerDependencies` ni aviso de deprecación; debe mantener `npm audit --audit-level=high` en verde tras `npm install`).
  - (E-3) Transitivas de `@vscode/vsce@4.1.1` aceptadas por el Responsable como herramienta de desarrollo, sin llegar al `.vsix`: `@vscode/vsce-sign@2.1.1` y sus binarios por plataforma (licencia propietaria de Microsoft y `postinstall` que copia o descarga un binario desde npm), y paquetes con licencias `Artistic-2.0`, `BlueOak-1.0.0` y `0BSD`.
  - Dependencias de runtime (`dependencies`): **ninguna** (`dependencies` ausente en `package.json`).

### 8. Pasos de implementación
1. **Paso 1 — Manifiesto declarativo, `@vscode/vsce`, `.vscodeignore` y documentación base del paquete:**
   - Crear / modificar: `package.json`, `package-lock.json`, `.vscodeignore`, `LICENSE`, `CHANGELOG.md`, `README.md`
   - Referencia (solo lectura): `src/theme/theme-document.ts`, `src/cli/build-theme.ts`, `.gitattributes`, `.gitignore`
   - Cambios / Contratos mínimos:
     - Instalar `@vscode/vsce@4.1.1` como `devDependency` exacta (`npm install --save-dev --save-exact @vscode/vsce@4.1.1`) actualizando `package-lock.json` y verificar de inmediato que `npm audit --audit-level=high` termina sin hallazgos.
     - Completar `package.json` manteniendo `"private": true`, `"type": "module"`, `"engines": { "node": ">=22.13.0", "vscode": "^1.90.0" }`, sin `"dependencies"`, `"main"`, `"browser"`, `"activationEvents"` ni `"galleryBanner"`, con:
       - `"name": "zed-carbon-theme"`
       - `"displayName": "Zed Carbon Theme"`
       - `"description": "Neutral carbon dark theme for VS Code with WCAG 2.1 verified contrast and TrueColor terminal prompt harmony."`
       - `"version": "0.1.0"`
       - `"publisher": "JohaoAndree"`
       - `"license": "MIT"`
       - `"repository": { "type": "git", "url": "https://github.com/JohaoAndree/Zed_Theme.git" }`
       - `"categories": ["Themes"]`
       - `"keywords": ["theme", "dark theme", "carbon", "zed", "neutral", "wcag"]`
       - `"contributes": { "themes": [{ "id": "zed-carbon-theme", "label": "Zed Carbon Theme", "uiTheme": "vs-dark", "path": "./themes/zed-carbon-color-theme.json" }] }`
       - `"scripts"` conservando `build`, `typecheck`, `lint`, `test` y agregando `"vscode:prepublish": "npm run build"` y `"package": "vsce package --no-dependencies"`.
     - Crear `.vscodeignore` con lista blanca *deny-by-default* (saltos `LF`):
       ```gitignore
       **
       !package.json
       !README.md
       !CHANGELOG.md
       !LICENSE
       !themes/
       !themes/zed-carbon-color-theme.json
       ```
     - Crear `LICENSE` con texto estándar de licencia MIT (`Copyright (c) 2026 JohaoAndree`).
     - Crear `CHANGELOG.md` en inglés (para mayor visibilidad en el VS Code Marketplace) documentando la versión `0.1.0` (lanzamiento inicial para validación local y preparación de Marketplace, sin inventar características inexistentes).
     - Reemplazar el placeholder actual de `README.md` con documentación real en inglés (para mayor visibilidad en el VS Code Marketplace): descripción del tema, jerarquía de 3 superficies en carbón neutro, esquema de colores e interacciones por temperatura, lenguajes prioritarios cubiertos, estilo `italic` en comentarios/keywords/parámetros, instrucciones de instalación local mediante `.vsix` (`code --install-extension ...`) y sección de desarrollo/compilación (`npm run build`, `npm test`, `npm run package`), sin enlaces rotos ni imágenes inexistentes.
   - Unidades de commit esperadas:
     1. `chore(adr-005): configurar manifiesto de extension y @vscode/vsce` (`package.json`, `package-lock.json`, `.vscodeignore`)
     2. `docs(adr-005): agregar licencia, changelog y readme de la extension` (`LICENSE`, `CHANGELOG.md`, `README.md`)
     3. `docs(adr-005): registrar avance del paso 1` (sección 10 de este ADR)
   - Cubre: `CA-1`, `CA-2`, `CA-SEC-3`, `CA-SEC-4`.
   - Verificación del paso: `npm audit --audit-level=high`, `npx vsce ls --no-dependencies` (debe listar exactamente 5 archivos: `CHANGELOG.md`, `LICENSE`, `README.md`, `package.json`, `themes/zed-carbon-color-theme.json`) y `pwsh scripts/verify.ps1`.

2. **Paso 2 — Entorno de previsualización (`F5`) y kit de demo visual de los 7 lenguajes prioritarios:**
   - Crear / modificar: `.gitignore`, `.vscode/launch.json`, `eslint.config.mjs`, `demo/python-sample.py`, `demo/markdown-sample.md`, `demo/powershell-sample.ps1`, `demo/json-sample.json`, `demo/yaml-sample.yaml`, `demo/typescript-sample.ts`, `demo/diff-sample.diff`, `demo/CHECKLIST-VISUAL.md`
   - Referencia (solo lectura): `docs/adrs/adr-003-workbench-interaccion-y-terminal.md`, `docs/adrs/adr-004-sintaxis-textmate-y-resaltado-semantico.md`
   - Cambios / Contratos mínimos:
     - En `.gitignore`, bajo la sección `.vscode/*`, agregar `!.vscode/launch.json` para versionar el lanzador de Extension Development Host sin exponer configuraciones personales locales.
     - Crear `.vscode/launch.json` con configuración estándar `extensionHost` (`name: "Previsualizar Zed Carbon Theme"`, `type: "extensionHost"`, `request: "launch"`, `args: ["--extensionDevelopmentPath=${workspaceFolder}", "${workspaceFolder}/demo"]`) para que al pulsar `F5` en VS Code se abra directamente la carpeta `demo/` con el tema activo en desarrollo.
     - En `eslint.config.mjs`, agregar `'demo/**'` al arreglo `ignores` del primer objeto de configuración para que los archivos sintéticos de ejemplo (como `demo/typescript-sample.ts`) no sean rechazados por reglas de linter ni afecten al código fuente de producción.
     - Crear en `demo/` 7 muestras sintéticas limpias (cero datos reales, personales, rutas privadas o secretos) que permitan evaluar visualmente en vivo cada regla de `ADR-003` y `ADR-004`:
       - `demo/python-sample.py`: comentarios, docstrings, decoradores, clases/tipos, funciones, parámetros, keywords (`def`, `class`, `async`, `return`, `if`), constantes/números, strings y f-strings, y un identificador repetido varias veces para probar selección activa vs. `selectionHighlight` vs. búsqueda (`Ctrl+F`).
       - `demo/markdown-sample.md`: encabezados H1-H3, texto enfatizado/negrita, enlaces, citas, bloques de código cercados y listas.
       - `demo/powershell-sample.ps1`: comentarios, `[CmdletBinding()]`, `param(...)`, cmdlets (`Get-ChildItem`, `Write-Output`), flags/parámetros (`-Path`, `-ErrorAction`), variables, operadores, números y strings interpolados.
       - `demo/json-sample.json`: objetos anidados, claves de propiedad, strings, números, booleanos y `null`.
       - `demo/yaml-sample.yaml`: comentarios, claves jerárquicas, listas, strings multilínea/simples, números y booleanos.
       - `demo/typescript-sample.ts`: interfaces, clases, enums, funciones genéricas, parámetros, variables `readonly` / constantes, símbolo marcado con JSDoc `@deprecated` (para observar `strikethrough` en semantic highlighting), llamadas a métodos e identificadores repetidos para probar selección/búsqueda.
       - `demo/diff-sample.diff`: encabezado de diff unificado (`diff --git`, `index`, `---`, `+++`), encabezados de hunk (`@@ ... @@`), líneas de contexto, inserciones (`+`) y eliminaciones (`-`).
     - Crear `demo/CHECKLIST-VISUAL.md` detallando paso a paso cómo lanzar la demo (`F5` o `npm run package` + `code --install-extension`) y qué aspectos visuales validar (jerarquía de 3 superficies carbón neutro, ausencia total de morado, selección azul cielo vs. borde nítido en `selectionHighlight` vs. búsqueda ámbar/naranja, diffs en doble intensidad, `italic` en comentarios/keywords/parámetros, terminal Nivel 0 con prompt Oh My Posh).
   - Unidades de commit esperadas:
     1. `chore(adr-005): habilitar extension host e ignorar demo en eslint` (`.gitignore`, `.vscode/launch.json`, `eslint.config.mjs`)
     2. `docs(adr-005): agregar muestras de demo visual y checklist de inspeccion` (`demo/**`)
     3. `docs(adr-005): registrar avance del paso 2` (sección 10 de este ADR)
   - Cubre: `CA-3`, `CA-4`.
   - Verificación del paso: `npx vsce ls --no-dependencies` (confirmando que no aparece ningún archivo de `demo/` ni `.vscode/launch.json`), `npm run lint` y `pwsh scripts/verify.ps1`.

3. **Paso 3 — Suite automatizada de verificación de manifiesto, demo y empaquetado `.vsix` real:**
   - Crear / modificar: `tests/vsix-packaging.test.ts`, `vitest.config.ts` (E-2)
   - Referencia (solo lectura): `package.json`, `.vscodeignore`, `.vscode/launch.json`, `src/theme/theme-document.ts`, `src/cli/build-theme.ts`, `tests/theme-generator.test.ts`, `tests/theme-generator-boundaries.test.ts`
   - Cambios / Contratos mínimos:
     - Escribir `tests/vsix-packaging.test.ts` sin literales hexadecimales (`#RRGGBB` / `#RRGGBBAA`), sin `any`, sin supresiones y con JSDoc en español sin tildes.
     - Invocar el binario local de `@vscode/vsce` de forma determinista y sin shell (`shell: false` implícito) usando `execFileSync(process.execPath, [vsceEntryPath, ...args], { cwd: REPO_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })`, donde `vsceEntryPath` apunta a `path.join(REPO_ROOT, 'node_modules', '@vscode', 'vsce', 'vsce')`.
     - Implementar una función pura acotada `listZipEntryPaths(zipBytes: Buffer): string[]` (sin dependencias externas) que localice el registro *End of Central Directory* (firma `0x06054b50`), recorra los encabezados del *Central Directory* (firma `0x02014b50`) y devuelva la lista normalizada de rutas contenidas en el `.vsix`, lanzando `Error` explícito si el buffer no corresponde a un archivo ZIP válido.
     - Ejecutar el empaquetado real (`vsce package --no-dependencies --out <tempDir>/zed-carbon-theme.vsix`) dentro de un directorio temporal (`mkdtempSync(path.join(os.tmpdir(), 'zed-carbon-vsix-'))`), limpiando siempre el directorio temporal en bloque `finally` (sin dejar `.vsix` en la raíz del repositorio) y especificando timeout de `30_000` ms en el caso `it(...)` correspondiente.
     - Cubrir explícitamente los criterios `CA-1`, `CA-2`, `CA-3`, `CA-4`, `CA-5`, `CA-SEC-1`, `CA-SEC-2` y `CA-SEC-4` (incluyendo casos negativos: ausencia de archivos prohibidos y ejecutables tanto en `vsce ls` como en el `.vsix` real, y ausencia de `dependencies`/`main`/`browser`/`activationEvents`/hexadecimales en `package.json`).
     - (E-2) En `vitest.config.ts`, agregar `fileParallelism: false` para ejecutar los archivos de prueba en serie: `vsce package` ejecuta `vscode:prepublish` y reescribe `themes/` mientras otros archivos de prueba lo leen.
   - Unidades de commit esperadas:
     1. `test(adr-005): agregar pruebas de manifiesto, demo y empaquetado vsix` (`tests/vsix-packaging.test.ts`)
     2. `chore(adr-005): serializar archivos de prueba en vitest para evitar carrera` (`vitest.config.ts`, E-2)
     3. `docs(adr-005): registrar avance del paso 3` (sección 10 de este ADR)
   - Cubre: `CA-1`, `CA-2`, `CA-3`, `CA-4`, `CA-5`, `CA-SEC-1`, `CA-SEC-2`, `CA-SEC-4`.
   - Verificación del paso: `npm test`, `pwsh scripts/verify.ps1` y comprobar con `git status --short` que no quedan artefactos `.vsix` ni archivos temporales en el árbol de trabajo.

### 9. Criterios de aceptación
- `CA-1`: `package.json` declara `name: "zed-carbon-theme"`, `displayName: "Zed Carbon Theme"` (igual a `THEME_DISPLAY_NAME`), `publisher: "JohaoAndree"`, `license: "MIT"`, `engines.vscode: "^1.90.0"`, `categories: ["Themes"]`, `contributes.themes` apuntando a `./themes/zed-carbon-color-theme.json` (`uiTheme: "vs-dark"`), y scripts `vscode:prepublish` y `package`. Verificación: prueba `CA-1` en `tests/vsix-packaging.test.ts`.
- `CA-2`: `.vscodeignore` comienza con la regla de denegación global `**` y `vsce ls --no-dependencies` devuelve exactamente los 5 archivos permitidos (`CHANGELOG.md`, `LICENSE`, `README.md`, `package.json`, `themes/zed-carbon-color-theme.json`). Verificación: `npx vsce ls --no-dependencies` y prueba `CA-2` en `tests/vsix-packaging.test.ts`.
- `CA-3`: `.gitignore` permite versionar `.vscode/launch.json`, y `.vscode/launch.json` define una configuración válida `extensionHost` que lanza `${workspaceFolder}/demo` con `--extensionDevelopmentPath=${workspaceFolder}`. Verificación: prueba `CA-3` en `tests/vsix-packaging.test.ts`.
- `CA-4`: Existen los 7 archivos de muestra en `demo/` (`python-sample.py`, `markdown-sample.md`, `powershell-sample.ps1`, `json-sample.json`, `yaml-sample.yaml`, `typescript-sample.ts`, `diff-sample.diff`) más `demo/CHECKLIST-VISUAL.md` con contenido no vacío, `eslint.config.mjs` ignora `demo/**`, y `npm run lint` pasa sin errores ni advertencias sobre `demo/`. Verificación: `npm run lint` y prueba `CA-4` en `tests/vsix-packaging.test.ts`.
- `CA-5`: Ejecutar `vsce package --no-dependencies --out <tempDir>/zed-carbon-theme.vsix` produce un archivo ZIP válido que contiene únicamente los metadatos VSIX (`[Content_Types].xml`, `extension.vsixmanifest`) y exactamente los 5 archivos permitidos bajo `extension/`, con los nombres que normaliza `@vscode/vsce@4.1.1` (`extension/LICENSE.txt`, `extension/changelog.md`, `extension/package.json`, `extension/readme.md`, `extension/themes/zed-carbon-color-theme.json`), sin generar deriva en `themes/` ni dejar `.vsix` residuales en el repositorio. Verificación: prueba `CA-5` en `tests/vsix-packaging.test.ts` y `pwsh scripts/verify.ps1`.
- `CA-SEC-1`: Caso negativo — ni `vsce ls --no-dependencies` ni las entradas del archivo `.vsix` empaquetado contienen rutas bajo `src/`, `tests/`, `docs/`, `demo/`, `scripts/`, `dist/`, `node_modules/`, `.git/`, `.vscode/`, `.github/`, ni archivos `.env*`, `AGENTS.md`, `package-lock.json`, `eslint.config.mjs`, `tsconfig*.json` o `vitest.config.ts`. Verificación: prueba `CA-SEC-1` en `tests/vsix-packaging.test.ts`.
- `CA-SEC-2`: Caso negativo — `package.json` no declara `dependencies`, `main`, `browser`, `activationEvents` ni literales hexadecimales, y el archivo `.vsix` no incluye ningún archivo con extensión ejecutable o fuente (`.js`, `.mjs`, `.cjs`, `.ts`, `.ps1`, `.sh`, `.cmd`, `.bat`). Verificación: prueba `CA-SEC-2` en `tests/vsix-packaging.test.ts`.
- `CA-SEC-3`: `@vscode/vsce@4.1.1` queda fijado en `package-lock.json` con licencia MIT verificada y `npm audit --audit-level=high` pasa con cero vulnerabilidades altas o críticas. Verificación: `npm audit --audit-level=high` dentro de `pwsh scripts/verify.ps1`.
- `CA-SEC-4`: `package.json` mantiene `"private": true`, `name: "zed-carbon-theme"`, `displayName: "Zed Carbon Theme"` y `publisher: "JohaoAndree"`, previniendo *spoofing* y `npm publish` accidental. Verificación: prueba `CA-SEC-4` en `tests/vsix-packaging.test.ts`.

### 10. Registro de cambios de la Parte B
<!-- Solo Implementación. Una fila al cerrar cada paso (en commit separado docs(<id>): registrar avance del paso N), listando los commits atómicos del paso. -->
| Fecha | Paso | Commits | Archivos afectados | Cambio / Implementación | Resultado / Validación |
|---|---|---|---|---|---|
| 2026-12-17 | 1 | `d11b38f`, `661c65c` | `package.json`, `package-lock.json`, `.vscodeignore`, `LICENSE`, `CHANGELOG.md`, `README.md` | Manifiesto declarativo de extension, `@vscode/vsce@4.1.1`, `.vscodeignore` deny-by-default y documentacion base (`LICENSE`, `CHANGELOG.md`, `README.md`) | `npx vsce ls --no-dependencies` (5 archivos), `npm audit --audit-level=high` (0 high/critical) y `pwsh scripts/verify.ps1` OK |
| 2026-12-17 | 2 | `503432d`, `dc33a49` | `.gitignore`, `.vscode/launch.json`, `eslint.config.mjs`, `demo/**` | Lanzador `F5` Extension Development Host, exclusion `demo/**` en ESLint, 7 muestras sinteticas y `demo/CHECKLIST-VISUAL.md` | `npx vsce ls --no-dependencies` (sin `demo/` ni `.vscode/`), `npm run lint` y `pwsh scripts/verify.ps1` OK |
| 2026-12-17 | 3 | `4446eb0` | `tests/vsix-packaging.test.ts` | Suite automatizada de manifiesto, demo, lector puro ZIP y empaquetado `.vsix` real con validacion negativa (`CA-1`..`CA-5`, `CA-SEC-1`, `CA-SEC-2`, `CA-SEC-4`) | `pwsh scripts/verify.ps1` OK (8 archivos, 44 pruebas, 0 fugas, 0 deriva) |
| 2026-12-17 | r1 (correccion) | `571144f`, `4a9319f`, `c8b4402`, `2b98774` | `README.md`, `CHANGELOG.md`, `demo/**`, `tests/vsix-packaging.test.ts`, `vitest.config.ts` | Correcciones `REV-1`..`REV-4` y `REV-6`: jerarquia de 3 superficies, demo/checklist en espanol sin tildes, JSDoc/constantes ZIP/empaquetado unico y serializacion Vitest | `pwsh scripts/verify.ps1` OK (8 archivos, 44 pruebas, 0 fugas, 0 deriva) |

### 11. Enmiendas
<!-- Menores: Auditoría. Mayores: Arquitectura. Solo rigen en estado Aprobada; el estado lo cambia el Responsable. La Parte A nunca se enmienda: se reemplaza con un nuevo ADR. -->
| ID | Fecha | Clase | Secciones | Cambio y motivo | Autor (rol / modelo) | Estado |
|---|---|---|---|---|---|---|
| E-1 | 17-12-2026 | Menor | §9 (`CA-5`) | Enumerar los nombres exactos de las 5 entradas bajo `extension/`. Motivo: `@vscode/vsce@4.1.1` renombra `LICENSE` a `LICENSE.txt` y pasa a minusculas `README.md` y `CHANGELOG.md` dentro del `.vsix`; leido literalmente, `CA-5` contradice la salida de la herramienta elegida en §4. No cambia el conjunto de archivos ni relaja la exactitud. | Auditoría / Claude Opus 5.5 | Aprobada |
| E-2 | 17-12-2026 | Menor | §8 (paso 3) | Incluir `vitest.config.ts` con `fileParallelism: false`. Motivo: `vsce package` reescribe `themes/` mientras otros archivos de prueba lo leen en paralelo (REV-6 de r1). Autorizado por el Responsable antes del commit `2b98774` y registrado en la ronda r2 de Auditoría a su pedido. | Auditoría / Claude Opus 5.5 | Aprobada |
| E-3 | 17-12-2026 | Menor | §7 (dependencias autorizadas) | Registrar la aceptación de las licencias transitivas de `@vscode/vsce@4.1.1` fuera de la lista de AGENTS.md (REV-7 de r1). Autorizado por el Responsable en la ronda r2 de Auditoría, a su pedido. No agrega dependencias ni cambia el lockfile. | Auditoría / Claude Opus 5.5 | Aprobada |
