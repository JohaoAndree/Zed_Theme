# ADR-008: Preparación final para publicación en VS Code Marketplace

- Estado: Accepted (aprobado el 22-12-2026)
- Etapa: E1
- Riesgo: Medio
- Depende de: ADR-007
- Referencias:
  - Visual Studio Code — Extension Manifest (`package.json`, `icon`, `galleryBanner`, `keywords`, `qna`, `homepage`, `bugs`): https://code.visualstudio.com/api/references/extension-manifest
  - Visual Studio Code — Publishing Extensions (`@vscode/vsce`, resolución automática de imágenes en `README.md`, restricciones HTTPS y no-SVG): https://code.visualstudio.com/api/working-with-extensions/publishing-extension
  - W3C / ISO/IEC 15948 — Portable Network Graphics (PNG) Specification (Second Edition, chunks `IHDR`/`IDAT`/`IEND` y CRC32): https://www.w3.org/TR/PNG/
  - W3C — Web Content Accessibility Guidelines (WCAG) 2.1 (1.4.3 Contrast Minimum): https://www.w3.org/TR/WCAG21/
- Entregas: p1 (pasos 1-3), p2 (paso 4)
- Walkthrough: docs/walkthroughs/adr-008-p1.md, docs/walkthroughs/adr-008-p2.md

---
## PARTE A — DECISIÓN (congelada al aceptar)

### 1. Contexto
Con `ADR-001` a `ADR-007` implementados y verificados visualmente, **Zed Carbon Theme** cuenta con su identidad visual definitiva (negro absoluto `#000000` en el editor, marco carbón neutro `#0a0a0a`, capas elevadas `#141414`, 4 acentos calibrados `#ffe600` / `#f2c94c` / `#3fa9cc` / `#56d4ff`, rojo/verde unificados `#ff5252` / `#00e676`, terminal integrada armonizada con Oh My Posh y cobertura de 87 reglas TextMate + 37 tokens semánticos sobre 19+ lenguajes) y un paquete `.vsix` funcional (`0.1.0`).

Sin embargo, el estado actual de distribución no refleja la calidad ni la identidad final del tema para una publicación `1.0.0` en el VS Code Marketplace y en GitHub:
1. **`README.md` y `CHANGELOG.md` están desactualizados:** aún describen la paleta inicial de `ADR-005` (selección azul cielo, búsqueda ámbar/naranja, itálicas en keywords/parámetros y solo 7 lenguajes), carecen de capturas reales del editor y no comunican la propuesta de valor real (carbón puro, amarillo atardecer, foco instantáneo en elementos activos, colores vívidos sin saturar la vista, mejora de UI/UX y recomendación de Luz Nocturna al 50%).
2. **Faltan activos visuales y metadatos de escaparate del Marketplace:** `package.json` continúa en versión `0.1.0` sin `icon` PNG (`>= 128×128 px`, sin SVG), sin `galleryBanner` oscuro acorde al carbón neutro del tema, sin `homepage`/`bugs`/`qna` y con una `description` y lista de `keywords` pensadas para validación local.
3. **Captura realista vs. aislamiento del agente de Implementación:** el agente de Implementación opera en un entorno de terminal sin control fiable del GUI de VS Code del Responsable (ni de su tipografía local, prompts Oh My Posh o interacciones simultáneas de selección + `Ctrl+F` + Diff). Intentar automatizar capturas de escritorio frágiles o renderizar maquetas HTML sintéticas degradaría la autenticidad visual de las capturas publicadas.
4. **Falta una guía operativa y texto definitivo para GitHub:** el Responsable ejecuta manualmente la actualización del campo `About` / `Topics` de GitHub (prohibido mutar configuración del repo vía agente) y la publicación con `@vscode/vsce` mediante PAT fuera del repositorio.

### 2. Alternativas
1. **Preparación release `1.0.0` en dos entregas (`p1`/`p2`) con icono PNG determinista en Node puro, `galleryBanner` validado contra `SemanticPalette`, 4 capturas reales guiadas del Responsable y documentación orientada al usuario:**
   - *Descripción:* Dividir la ejecución en dos entregas limpias. En `p1` (Pasos 1–3), Implementación construye un generador determinista sin dependencias nuevas (`src/theme/extension-icon.ts` + `src/cli/build-icon.ts` con `node:zlib`) que produce `images/icon.png` (`256×256` px) usando exclusivamente colores de `SemanticPalette`; actualiza `package.json` a `1.0.0` con `icon`, `galleryBanner` (`#0a0a0a` validado contra `level0Frame`), `description` y `keywords` enfocados al usuario; actualiza `.vscodeignore` (*deny-by-default*, 6 archivos exactos incluyendo `images/icon.png` pero excluyendo `images/screenshots/`); redacta `README.md` y `CHANGELOG.md` en inglés con estilo preciso y conciso (incluyendo la nota de Luz Nocturna al 50%); y crea el guion exacto de las 4 capturas (`demo/GUIA-CAPTURAS.md`) más la guía operativa de publicación y texto `About` de GitHub (`docs/guides/publicacion-marketplace.md`). Tras la pausa entre entregas donde el Responsable guarda las 4 capturas reales en `images/screenshots/`, en `p2` (Paso 4) Implementación integra las 4 capturas en `README.md` y verifica en pruebas automatizadas su validez PNG, su exclusión del `.vsix` y la reescritura automática a HTTPS por `@vscode/vsce`.
   - *Ventajas:* Capturas 100% auténticas del entorno real de VS Code (sin dependencias GUI ni maquetas falsas), cero dependencias nuevas en `package.json`, icono determinista e idempotente sin deriva ligado a la paleta SSOT, `.vsix` liviano (las capturas se sirven por HTTPS vía GitHub raw desde el `README.md` reescrito por `@vscode/vsce`), cero enlaces rotos en `p1` ni en `p2`, y publicación manual segura con guía paso a paso.
   - *Desventajas:* Requiere una pausa operativa breve del Responsable entre `p1` y `p2` para capturar 4 pantallas reales siguiendo `demo/GUIA-CAPTURAS.md`, y exige que el repositorio de GitHub sea público antes de `vsce publish` para que las URLs `raw` de las capturas resuelvan en el Marketplace.
2. **Entrega única con capturas automatizadas o renderizadas sintéticamente por el agente de Implementación:**
   - *Descripción:* Autorizar herramientas externas (p. ej. Playwright + Electron/VS Code o maquetas HTML) para que Implementación genere las 4 capturas sin intervención del Responsable.
   - *Ventajas:* Completa todo en una sola rama sin pausa humana.
   - *Desventajas:* Introduce dependencias pesadas de automatización o capturas sintéticas que no reproducen el workbench real de VS Code ni Oh My Posh; alta fragilidad en Windows/sandbox y riesgo de publicar imágenes poco fieles que contradigan la promesa de calidad del tema.
3. **Publicación mínima sin icono personalizado, sin `galleryBanner` y sin capturas en `README.md`:**
   - *Descripción:* Subir únicamente `version: "1.0.0"` y texto actualizado en `README.md` / `package.json`, manteniendo los 5 archivos de `ADR-005`.
   - *Ventajas:* Mínimo esfuerzo de implementación y cero activos binarios.
   - *Desventajas:* En el VS Code Marketplace, un tema de color sin icono, sin banner acorde y sin capturas reales pierde inmediatamente tracción y credibilidad frente a cualquier usuario que evalúa el tema visualmente antes de instalarlo.

### 3. Criterios de elección
1. **Impacto visual auténtico y comunicación orientada al usuario (Marketplace + GitHub):** El escaparate debe captar la atención en segundos con capturas reales del IDE, icono nítido, banner carbón y textos precisos, concisos y sin relleno que transmitan la identidad del tema (carbón real, amarillo atardecer, contraste sin fatiga, identificación rápida de foco/código, colores vívidos, mejora UI/UX y consejo de Luz Nocturna al 50%). *Efecto:* exige 4 capturas reales no redundantes, icono `256×256` PNG, `galleryBanner` oscuro y especificación editorial estricta por sección.
2. **Integridad SSOT, determinismo y cero dependencias nuevas:** El icono PNG y el color de `galleryBanner` deben derivar de `SemanticPalette` sin introducir librerías gráficas de terceros ni valores hexadecimales huérfanos. *Efecto:* favorece renderizado puro sobre `SemanticPalette` + codificación PNG con `node:zlib` y validación de `galleryBanner.color` contra `BASE_SEMANTIC_PALETTE.surfaces.level0Frame` en Vitest.
3. **Empaquetado `.vsix` mínimo y *fail-closed*:** Solo los archivos estrictamente necesarios para VS Code deben entrar en el `.vsix` (incluyendo `images/icon.png` exigido por `IconProcessor` de `@vscode/vsce`, pero excluyendo `images/screenshots/`, `demo/` y `docs/guides/`). *Efecto:* aprovecha la reescritura nativa de imágenes relativas de `README.md` a HTTPS por `@vscode/vsce` y refuerza las pruebas negativas de empaquetado.
4. **Flujo reproducible sin bloqueos de entorno y publicación manual segura:** Ningún paso de Implementación debe depender de automatización GUI frágil ni de credenciales PAT en el repositorio. *Efecto:* separa limpiamente `p1` (código, icono, manifiesto, textos base, guiones) y `p2` (integración y verificación de las 4 capturas reales) y documenta el procedimiento manual de publicación.

### 4. Decisión
Se adopta la **Alternativa 1**: preparar el lanzamiento `1.0.0` en dos entregas (`p1` pasos 1–3, `p2` paso 4), con icono PNG `256×256` generado determinísticamente en Node puro a partir de `SemanticPalette`, `galleryBanner` oscuro (`#0a0a0a`) validado contra SSOT, documentación pública en inglés precisa y orientada al usuario (incluyendo nota de Luz Nocturna al 50%), 4 capturas reales tomadas por el Responsable entre `p1` y `p2` (servidas vía HTTPS en Marketplace sin engrosar el `.vsix`) y guía operativa en español para GitHub y publicación manual con `@vscode/vsce`.

### 5. Sustento
- Frente al **criterio 1**, limitar las capturas a **4 vistas reales complementarias** (hero workbench + foco activo, interacción por temperatura selección vs. búsqueda, Diff doble intensidad + Terminal Nivel 0, y multilenguaje + capas elevadas) evita redundancia y demuestra cada fortaleza prometida en `README.md`, mientras el icono `256×256` y `galleryBanner` `#0a0a0a` dan coherencia total al listado en Marketplace.
- Frente al **criterio 2**, separar `src/theme/extension-icon.ts` (puro, sin `node:*`, sin hexadecimales literales) de `src/cli/build-icon.ts` (borde I/O con `node:zlib` y validación anti-traversal) respeta exactamente las fronteras de ESLint y `AGENTS.md`, elimina dependencias de terceros y garantiza cero deriva byte a byte mediante Vitest.
- Frente al **criterio 3**, `.vscodeignore` mantiene `**` y añade únicamente `!images/` y `!images/icon.png` (6 archivos totales en el `.vsix`), impidiendo que las capturas PNG o guías internas inflen o contaminen el paquete distribuible; `@vscode/vsce` valida y reescribe las 4 rutas relativas de `README.md` a URLs `https://github.com/JohaoAndree/Zed_Theme/raw/...` al empaquetar.
- Frente al **criterio 4**, la partición `p1`/`p2` evita que Implementación quede bloqueada por limitaciones GUI del sandbox y mantiene el control humano sobre GitHub `About`/`Topics`, capturas reales y publicación con PAT.

### 6. Consecuencias, riesgos y seguridad
#### 6.1 Consecuencias y riesgos aceptados
- Al incluir `galleryBanner.color` en `package.json`, se actualiza la regla de `ADR-005` (`CA-SEC-2`) de «cero hexadecimales en `package.json`» a «único hexadecimal permitido en `package.json`: `galleryBanner.color`, obligado a coincidir exactamente con `BASE_SEMANTIC_PALETTE.surfaces.level0Frame`»; cualquier otro literal hexadecimal en `package.json` o en `.ts` fuera de `src/palette/` sigue estrictamente prohibido.
- Las 4 capturas de `README.md` dependen de que el repositorio `JohaoAndree/Zed_Theme` en GitHub sea público y contenga `images/screenshots/01..04-*.png` en `main` al momento de ejecutar `vsce publish`; esto se mitiga mediante un paso explícito en el checklist previo de `docs/guides/publicacion-marketplace.md` y pruebas sobre `extension/readme.md` dentro del `.vsix` en `p2`.
- Existe una pausa humana entre `p1` y `p2` para tomar las 4 capturas; se reduce la fricción mediante `demo/GUIA-CAPTURAS.md` con nombres de archivo, resoluciones y acciones exactas.

#### 6.2 Seguridad
- Datos que se tocan y su clasificación: públicos únicamente (manifiesto de extensión, icono PNG generado desde la paleta, 4 capturas sintéticas sobre `demo/`, documentación pública y guías operativas). Cero datos personales, cero credenciales y cero PAT en el repositorio o artefactos.
- Superficie expuesta: contrato de empaquetado `.vsix` y `.vscodeignore` (inclusión de `images/icon.png` y exclusión de `images/screenshots/` y `docs/guides/`), borde CLI local `src/cli/build-icon.ts` y enlaces de imágenes en `README.md` procesados por `@vscode/vsce`. Sin superficie en ejecución, puertos ni interfaces de red en runtime (`No aplica` DAST: extensión declarativa de tema sin código ejecutable en VS Code).
- Amenazas relevantes (STRIDE) y mitigación → criterio que la verifica:

| Amenaza | Categoría | Mitigación | Verificación (SAST / Prueba / DAST) | Criterio |
|---|---|---|---|---|
| Fuga de capturas pesadas (`images/screenshots/`), guías internas (`docs/guides/`), `demo/`, código fuente o secretos dentro del `.vsix` | Information Disclosure | `.vscodeignore` *deny-by-default* (`**` + lista blanca exacta de 6 archivos incluyendo solo `images/icon.png`) y validación de `vsce ls` y entradas reales del ZIP `.vsix` | Prueba negativa en `tests/vsix-packaging.test.ts` | `CA-SEC-1` |
| Violación de SSOT cromático en `package.json` o inclusión de SVG/imágenes no HTTPS que rompan restricciones de seguridad del Marketplace (XSS/rechazo) | Tampering | Único hex admitido en `package.json`: `galleryBanner.color === BASE_SEMANTIC_PALETTE.surfaces.level0Frame`; icono exclusivamente PNG; prohibidos `<svg>` e imágenes `.svg` no confiables en `README.md`/`CHANGELOG.md`; validación con empaquetado real de `@vscode/vsce` | Pruebas en `tests/vsix-packaging.test.ts` y `tests/extension-icon.test.ts` | `CA-SEC-2` |
| Escritura fuera de directorio permitido (*path traversal*) o extensión arbitraria en el borde CLI `writeExtensionIconFile` | Tampering | Validación *fail-fast* de ruta relativa no vacía con extensión `.png` resuelta estrictamente dentro de `baseDir`, sin crear directorios ni archivos ante rechazo | Prueba negativa en `tests/extension-icon.test.ts` | `CA-SEC-3` |
| Fuga de PAT del Marketplace o `npm publish` accidental del paquete | Information Disclosure / Elevation of Privilege | Mantener `"private": true`, cero scripts/workflows de publicación automática con tokens, guía operativa exigiendo PAT con alcance mínimo `Marketplace -> Manage` fuera del repo, y escaneo `gitleaks` obligatorio | Prueba en `tests/vsix-packaging.test.ts` + `gitleaks` en `pwsh scripts/verify.ps1` | `CA-SEC-4` |

---
## PARTE B — ESPECIFICACIÓN DE IMPLEMENTACIÓN (compresor de contexto para el agente)

### 7. Alcance y fuera de alcance
- **Reglas transversales aplicables (trasladadas del Contexto Maestro — cumplimiento obligatorio):**
  - Identificadores de código en inglés (`camelCase` funciones/variables, `PascalCase` tipos, `UPPER_SNAKE_CASE` constantes, `kebab-case` archivos nuevos). Comentarios y JSDoc en español sin tildes.
  - Idioma de documentación: **inglés** para `README.md`, `CHANGELOG.md`, `package.json` (`description`) y texto `About` de GitHub; **español sin tildes** para `demo/GUIA-CAPTURAS.md`, `docs/guides/publicacion-marketplace.md` y pruebas/JSDoc.
  - Separación de capas estricta (`eslint.config.mjs`): `src/palette/` no importa de `src/theme/` ni `src/cli/` ni `node:*`; `src/theme/` es 100% puro (solo importa de `src/palette/`, prohibido `node:*`, I/O, reloj o aleatoriedad); `src/cli/` concentra el borde I/O (`node:fs`, `node:path`, `node:zlib`, `node:url`).
  - Cero literales hexadecimales (`#RRGGBB` / `#RRGGBBAA`) en cualquier `.ts` fuera de `src/palette/` (incluyendo `src/theme/extension-icon.ts`, `src/cli/build-icon.ts` y `tests/`). En `package.json`, el único hexadecimal permitido es `galleryBanner.color`, que debe igualar `BASE_SEMANTIC_PALETTE.surfaces.level0Frame` (`#0a0a0a`).
  - Cero edición manual de artefactos generados (`themes/zed-carbon-color-theme.json`, `images/icon.png`). Ambos deben generarse deterministamente mediante `npm run build` y permanecer sin deriva.
  - Cero `any`, cero aserciones evasivas (`as unknown as ...`), cero supresiones (`eslint-disable`, `@ts-ignore`, `@ts-expect-error`), funciones `<= 40` líneas, anidamiento `<= 2` niveles, `UTF-8` con `LF` en texto y `*.png binary` según `.gitattributes`.
  - Cero datos reales, personales, rutas privadas o secretos en muestras, capturas, guías ni pruebas.
  - No modificar `scripts/verify.ps1`, `.github/workflows/ci.yml`, `src/palette/semantic-palette.ts`, `src/theme/workbench-colors.ts`, `src/theme/token-colors.ts`, `src/theme/extended-language-token-colors.ts`, `src/theme/semantic-token-colors.ts` ni `themes/zed-carbon-color-theme.json`.
- **Incluye:**
  - **Entrega `p1` (Pasos 1–3):**
    1. Módulo puro `src/theme/extension-icon.ts` y borde CLI `src/cli/build-icon.ts` para generar deterministamente `images/icon.png` (`256×256` px, RGB 8-bit PNG con `node:zlib`), integrados en `npm run build`, más suite `tests/extension-icon.test.ts`.
    2. Actualización release `1.0.0` de `package.json` (`version`, `description`, `icon`, `galleryBanner`, `homepage`, `bugs`, `qna`, `keywords`, `scripts.build`), ajuste de `.vscodeignore` (lista blanca exacta de 6 archivos incluyendo `images/icon.png`), reescritura concisa y orientada al usuario de `README.md` y `CHANGELOG.md` (sin enlaces rotos en `p1`), y actualización de `tests/vsix-packaging.test.ts`.
    3. Guion de captura de las 4 fotos reales (`demo/GUIA-CAPTURAS.md`, excluido del `.vsix`) y guía operativa paso a paso para GitHub (`About`/`Topics`) y publicación manual en VS Code Marketplace (`docs/guides/publicacion-marketplace.md`, excluida del `.vsix`).
  - **Entrega `p2` (Paso 4, tras depositar el Responsable las 4 capturas reales en `images/screenshots/`):**
    4. Integración de las 4 capturas reales en `README.md` (`## Preview`) y validación automatizada en `tests/vsix-packaging.test.ts` (existencia, validez PNG, dimensiones mínimas, peso acotado, exclusión de `images/screenshots/` del `.vsix` y reescritura a URLs `https://github.com/JohaoAndree/Zed_Theme/raw/...` dentro de `extension/readme.md` del `.vsix` real).
- **NO incluye (YAGNI estricto — prohibido construir o agregar):**
  - Nuevas dependencias `npm` (`dependencies` ni `devDependencies`; prohibido instalar `sharp`, `canvas`, `pngjs`, `jimp`, `playwright` o lectores ZIP externos).
  - Publicación automatizada (`vsce publish` en CI, manejo de PATs o workflows de release).
  - Cambios en colores de la paleta, workbench, reglas TextMate o tokens semánticos del tema.
  - Ejecución de `gh repo edit` o mutación del repositorio remoto por el agente (el texto de GitHub `About`/`Topics` se documenta para aplicación manual del Responsable).
  - Variantes de tema, scripts de redimensionado genérico o banderas CLI no solicitadas.
- **Dependencias autorizadas:** ninguna nueva. Se reutilizan exclusivamente las dependencias ya fijadas en `package-lock.json` (`@vscode/vsce@4.1.1` validado en `ADR-005` y módulos nativos de Node.js `>= 22.13.0`: `node:zlib`, `node:fs`, `node:path`, `node:url`). Dependencias de runtime (`dependencies`): **ninguna**.

### 8. Pasos de implementación

#### Entrega `p1` — Rama `feat/adr-008-p1/preparacion-publicacion-marketplace`

1. **Paso 1 — Generador determinista de `images/icon.png` (`256×256` PNG) y pruebas de integridad:**
   - Crear / modificar: `src/theme/extension-icon.ts`, `src/cli/build-icon.ts`, `package.json` (solo `scripts.build`), `images/icon.png`, `tests/extension-icon.test.ts`
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/cli/build-theme.ts`, `tsconfig.build.json`, `eslint.config.mjs`, `tests/theme-generator-boundaries.test.ts`
   - Cambios / Contratos mínimos:
     - En `src/theme/extension-icon.ts` (100% puro, sin `node:*`, sin hexadecimales literales):
       - Exportar `EXTENSION_ICON_SIZE = 256`, la interfaz `IconRaster { readonly width: number; readonly height: number; readonly pixels: Uint8Array }` (formato RGB intercalado de longitud `width * height * 3`) y `renderExtensionIcon(palette: SemanticPalette): IconRaster`.
       - Convertir los `HexColor` requeridos de `palette` a RGB mediante función pura (`isValidHexColor` / validación *fail-fast* de `#rrggbb` opaco).
       - Renderizar un emblema minimalista, nítido y reconocible incluso a `32×32 px` (usando supersampling 2×2 para bordes suaves sin aliasing):
         - Lienzo `256×256` con fondo `palette.surfaces.level0Frame` (`#0a0a0a`).
         - Tarjeta interior cuadrada con esquinas redondeadas (margen `16 px`, radio `36 px`) rellena en negro absoluto `palette.surfaces.level1Focus` (`#000000`) con contorno nítido (`4 px`) en `palette.neutrals.borderStrong` (`#2e2e2e`).
         - Franja superior de acento tipo pestaña activa (`6 px` de alto, centrada dentro del borde superior de la tarjeta, ancho `120 px`) en `palette.accents.vividYellow` (`#ffe600`).
         - Monograma geométrico `Z` centrado (trazo grueso `26 px` con barras superior, diagonal e inferior limpias) en `palette.accents.vividYellow` (`#ffe600`), acompañado de dos acentos discretos de identidad de la paleta debajo/junto a la base: un bloque corto tipo cursor/acento en `palette.accents.iceCyan` (`#56d4ff`) y un acento menor complementario en `palette.accents.warmGold` (`#f2c94c`).
       - Mantener cada función `<= 40` líneas y `<= 2` niveles de anidamiento (descomponer primitivas geométricas y mezcla RGB en funciones privadas cohesivas).
     - En `src/cli/build-icon.ts` (borde CLI en `src/cli/`):
       - Exportar `ICON_OUTPUT_RELATIVE_PATH = 'images/icon.png'`, `encodePngRgb(raster: IconRaster): Buffer` y `writeExtensionIconFile(options: WriteIconFileOptions): Buffer`.
       - `encodePngRgb`: valida dimensiones positivas (`width > 0`, `height > 0`, `pixels.length === width * height * 3`), construye las scanlines con byte de filtro `0`, comprime con `deflateSync(rawScanlines, { level: 9 })` de `node:zlib`, calcula CRC32 estándar ISO 15948 (polinomio IEEE `0xedb88320`) y emite exactamente firma PNG (`89 50 4e 47 0d 0a 1a 0a`) + chunks `IHDR` (8-bit, color type `2` RGB, compression `0`, filter `0`, interlace `0`), `IDAT` e `IEND` (sin `tIME` ni metadatos variables).
       - `writeExtensionIconFile`: replica la validación de seguridad de `src/cli/build-theme.ts` (rechaza ruta vacía, absoluta, con `..` fuera de `baseDir` o extensión distinta de `.png` antes de crear directorios o escribir).
       - Ejecutar `writeExtensionIconFile` con `BASE_SEMANTIC_PALETTE` cuando se invoque como módulo principal (`isExecutedAsMainModule`).
     - En `package.json`: actualizar `scripts.build` a `"tsc -p tsconfig.build.json && node dist/cli/build-theme.js && node dist/cli/build-icon.js"` y ejecutar `npm run build` para generar `images/icon.png` sin modificar `themes/zed-carbon-color-theme.json`.
     - Crear `tests/extension-icon.test.ts` (sin hexadecimales literales) verificando:
       - `adr-008:CA-1`: `renderExtensionIcon` + `encodePngRgb` producen firma PNG válida, `IHDR` exacto `256×256` 8-bit RGB, determinismo e idempotencia en llamadas repetidas, presencia efectiva de los colores esperados de `BASE_SEMANTIC_PALETTE` en el raster, y coincidencia byte a byte con el archivo versionado `images/icon.png` (cero deriva).
       - `adr-008:CA-SEC-3`: caso negativo — `writeExtensionIconFile` rechaza rutas vacías, con espacios, absolutas, con traversal (`../escape.png`, `images/../../escape.png`) y extensiones distintas de `.png` (`images/icon.svg`, `images/icon.jpg`) lanzando `Error` sin crear directorios ni escribir en disco.
   - Unidades de commit esperadas:
     1. `feat(adr-008): agregar generador determinista de icono png` (`src/theme/extension-icon.ts`, `src/cli/build-icon.ts`, `package.json`, `images/icon.png`)
     2. `test(adr-008): validar generacion determinista y seguridad del icono` (`tests/extension-icon.test.ts`)
     3. `docs(adr-008): registrar avance del paso 1` (sección 10 de este ADR)
   - Cubre: `CA-1`, `CA-SEC-3`
   - Verificación del paso: `npx vitest run tests/extension-icon.test.ts tests/theme-generator-boundaries.test.ts` y `pwsh scripts/verify.ps1`

2. **Paso 2 — Manifiesto release `1.0.0`, `.vscodeignore`, `README.md` y `CHANGELOG.md` orientados al usuario:**
   - Crear / modificar: `package.json`, `.vscodeignore`, `README.md`, `CHANGELOG.md`, `tests/vsix-packaging.test.ts`
   - Referencia (solo lectura): `src/palette/semantic-palette.ts`, `src/cli/build-theme.ts`, `src/cli/build-icon.ts`, `src/theme/theme-document.ts`, `LICENSE`
   - Cambios / Contratos mínimos:
     - **En `package.json`** (conservando `"private": true`, `"type": "module"`, `"engines"`, `"contributes.themes"`, `"scripts"`, `"devDependencies"`, y sin `dependencies`, `main`, `browser`, `activationEvents` ni `contributes.grammars`):
       - `"version": "1.0.0"`
       - `"description": "True carbon dark theme with sunset-yellow accents, WCAG 2.1 contrast, rapid active-element focus, and vivid multi-language colors for VS Code."` (142 caracteres, orientada al usuario y optimizada para búsqueda en Marketplace).
       - `"icon": "images/icon.png"`
       - `"galleryBanner": { "color": "#0a0a0a", "theme": "dark" }` (`#0a0a0a` corresponde a `BASE_SEMANTIC_PALETTE.surfaces.level0Frame`).
       - `"homepage": "https://github.com/JohaoAndree/Zed_Theme#readme"`
       - `"bugs": { "url": "https://github.com/JohaoAndree/Zed_Theme/issues" }`
       - `"qna": "marketplace"`
       - `"categories": ["Themes"]`
       - `"keywords"`: `["theme", "dark theme", "color theme", "carbon", "black", "zed", "high contrast", "yellow", "wcag", "night light", "semantic highlighting", "terminal"]` (12 términos precisos, sin spam ni relleno).
     - **En `.vscodeignore`** (manteniendo `**` en la primera línea, saltos `LF`, lista blanca exacta de 6 archivos — excluyendo explícitamente `images/screenshots/`):
       ```gitignore
       **
       !package.json
       !README.md
       !CHANGELOG.md
       !LICENSE
       !themes/
       !themes/zed-carbon-color-theme.json
       !images/
       !images/icon.png
       ```
     - **En `README.md`** (en **inglés**, preciso, conciso, directo, orientado al usuario final, aprox. 60–90 líneas en `p1`, cero verbosidad insignificante, cero jerga interna de ADRs, cero enlaces rotos y cero `<svg>` o imágenes inexistentes en `p1`):
       - **`# Zed Carbon Theme` (apertura / gancho, 1–2 frases, máx. ~45 palabras):** declarar de inmediato que es un tema oscuro construido en **carbón real** (`#000000` en el editor sobre marco `#0a0a0a`) junto a un **amarillo atardecer** (`#ffe600`) que ofrece contrastes nítidos sin saturar la vista, permite identificar al instante código y elementos activos, da colores vívidos a todo el editor y eleva la UI/UX con un estilo propio.
       - **`## Highlights` (exactamente 5 viñetas, cada una `<= 25` palabras, formato `**Título corto:** beneficio concreto`):**
         1. *True Carbon Depth, Low Eye Fatigue:* negro absoluto en el editor (`#000000`), marco carbón neutro (`#0a0a0a`) y capas elevadas (`#141414`), sin tintes morados.
         2. *Sunset-Yellow Focus:* pestaña activa fusionada, selección en Explorer, cursor, funciones y decoradores en `#ffe600` para localizar foco y código activo en un vistazo.
         3. *Vivid Colors with Verified Contrast:* paleta calibrada de 4 acentos en dos temperaturas (`#ffe600`, `#f2c94c`, `#3fa9cc`, `#56d4ff`), verificada contra WCAG 2.1 AA para nitidez sostenida sin saturar la vista.
         4. *Sharper UI & UX Signals:* selección fría en cian hielo (`#56d4ff`), coincidencias con borde nítido, búsqueda cálida (`#ffe600` / `#f2c94c`) y diffs en doble intensidad (`#00e676` / `#ff5252`).
         5. *TrueColor Terminal Harmony:* terminal integrada en el mismo carbón `#0a0a0a` del marco con 16 colores ANSI equilibrados para prompts TrueColor como Oh My Posh.
       - **`## Viewing Tip` (nota breve de 2–3 líneas en bloque blockquote `> **Tip:** ...`):** recomendar activar **Night Light / Blue Light Filter at 50% intensity** para realzar la calidez del amarillo atardecer y obtener el mejor confort visual en sesiones prolongadas, señalando en la misma nota que los colores están calibrados para pantallas estándar 6500 K.
       - **`## Color System` (tabla compacta de 7 filas × 3 columnas: `Role`, `Hex`, `Usage`):** resumir Editor Canvas (`#000000`), Frame & Terminal (`#0a0a0a`), Elevated Layers (`#141414`), Sunset Yellow (`#ffe600`), Warm Gold (`#f2c94c`), Structure & Ice Cyan (`#3fa9cc` / `#56d4ff`) y Diagnostics & Diff (`#00e676` / `#ff5252`).
       - **`## Language Support` (máx. 4 líneas):** listar los lenguajes cubiertos con reglas TextMate y resaltado semántico (TypeScript, Python, PowerShell, Markdown, JSON, YAML, Diff/Git, HTML, CSS/SCSS, Go, Rust, C/C++, C#, Java, Kotlin con extensión de lenguaje, PHP, Shell/Bash, SQL, INI y Log), mencionando que la itálica se reserva solo para comentarios y énfasis Markdown, manteniendo `const`/`readonly` limpios.
       - **`## Installation` (pasos breves para usuario final):** instalación desde el VS Code Marketplace (`Ctrl+Shift+X` → `Zed Carbon Theme` o Quick Open `Ctrl+P` → `ext install JohaoAndree.zed-carbon-theme`) y activación con `Ctrl+K Ctrl+T`.
       - **`## Build From Source` (máx. 5 líneas) y `## License` (`[MIT](LICENSE)`):** comandos esenciales (`npm ci`, `npm run build`, `npm test`, `npm run package`) sin ruido de desarrollo interno.
       - *Nota `p1`:* NO incluir todavía `## Preview` ni referencias a `images/screenshots/*.png` en `p1` (se añaden en `p2` cuando existan los PNG reales, evitando enlaces rotos).
     - **En `CHANGELOG.md`** (en **inglés**, conciso y orientado al usuario):
       - Agregar sección superior `## [1.0.0] - 2026-12-22` (o fecha de implementación `YYYY-MM-DD`) con bloques `### Added` y `### Changed` reflejando la identidad definitiva (superficies `#000000`/`#0a0a0a`/`#141414`, paleta calibrada de 4 acentos con amarillo atardecer `#ffe600`, destaque de archivo activo, mapeo integral de workbench, 87 reglas TextMate + 37 tokens semánticos multilenguaje, itálicas solo en comentarios y énfasis Markdown, icono `256×256`, `galleryBanner` carbón y documentación de lanzamiento). Conservar `[0.1.0]` como referencia histórica.
     - **En `tests/vsix-packaging.test.ts`** (sin hexadecimales literales — importar `BASE_SEMANTIC_PALETTE` de `../src/palette/semantic-palette.js` e `ICON_OUTPUT_RELATIVE_PATH` de `../src/cli/build-icon.js`):
       - Actualizar `EXPECTED_PACKAGE_FILES` y `EXPECTED_VSIX_EXTENSION_ENTRIES` a los **6 archivos exactos** (agregando `ICON_OUTPUT_RELATIVE_PATH` y `extension/${ICON_OUTPUT_RELATIVE_PATH}`).
       - Añadir prueba `adr-008:CA-2`: valida en `package.json` `version === '1.0.0'`, `icon === ICON_OUTPUT_RELATIVE_PATH`, `galleryBanner` (`color === BASE_SEMANTIC_PALETTE.surfaces.level0Frame`, `theme === 'dark'`), `homepage`, `bugs.url`, `qna === 'marketplace'`, `description` no vacía `<= 160` caracteres con enfoque de usuario, y `keywords` no vacío `<= 30` elementos.
       - Añadir prueba `adr-008:CA-3`: valida que `README.md` y `CHANGELOG.md` son concisos y están en verde con el contrato editorial (`README.md` menciona carbón, amarillo atardecer, `50%` Night Light, `ext install JohaoAndree.zed-carbon-theme`, sin texto obsoleto `sky-blue`/`amber/orange` ni menciones `ADR-00`, y `CHANGELOG.md` documenta `[1.0.0]`).
       - Actualizar `CA-SEC-2` a `adr-008:CA-SEC-2`: verificar que todo literal hexadecimal en `package.json` coincide exactamente con `BASE_SEMANTIC_PALETTE.surfaces.level0Frame` (cero hexadecimales ajenos a SSOT), que `manifest.icon` termina en `.png` (no `.svg`), que `README.md` y `CHANGELOG.md` no contienen `<svg` ni referencias `.svg`, y que se mantienen prohibidos `dependencies`, `main`, `browser`, `activationEvents` y extensiones ejecutables en `.vsix`.
       - Actualizar `CA-SEC-1` / `CA-SEC-4` con citas calificadas `adr-008:CA-SEC-1` y `adr-008:CA-SEC-4` (incluyendo `'images/screenshots/'` en prefijos prohibidos del `.vsix` y verificación de `"private": true` sin workflows/scripts que ejecuten `vsce publish`).
   - Unidades de commit esperadas (cada una compilable en verde):
     1. `docs(adr-008): redactar readme y changelog finales para marketplace` (`README.md`, `CHANGELOG.md`)
     2. `chore(adr-008): actualizar manifiesto 1.0.0, .vscodeignore y tests` (`package.json`, `.vscodeignore`, `tests/vsix-packaging.test.ts`)
     3. `docs(adr-008): registrar avance del paso 2` (sección 10 de este ADR)
   - Cubre: `CA-2`, `CA-3`, `CA-SEC-1`, `CA-SEC-2`, `CA-SEC-4`
   - Verificación del paso: `npx vsce ls --no-dependencies` (exactamente 6 archivos), `npx vitest run tests/vsix-packaging.test.ts` y `pwsh scripts/verify.ps1`

3. **Paso 3 — Guion exacto de 4 capturas (`demo/GUIA-CAPTURAS.md`) y guía operativa de publicación (`docs/guides/publicacion-marketplace.md`):**
   - Crear / modificar: `demo/GUIA-CAPTURAS.md`, `docs/guides/publicacion-marketplace.md`, `tests/vsix-packaging.test.ts`
   - Referencia (solo lectura): `demo/CHECKLIST-VISUAL.md`, `package.json`, `README.md`, `.vscodeignore`
   - Cambios / Contratos mínimos:
     - Crear `demo/GUIA-CAPTURAS.md` (español sin tildes, excluida del `.vsix` por `demo/`):
       - Condiciones comunes de captura: lanzar VS Code en Extension Development Host (`F5`) o con el `.vsix` instalado sobre `demo/`; resolución `1600×900` o `1920×1080` (16:9), zoom VS Code `0`, formato PNG (`<= 2 MB`, ideal `< 500 KB`), **Luz Nocturna desactivada durante la captura** (para que los píxeles PNG conserven los valores sRGB fieles en el Marketplace), y sin rutas locales personales, usuario del sistema ni credenciales visibles.
       - Definir exactamente las **4 capturas** con ruta exacta, archivo(s) de `demo/` y composición exacta:
         1. `images/screenshots/01-workbench-hero.png` — *Workbench principal y foco activo:* `demo/typescript-sample.ts` (o vista dividida con `demo/python-sample.py`), Explorer abierto con archivo activo destacado en `#ffe600`, pestaña activa en `#000000` con borde superior `#ffe600`, marco `#0a0a0a` y código mostrando los 4 acentos vívidos.
         2. `images/screenshots/02-interaction-temperature.png` — *Interacción por temperatura:* en `demo/python-sample.py` (o `demo/typescript-sample.ts`), seleccionar un identificador repetido (`target_metric` o `selectedEntry`) para exhibir selección fría (`#56d4ff`) + `selectionHighlight` con borde nítido, y abrir `Ctrl+F` buscando otro símbolo repetido visible para mostrar coincidencias cálidas (`#ffe600`/`#f2c94c`) a la vez.
         3. `images/screenshots/03-diff-and-terminal.png` — *Diff en doble intensidad y Terminal Nivel 0:* `demo/diff-sample.diff` (o vista Git Diff) en el panel superior y Terminal integrada abajo en `#0a0a0a` mostrando prompt Oh My Posh y salida ANSI limpia.
         4. `images/screenshots/04-multilanguage-and-palette.png` — *Cobertura multilenguaje y capas elevadas:* vista dividida con dos lenguajes contrastantes (`demo/rust-sample.rs` o `demo/html-sample.html` junto a `demo/css-sample.css` o `demo/json-sample.json`) y Command Palette (`Ctrl+Shift+P`) o Hover desplegado sobre superficie elevada `#141414`.
     - Crear `docs/guides/publicacion-marketplace.md` (español sin tildes, excluida del `.vsix` por `docs/`):
       - **1. Metadatos del repositorio en GitHub (`About` y `Topics`):**
         - Descripción exacta lista para copiar en GitHub `About` (151 caracteres, inglés):
           `True carbon dark theme for VS Code with sunset-yellow accents, WCAG 2.1 contrast, rapid active-element focus, and vivid colors for a sharper UI and UX.`
         - `Topics` exactos: `vscode-theme`, `dark-theme`, `color-theme`, `carbon`, `wcag`, `visual-studio-code`, `zed`.
         - Recordatorio obligatorio: confirmar que el repositorio `JohaoAndree/Zed_Theme` es **público** antes de ejecutar `vsce publish` (indispensable para que las URLs HTTPS de las capturas en `README.md` carguen en el VS Code Marketplace).
       - **2. Prerrequisitos y seguridad de credenciales:** crear organización en Azure DevOps, registrar publisher `JohaoAndree` en Visual Studio Marketplace Management Portal y emitir un PAT con permiso mínimo exclusivo **`Marketplace -> Manage`** (expiración corta, nunca guardado en archivos del repositorio, `.env` ni commits; introducir solo en sesión interactiva `npx vsce login JohaoAndree` o variable de entorno efímera).
       - **3. Verificación previa a publicar (en `main` tras fusionar `p2`):** `git status` limpio, `pwsh scripts/verify.ps1` en verde, `npx vsce ls --no-dependencies` devolviendo los 6 archivos exactos, y prueba local de `npm run package` + `code --install-extension zed-carbon-theme-1.0.0.vsix`.
       - **4. Publicación manual y verificación post-publicación:** `npx vsce publish --no-dependencies --githubBranch main`, inspección en `https://marketplace.visualstudio.com/items?itemName=JohaoAndree.zed-carbon-theme` (icono `256×256`, banner `#0a0a0a`, 4 capturas visibles vía HTTPS, nota de Luz Nocturna 50%, instalación desde Extensions en VS Code) y creación de release/tag `v1.0.0` en GitHub.
     - En `tests/vsix-packaging.test.ts`:
       - Actualizar `EXPECTED_DEMO_FILES` para incluir `'GUIA-CAPTURAS.md'` (25 archivos en `demo/`).
       - Añadir prueba `adr-008:CA-4`: verifica existencia y contenido esencial de `demo/GUIA-CAPTURAS.md` (las 4 rutas exactas `images/screenshots/01..04-*.png` y la nota de desactivar Luz Nocturna al capturar) y `docs/guides/publicacion-marketplace.md` (texto exacto de GitHub `About`, `Topics`, alcance mínimo `Marketplace -> Manage`, verificación de repo público y comando `vsce publish --no-dependencies --githubBranch main`), además de verificar que ninguno entra en `vsce ls` ni en el `.vsix`.
   - Unidades de commit esperadas:
     1. `docs(adr-008): agregar guion de capturas y guia de publicacion` (`demo/GUIA-CAPTURAS.md`, `docs/guides/publicacion-marketplace.md`)
     2. `test(adr-008): validar guias de captura y publicacion fuera del vsix` (`tests/vsix-packaging.test.ts`)
     3. `docs(adr-008): registrar avance del paso 3` (sección 10 de este ADR)
   - Cubre: `CA-4`, `CA-5`, `CA-SEC-1`, `CA-SEC-4`
   - Verificación del paso: `npx vitest run tests/vsix-packaging.test.ts` y `pwsh scripts/verify.ps1`

> **Compuerta humana entre `p1` y `p2`:** tras auditar y fusionar `p1` (tag `adr-008-p1-hecho`), el Responsable captura las 4 pantallas reales siguiendo `demo/GUIA-CAPTURAS.md` y guarda los 4 PNG en `images/screenshots/` (`01-workbench-hero.png`, `02-interaction-temperature.png`, `03-diff-and-terminal.png`, `04-multilanguage-and-palette.png`) antes de lanzar Implementación para `p2`.

#### Entrega `p2` — Rama `feat/adr-008-p2/preparacion-publicacion-marketplace`

4. **Paso 4 — Integración de las 4 capturas en `README.md` y verificación final del `.vsix` para Marketplace:**
   - Crear / modificar: `README.md`, `.vscodeignore`, `tests/vsix-packaging.test.ts` (y los 4 PNG `images/screenshots/01..04-*.png` aportados por el Responsable al inicio de la rama `p2`)
   - Referencia (solo lectura): `demo/GUIA-CAPTURAS.md`, `images/screenshots/01-workbench-hero.png`, `images/screenshots/02-interaction-temperature.png`, `images/screenshots/03-diff-and-terminal.png`, `images/screenshots/04-multilanguage-and-palette.png`, `package.json`
   - Cambios / Contratos mínimos:
     - Verificar previamente la presencia de los 4 archivos PNG reales en `images/screenshots/`; si falta alguno, detenerse y reportar `Bloqueo` (prohibido generar capturas falsas o placeholders).
     - En `.vscodeignore` *(E-1)*: eliminar `!themes/` y `!images/` para evitar la expansión implícita `!dir/` → `!dir/**` de `@vscode/vsce` (que forzaba la inclusión de `images/screenshots/01..04-*.png` en el `.vsix` y dejaba el mismo riesgo latente en `themes/`), conservando exactamente las 7 líneas *deny-by-default* + lista blanca de los 6 archivos autorizados:
       ```gitignore
       **
       !package.json
       !README.md
       !CHANGELOG.md
       !LICENSE
       !themes/zed-carbon-color-theme.json
       !images/icon.png
       ```
     - En `README.md`: insertar la sección `## Preview` inmediatamente debajo del párrafo inicial de apertura (antes de `## Highlights`) con las 4 capturas en orden:
       1. `![Zed Carbon Theme workbench with true carbon surfaces and sunset-yellow active focus](images/screenshots/01-workbench-hero.png)` + pie de foto conciso (1 línea `<= 18` palabras).
       2. `![Temperature-separated selection in ice cyan and search matches in warm sunset yellow](images/screenshots/02-interaction-temperature.png)` + pie de foto conciso.
       3. `![Dual-intensity Git diff and Level 0 integrated terminal](images/screenshots/03-diff-and-terminal.png)` + pie de foto conciso.
       4. `![Multi-language syntax highlighting and elevated command palette](images/screenshots/04-multilanguage-and-palette.png)` + pie de foto conciso.
       - Mantener la concisión global de `README.md` (`<= 115` líneas), usando rutas relativas limpias (sin URLs hardcodeadas) para que funcionen en GitHub y sean reescritas automáticamente a HTTPS por `@vscode/vsce`.
     - En `tests/vsix-packaging.test.ts`:
       - *(E-1)* Actualizar `EXPECTED_VSCODEIGNORE_LINES` a las 7 líneas exactas (sin `!themes/` ni `!images/`) y actualizar `adr-008:CA-3` reemplazando las aserciones negativas propias de `p1` (`not.toContain('## Preview')` y `not.toContain('images/screenshots/')`) por la verificación positiva de `## Preview` y las 4 rutas `EXPECTED_SCREENSHOT_PATHS`.
       - Implementar un lector auxiliar puro acotado `readZipEntryUtf8(zipBytes: Buffer, targetEntryPath: string): string` (soportando compresión Store `0` y Deflate `8` vía `node:zlib.inflateRawSync`, `<= 40` líneas) reutilizando los desplazamientos del directorio central ZIP ya existentes.
       - Añadir prueba `adr-008:CA-6`:
         - Verifica que los 4 archivos `images/screenshots/01..04-*.png` existen, tienen firma PNG válida (`89 50 4e 47 0d 0a 1a 0a`), dimensiones `IHDR` mínimas (`width >= 800`, `height >= 450`) y tamaño `<= 2_097_152` bytes (2 MB) cada uno.
         - Verifica que `README.md` contiene `## Preview` y referencia las 4 rutas relativas exactas.
         - Verifica que el `.vsix` real empaquetado contiene exactamente los 6 archivos permitidos (excluyendo `images/screenshots/`), y que `extension/readme.md` dentro del `.vsix` contiene las 4 URLs reescritas a `https://github.com/JohaoAndree/Zed_Theme/raw/HEAD/images/screenshots/...` sin rutas relativas rotas.
   - Unidades de commit esperadas *(E-1)*:
     1. `feat(adr-008): integrar capturas en readme y corregir .vscodeignore` (`README.md`, `.vscodeignore`, `tests/vsix-packaging.test.ts`)
     2. `docs(adr-008): registrar avance del paso 4` (sección 10 de este ADR)
   - Cubre: `CA-2`, `CA-3`, `CA-6`, `CA-SEC-1`, `CA-SEC-2`
   - Verificación del paso: `npx vitest run tests/vsix-packaging.test.ts` y `pwsh scripts/verify.ps1`

### 9. Criterios de aceptación
- `CA-1` *(p1)*: `renderExtensionIcon(BASE_SEMANTIC_PALETTE)` + `encodePngRgb` generan un PNG válido de `256×256` px (8-bit RGB, firma PNG e `IHDR` exactos) de forma determinista e idempotente usando exclusivamente colores derivados de `SemanticPalette`, integrado en `npm run build` y coincidente byte a byte con `images/icon.png` sin deriva. Verificación: `npx vitest run tests/extension-icon.test.ts` (`adr-008:CA-1`).
- `CA-2` *(p1)*: `package.json` declara `version: "1.0.0"`, `description` orientada al usuario (`<= 160` caracteres), `icon: "images/icon.png"`, `galleryBanner: { "color": "#0a0a0a", "theme": "dark" }` (sincronizado con `BASE_SEMANTIC_PALETTE.surfaces.level0Frame`), `homepage`, `bugs.url`, `qna: "marketplace"` y `keywords` enfocados (`<= 30`), y `.vscodeignore` mantiene `**` + lista blanca exacta de 6 archivos (`CHANGELOG.md`, `LICENSE`, `README.md`, `images/icon.png`, `package.json`, `themes/zed-carbon-color-theme.json`). Verificación: `npx vsce ls --no-dependencies` y `npx vitest run tests/vsix-packaging.test.ts` (`adr-008:CA-2`).
- `CA-3` *(p1)*: `README.md` y `CHANGELOG.md` están redactados en inglés, concisos y orientados al usuario; `README.md` comunica carbón real, amarillo atardecer, contrastes sin fatiga, identificación rápida de código/elementos activos, colores vívidos, mejora UI/UX, cobertura multilenguaje, instalación Marketplace y nota de Luz Nocturna al `50%` (sin descripciones obsoletas de `ADR-005` ni enlaces rotos); `CHANGELOG.md` documenta la versión `[1.0.0]`. Verificación: `npx vitest run tests/vsix-packaging.test.ts` (`adr-008:CA-3`).
- `CA-4` *(p1)*: `demo/GUIA-CAPTURAS.md` (excluida del `.vsix`) especifica las 4 capturas exactas (`images/screenshots/01..04-*.png`), archivos de `demo/`, composición y regla de desactivar Luz Nocturna al capturar; `docs/guides/publicacion-marketplace.md` (excluida del `.vsix`) incluye texto exacto de GitHub `About` (`<= 160` chars) y `Topics`, verificación de repositorio público, PAT de privilegio mínimo (`Marketplace -> Manage`), checklist pre-publicación y comando `npx vsce publish --no-dependencies --githubBranch main`. Verificación: `npx vitest run tests/vsix-packaging.test.ts` (`adr-008:CA-4`).
- `CA-5` *(p1)*: La suite completa de verificación pasa en verde tras completar `p1`, sin deriva en `themes/` ni en `images/icon.png`, y sin `.vsix` residuales en la raíz del repositorio. Verificación: `pwsh scripts/verify.ps1`.
- `CA-6` *(p2)*: Existen los 4 archivos reales `images/screenshots/01..04-*.png` (PNG válidos, `>= 800×450` px, `<= 2 MB` c/u), `README.md` los integra en `## Preview` con pies de foto concisos, `images/screenshots/` permanece excluida del `.vsix`, `extension/readme.md` dentro del `.vsix` contiene las 4 URLs reescritas a `https://github.com/JohaoAndree/Zed_Theme/raw/HEAD/images/screenshots/...`, y `pwsh scripts/verify.ps1` pasa en verde. Verificación: `npx vitest run tests/vsix-packaging.test.ts` (`adr-008:CA-6`) y `pwsh scripts/verify.ps1`.
- `CA-SEC-1` *(p1 y p2)*: Caso negativo — ni `vsce ls --no-dependencies` ni el `.vsix` real contienen rutas bajo `images/screenshots/`, `docs/`, `demo/`, `src/`, `tests/`, `scripts/`, `dist/`, `node_modules/`, `.git/`, `.vscode/` o `.github/`, ni archivos de configuración interna o `.env*`. Verificación: `npx vitest run tests/vsix-packaging.test.ts` (`adr-008:CA-SEC-1`).
- `CA-SEC-2` *(p1 y p2)*: Caso negativo — cero literales hexadecimales en `.ts` fuera de `src/palette/`; todo literal hexadecimal presente en `package.json` coincide con `BASE_SEMANTIC_PALETTE.surfaces.level0Frame`; `icon` es `.png` (no `.svg`); `README.md` y `CHANGELOG.md` carecen de `<svg` o referencias `.svg`; `package.json` carece de `dependencies`, `main`, `browser`, `activationEvents` y `contributes.grammars`; y el `.vsix` carece de archivos ejecutables o fuente. Verificación: `npx vitest run tests/theme-generator-boundaries.test.ts tests/vsix-packaging.test.ts` (`adr-008:CA-SEC-2`).
- `CA-SEC-3` *(p1)*: Caso negativo — `writeExtensionIconFile` rechaza rutas vacías, absolutas, con traversal (`..`) o sin extensión `.png` lanzando `Error` sin crear directorios ni escribir archivos en disco. Verificación: `npx vitest run tests/extension-icon.test.ts` (`adr-008:CA-SEC-3`).
- `CA-SEC-4` *(p1)*: `package.json` mantiene `"private": true` e identidad alineada (`zed-carbon-theme`, `Zed Carbon Theme`, `JohaoAndree`), no existen scripts ni workflows que invoquen `vsce publish` con tokens, y `gitleaks` pasa con cero hallazgos. Verificación: `npx vitest run tests/vsix-packaging.test.ts` (`adr-008:CA-SEC-4`) y `pwsh scripts/verify.ps1`.

#### Trazabilidad `CA-n` ↔ pruebas Vitest
| Criterio ADR-008 | Entrega | Archivo de prueba | Casos `it(...)` que lo acreditan |
|---|---|---|---|
| `CA-1` | `p1` | `tests/extension-icon.test.ts` | `adr-008:CA-1` (PNG `256×256` RGB, determinismo, colores `SemanticPalette` y cero deriva contra `images/icon.png`) |
| `CA-2` | `p1` | `tests/vsix-packaging.test.ts` | `adr-008:CA-2` (manifiesto `1.0.0`, `icon`, `galleryBanner` `#0a0a0a`, `keywords`, `.vscodeignore` y 6 archivos exactos) |
| `CA-3` | `p1` | `tests/vsix-packaging.test.ts` | `adr-008:CA-3` (contrato editorial de `README.md` incl. Night Light `50%` y `CHANGELOG.md` `[1.0.0]`) |
| `CA-4` | `p1` | `tests/vsix-packaging.test.ts` | `adr-008:CA-4` (existencia y requisitos de `demo/GUIA-CAPTURAS.md` y `docs/guides/publicacion-marketplace.md`) |
| `CA-5` | `p1` | Suite completa + `verify.ps1` | `pwsh scripts/verify.ps1` (cero deriva en `themes/` e `images/icon.png`, cero `.vsix` residuales) |
| `CA-6` | `p2` | `tests/vsix-packaging.test.ts` | `adr-008:CA-6` (4 PNG reales válidos `>= 800×450`, `<= 2 MB`, `## Preview` y URLs HTTPS reescritas en `extension/readme.md`) |
| `CA-SEC-1` | `p1`, `p2` | `tests/vsix-packaging.test.ts` | `adr-008:CA-SEC-1` (exclusión negativa de `images/screenshots/`, `docs/`, `demo/` y rutas internas del `.vsix`) |
| `CA-SEC-2` | `p1`, `p2` | `tests/theme-generator-boundaries.test.ts`, `tests/vsix-packaging.test.ts` | `adr-008:CA-SEC-2` (SSOT cromático estricto, cero SVG, cero runtime y cero ejecutables en `.vsix`) |
| `CA-SEC-3` | `p1` | `tests/extension-icon.test.ts` | `adr-008:CA-SEC-3` (rechazo *fail-fast* de rutas inválidas y path traversal en `writeExtensionIconFile`) |
| `CA-SEC-4` | `p1` | `tests/vsix-packaging.test.ts` + `verify.ps1` | `adr-008:CA-SEC-4` (`private: true`, identidad alineada, cero publicación automatizada y `gitleaks` limpio) |

### 10. Registro de cambios de la Parte B
| Fecha | Paso | Commits | Archivos afectados | Cambio / Implementación | Resultado / Validación |
|---|---|---|---|---|---|
| 2026-12-22 | 1 | `feat(adr-008): agregar generador determinista de icono png` (`5322081`), `test(adr-008): validar generacion determinista y seguridad del icono` (`0f8f2e2`) | `src/theme/extension-icon.ts`, `src/cli/build-icon.ts`, `package.json`, `images/icon.png`, `tests/extension-icon.test.ts` | Renderizador puro 256x256 RGB desde `SemanticPalette` con supersampling 2x2, codificador PNG determinista con `node:zlib` y validacion anti-traversal, integrado en `scripts.build` | `pwsh scripts/verify.ps1` en verde (`49/49` tests, `gitleaks` limpio, cero deriva en `themes/` e `images/icon.png`) |
| 2026-12-22 | 2 | `docs(adr-008): redactar readme y changelog finales para marketplace` (`12f558a`), `chore(adr-008): actualizar manifiesto 1.0.0, .vscodeignore y tests` (`6d4f218`) | `README.md`, `CHANGELOG.md`, `package.json`, `.vscodeignore`, `tests/vsix-packaging.test.ts` | Manifiesto release `1.0.0` con `icon`, `galleryBanner` `#0a0a0a`, metadatos Marketplace y `keywords`; `.vscodeignore` whitelist de 6 archivos; `README.md` y `CHANGELOG.md` actualizados; pruebas `CA-2`, `CA-3`, `CA-SEC-1/2/4` | `npx vsce ls --no-dependencies` (6 archivos) y `pwsh scripts/verify.ps1` en verde (`50/50` tests, `gitleaks` limpio, cero deriva) |
| 2026-12-22 | 3 | `docs(adr-008): agregar guion de capturas y guia de publicacion` (`1773b1e`), `test(adr-008): validar guias de captura y publicacion fuera del vsix` (`ffc0484`) | `demo/GUIA-CAPTURAS.md`, `docs/guides/publicacion-marketplace.md`, `tests/vsix-packaging.test.ts` | Guion exacto de 4 capturas reales (sin Luz Nocturna) y guia operativa de GitHub `About`/`Topics` y publicacion manual con PAT minimo; prueba `CA-4` verificando exclusion del `.vsix` | `pwsh scripts/verify.ps1` en verde (`51/51` tests, `gitleaks` limpio, cero deriva en `themes/` e `images/icon.png`) |
| 2026-12-23 | 3 (r1) | `docs(adr-008): corregir alcance de pat y anotar retiro en guia` (`3e01224`), `docs(adr-008): anotar fecha de publicacion 23-12-2026 en guia` (`7ce53cc`) | `docs/guides/publicacion-marketplace.md` | Correccion de `REV-1` (solo `All accessible organizations` para el PAT) y cierre de `REV-2` (aviso del retiro de PAT globales el 27-01-2027, publicacion prevista el 23-12-2026 y actualizacion posterior del metodo) | `pwsh scripts/verify.ps1` en verde (`55/55` tests, `gitleaks` limpio, cero deriva) |
| 2026-12-23 | 4 | `feat(adr-008): integrar capturas en readme y corregir .vscodeignore` (`592b431`) | `README.md`, `.vscodeignore`, `tests/vsix-packaging.test.ts` | Integracion de las 4 capturas reales en `## Preview` de `README.md`, eliminacion de `!images/` y `!themes/` en `.vscodeignore` (enmienda E-1) y actualizacion/adicion de `adr-008:CA-3` y `adr-008:CA-6` con `readZipEntryUtf8` | `npx vsce ls --no-dependencies` (6 archivos) y `pwsh scripts/verify.ps1` en verde (`56/56` tests, `gitleaks` limpio, cero deriva) |
| 2026-12-23 | 4 (r1) | `refactor(adr-008): extraer lectura de entrada zip en pruebas vsix` (`a1ee01e`) | `tests/vsix-packaging.test.ts` | Correccion de `REV-4`: extraccion de `extractZipEntryUtf8` desde `readZipEntryUtf8` para cumplir `<= 40` lineas y anidamiento `<= 2` sin cambiar la firma | `pwsh scripts/verify.ps1` en verde (`56/56` tests, `gitleaks` limpio, cero deriva) |

### 11. Enmiendas
| ID | Fecha | Clase | Secciones | Cambio y motivo | Autor (rol / modelo) | Estado |
|---|---|---|---|---|---|---|
| E-1 | 23-12-2026 | Mayor | §8 (Paso 4) | Eliminar `!images/` y `!themes/` en `.vscodeignore` (evita expansion `!dir/**` de `@vscode/vsce` que filtraba `images/screenshots/*.png` al `.vsix` y previene fuga latente en `themes/`), actualizar `EXPECTED_VSCODEIGNORE_LINES` y aserciones `p2` de `adr-008:CA-3` en `tests/vsix-packaging.test.ts`, y agrupar `README.md` + `.vscodeignore` + `tests/vsix-packaging.test.ts` en un commit atomico en verde | Arquitectura / Gemini 4 Neon | Aprobada |
