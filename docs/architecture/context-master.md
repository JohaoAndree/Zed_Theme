# Zed Carbon Theme — Contexto Maestro de Arquitectura (SSOT de Diseño)

<!-- Template-Version: 2.4.0. Archivo: docs/architecture/context-master.md. Lo redacta Arquitectura (Fase 2) y lo aprueba el Responsable. -->

> **Alcance de este documento:** fuente de verdad de diseño macro. Se utiliza **exclusivamente** durante las sesiones de Arquitectura (exploración, redacción de ADR, escalamientos y cierre) y por el Responsable.
> **Regla de aislamiento:** los roles de *Implementación* y *Auditoría* NO leen `docs/architecture/`; se rigen únicamente por `AGENTS.md`, su playbook y la Parte B del ADR activo. Toda regla de negocio, contrato o requisito de seguridad de este documento que aplique a una tarea debe trasladarse explícitamente a las secciones 7, 8 y 9 del ADR correspondiente.

---

## 1. Problema y Propósito Arquitectónico

- **Problema y limitaciones a resolver:** Mantener manualmente un archivo JSON de tema de VS Code (cientos de claves `colors`, `tokenColors` y `semanticTokenColors`) introduce valores hexadecimales duplicados, inconsistencias entre superficies, pérdida de contraste verificable (WCAG) y fatiga visual por saturación o tintes cromáticos no deseados (como fondos con tinte morado). Además, los temas oscuros genéricos suelen chocar con prompts TrueColor en la terminal integrada o dificultar la distinción visual entre selección activa y resultados de búsqueda.
- **Solución arquitectónica adoptada:** Construir **Zed Carbon Theme** (`zed-carbon-theme`), una extensión declarativa de tema oscuro para VS Code con jerarquía de superficies en carbón neutro y una paleta cromática armonizada con el prompt Oh My Posh del Responsable. El archivo JSON del tema no se edita a mano: se compila mediante un generador determinista e idempotente en Node.js + TypeScript a partir de una paleta semántica única (SSOT), validado automáticamente con Vitest en contraste WCAG 2.1, esquema JSON de VS Code, determinismo y ausencia de deriva (*drift*).
- **Actores / Consumidores:**
  - **Responsable (mantenedor y usuario principal):** diseña decisiones visuales, aprueba especificaciones, valida visualmente el tema en VS Code y publica el paquete `.vsix`.
  - **Usuarios del VS Code Marketplace:** instalan y usan el tema en VS Code sin ejecutar código adicional en runtime.
  - **Pipeline de verificación (local y CI):** ejecuta generación, pruebas automatizadas, controles de seguridad estática y verificación de no-deriva.

---

## 2. Atributos de Calidad y Restricciones del Proyecto

### 2.1 Jerarquía de Atributos de Calidad (Trade-offs)
1. **Legibilidad y contraste verificable (Prioridad Alta):** Toda combinación relevante de primer plano y fondo se valida matemáticamente contra umbrales WCAG 2.1 en pruebas automatizadas. *Trade-off:* se sacrifican matices estéticos de bajo contraste si comprometen el ratio mínimo acordado para texto de código o controles activos.
2. **Coherencia cromática por fuente única de verdad (Prioridad Alta):** Ningún valor hexadecimal se declara fuera de la paleta semántica fuente. *Trade-off:* añade una fase de compilación (`build`) frente a editar un JSON estático directo, a cambio de eliminar divergencias y permitir ajustes globales seguros.
3. **Determinismo, idempotencia y cero deriva (Prioridad Alta):** El generador produce exactamente los mismos bytes para la misma paleta fuente, con orden canónico de claves y sin metadatos variables. *Trade-off:* prohíbe edición manual del JSON final y requiere regenerar tras cada cambio en la fuente.
4. **Baja fatiga visual y jerarquía espacial clara (Prioridad Media-Alta):** Superficies en carbón neutro puro sin tinte morado, con editor en negro absoluto (`#000000`) más profundo que el marco (`#0a0a0a`) y capas elevadas (`#141414`), destaque inequívoco del archivo activo y diferenciación de interacción por temperatura de color (selección fría vs. búsqueda cálida).
5. **Simplicidad y empaquetado mínimo (Prioridad Media):** La extensión publicada contiene exclusivamente manifiesto, tema compilado y documentación/activos del Marketplace; las herramientas de generación y pruebas no se incluyen en el `.vsix`.

### 2.2 Restricciones Duras (Entorno / Distribución / Negocio)
- **Identidad y distribución:** `displayName`: `Zed Carbon Theme`; identificador técnico (`name`): `zed-carbon-theme` (evita colisión y confusión en búsquedas con `solidhelium.zed-theme`). Uso personal y publicación en VS Code Marketplace mediante `.vsix` generado con `@vscode/vsce`.
- **Rendimiento de compilación y verificación:** Generación del tema y suite completa de pruebas en pocos segundos en ejecución local sin dependencias de red en tiempo de prueba.
- **Presupuesto y fricción:** Costo $0; herramientas open-source locales y CI gratuita.
- **Entorno anfitrión base:** Windows con PowerShell 7.7.1 (`pwsh`), Node.js `>= 22.13.0` (línea LTS activa; CI en Node 22 LTS, entorno local validado en `v24.22.3` LTS), TypeScript y Vitest.
- **Runtime en VS Code:** Extensión 100% declarativa (`contributes.themes`); cero código JavaScript/TypeScript ejecutado dentro del host de extensiones de VS Code.

### 2.3 Línea Base de Seguridad
- **Clasificación de datos:**
  - *Públicos:* código del generador, paleta semántica, tema JSON compilado, pruebas y metadatos del Marketplace.
  - *Secretos (fuera del repositorio):* Personal Access Token (PAT) del VS Code Marketplace / Azure DevOps, manejado exclusivamente por el Responsable fuera del árbol de trabajo y nunca almacenado en archivos versionados ni logs.
- **Fronteras de confianza y superficie de ataque:**
  - El artefacto instalado por el usuario final (`.vsix`) no contiene código ejecutable, llamadas de red ni acceso a archivos/entorno.
  - La superficie de ataque se concentra en la cadena de suministro de desarrollo/empaquetado (`npm`, dependencias de desarrollo, `@vscode/vsce`) y en el control de contenido incluido en el `.vsix` (`.vscodeignore`).
- **Amenazas principales (STRIDE):**
  - *Tampering (cadena de suministro y artefacto):* compromiso de dependencias de desarrollo o publicación de un tema JSON modificado manualmente que diverja del código fuente. Mitigación: versiones fijadas en `package-lock.json`, instalación reproducible (`npm ci`), SCA en CI y verificación obligatoria de no-deriva.
  - *Information Disclosure (fuga en paquete o repositorio):* inclusión accidental de archivos locales, secretos o documentación interna (`docs/agents/`, `docs/reviews/`, `.env`) en git o dentro del `.vsix`. Mitigación: `gitleaks` en `scripts/verify.ps1` y CI, `.gitignore` y `.vscodeignore` estrictos.
  - *Spoofing (confusión de marca/paquete):* confusión con extensiones homónimas (`solidhelium.zed-theme`). Mitigación: identificador técnico distintivo `zed-carbon-theme` y metadatos consistentes.
- **Requisitos transversales:** Dependencias mínimas (solo `devDependencies`, cero `dependencies` de runtime), licencias permisivas compatibles (MIT / Apache-2.0 / BSD / ISC), publicación manual exclusiva del Responsable.
- **Estrategia de verificación de seguridad (2 anillos):**
  - *Anillo 1 — Estático (en `scripts/verify.ps1`, local y CI):* detección de secretos (`gitleaks`), análisis estático y tipado (`eslint` + `tsc --noEmit`), auditoría de dependencias SCA (`npm audit`), y chequeo de no-deriva del artefacto generado (`git diff --exit-code`).
  - *Anillo 2 — Dinámico / DAST:* `No aplica: extensión declarativa de tema sin superficie en ejecución ni interfaces de red o IPC`.
- **Criterio de riesgo por ADR:**
  - *Alto:* introduce manejo de credenciales, automatización de publicación o permisos elevados en CI.
  - *Medio:* agrega o cambia dependencias externas, modifica el contrato de empaquetado `.vsix` / `.vscodeignore`, o altera la arquitectura del generador/esquema.
  - *Bajo:* define o ajusta colores dentro de la paleta, reglas de sintaxis/semántica, pruebas o documentación sin nuevas dependencias ni cambios de empaquetado.

---

## 3. Arquitectura Macro y Topología del Sistema

### 3.1 Stack Tecnológico Base
- **Core / Generador:** Node.js (`>= 22.13.0`, línea LTS activa; CI en Node 22, local `v24.22.3`) + TypeScript (modo estricto).
- **Pruebas y validación:** Vitest (contraste WCAG 2.1, validación de esquema JSON de VS Code, determinismo, idempotencia y no-deriva).
- **Calidad estática:** ESLint + verificación de tipos `tsc --noEmit` + formateador consistente.
- **Empaquetado y distribución:** `@vscode/vsce` para generar y validar el archivo `.vsix` destinado al VS Code Marketplace.

### 3.2 Diagrama de Topología y Flujo de Interacción
```mermaid
flowchart TD
    subgraph Fuente ["Fuente Unica de Verdad (src/)"]
        Palette["SemanticPalette (Superficies, Acentos Vivos, Estados)"]
        Workbench["WorkbenchMapper (UI, Interaccion, Diff, Terminal ANSI)"]
        Syntax["SyntaxMapper (TextMate tokenColors)"]
        Semantic["SemanticMapper (semanticTokenColors)"]
    end

    subgraph Compilacion ["Compilador Determinista"]
        Builder["ThemeBuilder (Ensamblaje y Orden Canonico)"]
        Serializer["JsonSerializer (UTF-8, LF, Determinista)"]
    end

    subgraph Artefactos ["Artefactos Versionados y Empaquetado"]
        ThemeJson["themes/zed-carbon-color-theme.json"]
        Manifest["package.json + .vscodeignore"]
        Vsix["zed-carbon-theme.vsix (@vscode/vsce)"]
    end

    subgraph Verificacion ["Suite de Verificacion (Vitest + verify.ps1)"]
        WcagTest["Pruebas WCAG 2.1"]
        SchemaTest["Validacion Esquema VS Code"]
        DriftTest["Determinismo y No-Deriva"]
    end

    Palette --> Workbench
    Palette --> Syntax
    Palette --> Semantic
    Workbench --> Builder
    Syntax --> Builder
    Semantic --> Builder
    Builder --> Serializer
    Serializer --> ThemeJson

    ThemeJson --> WcagTest
    ThemeJson --> SchemaTest
    ThemeJson --> DriftTest

    ThemeJson --> Vsix
    Manifest --> Vsix
```

---

## 4. Contratos de Componentes y Reglas de Dominio

### 4.1 Vocabulario Único del Dominio (Ubiquitous Language)
Los siguientes términos fijan el vocabulario común desde este documento hasta los archivos, tipos y funciones de la Parte B:
- `SurfaceHierarchy`: roles espaciales de 3 planos en carbón neutro (`level0Frame`: marco, `level1Focus`: foco/editor, `level2Elevated`: capas elevadas); el índice numérico denota rol espacial, no orden de luminancia.
- `SemanticPalette`: fuente única de verdad de todos los colores nombrados del tema (superficies, neutros y micro-superficies de texto/borde, 4 acentos calibrados, estados y slots ANSI).
- `WorkbenchColors`: diccionario tipado que mapea tokens de `SemanticPalette` a claves `colors` del workbench de VS Code.
- `TokenColorRule`: regla individual de resaltado sintáctico TextMate (`name`, `scope`, `settings`).
- `SemanticTokenColors`: mapa de resaltado semántico de VS Code (`semanticTokenColors`) para lenguajes con soporte semántico (prioritariamente TypeScript).
- `ThemeDocument`: representación estructurada del tema de VS Code (`$schema`, `name`, `type`, `semanticHighlighting`, `colors`, `tokenColors`, `semanticTokenColors`).
- `ThemeBuilder`: función pura que construye un `ThemeDocument` determinista a partir de `SemanticPalette`.
- `ContrastReport`: resultado verificable del cálculo de luminancia relativa y ratio de contraste WCAG 2.1 entre pares primer plano / fondo.

### 4.2 Reglas de Negocio / Dominio Inviolables

1. **Carbón neutro sin tinte morado:** Todas las superficies base y neutros de texto/borde deben ser carbón neutro (sin componente cromática morada/violeta).
2. **Jerarquía estricta de 3 superficies (negro absoluto en el editor):**
   - **Nivel 1 (foco — rol editor, más oscuro):** `editor` y pestaña activa (`tab.activeBackground`) en negro absoluto (`level1Focus: #000000`) para constituir la superficie protagonista de máximo contraste.
   - **Nivel 0 (marco):** `sideBar`, `terminal`, `panel` y `activityBar` comparten exactamente el mismo carbón profundo (`level0Frame: #0a0a0a`).
   - **Nivel 2 (elevado):** widgets flotantes, hovers y menús desplegables utilizan un nivel superior diferenciado (`level2Elevated: #141414`), respetando la invariante `level1Luminance < level0Luminance < level2Luminance`.
3. **Prohibición de morado y restricción de rojo:**
   - **Cero morado:** no se usa morado/violeta/púrpura en ningún rol de UI, sintaxis ni resaltado semántico declarado por el tema. (*Nota de diseño:* en los 16 slots `terminal.ansi*`, `ansiMagenta`/`ansiBrightMagenta` usan `#ff9632`/`#ffb347` fuera de las bandas morada y roja; además, las llaves anidadas `editorBracketHighlight.*` no se declaran y quedan delegadas a los valores por defecto de VS Code.)
   - **Rojo restringido (`#ff5252`):** reservado exclusivamente a errores/diagnósticos, eliminaciones en Git/Diff, `Invalid Syntax`, `Diff Deleted` y `terminal.ansiRed` (y su par `ansiBrightRed: #ff7a7a`).
4. **Paleta calibrada de 4 acentos en dos temperaturas y asignación de roles sintácticos:**
   - **Amarillo protagonista (`vividYellow: #ffe600`):** calibrado para pantallas estándar 6500 K del Marketplace (y cálido bajo Luz Nocturna 50%); asignado a funciones, métodos, cmdlets, decoradores, títulos y URLs Markdown, cursor, pestaña/Explorer activos y búsqueda principal (`findMatch`).
   - **Oro cálido (`warmGold: #f2c94c`):** strings, números (`constant.numeric`), constantes globales (`variable.readonly.defaultLibrary`, `variable.other.constant`), código inline/bloques Markdown, regex y `findMatchHighlight`.
   - **Cian estructura (`structureCyan: #3fa9cc`):** keywords, `this`/`self`, literales del lenguaje (`constant.language`: `true`, `false`, `null`, `None`), puntuación estructural JSON/YAML/Markdown y controles UI heredados (`button`, `badge`, `git.modified`).
   - **Cian hielo (`iceCyan: #56d4ff`):** tipos, clases, interfaces, genéricos, claves JSON/YAML, selección activa, enlaces e `info`.
   - **Neutros carbón y verde/rojo unificados:** variables (incluyendo `variable.readonly`/`property.readonly` en blanco `#e6e6e6` para evitar ruido `const`/`readonly` en TypeScript y sigilo `$` unificado con variables en PowerShell), propiedades, operadores, comentarios (`#808080`) con contraste controlado, y Diff en 3 roles (`#00e676` inserciones, `#ff5252` eliminaciones, `#b5b5b5` headers/rangos/cambios).
5. **Contraste interactivo diferenciado por temperatura y archivo activo:**
   - **Selección activa:** base cian hielo (`#56d4ff`) con opacidad controlada (`0x33`).
   - **Coincidencias de selección (`selectionHighlight`):** fondo sutil (`0x1a`) con borde nítido (`editor.selectionHighlightBorder` al 50% `0x80`, `3.48:1 >= 3.0:1`) para distinguirlas inequívocamente de la selección activa.
   - **Búsqueda (`findMatch` / `findMatchHighlight`):** gama cálida amarilla (`#ffe600` al 20% `0x33`, `5.07:1` sobre keywords `#3fa9cc`) y oro (`#f2c94c` al 15% `0x26`), generando separación inmediata por temperatura frente a la selección (fría).
   - **Diffs en doble intensidad y 3 colores:** fondo de baja opacidad (`0x14`) para la línea completa y fondo de mayor intensidad para los caracteres exactos insertados (`#00e676` `0x29`) o eliminados (`#ff5252` `0x24`), con headers/rangos/contexto en `#b5b5b5`.
   - **Destaque del archivo activo y controles UI:** pestaña fusionada al editor (`tab.activeBackground: #000000`, `tab.activeForeground`/`tab.activeBorderTop: #ffe600`) y selección en Explorer (`list.activeSelection*`/`list.inactiveSelection*` en `#ffe600` con fondo tenue), manteniendo controles UI heredados (`button`, `badge`, `textLink`, `info`, `git.modified`) en `#3fa9cc`/`#56d4ff`.
   - **Llaves anidadas (`editorBracketHighlight.*`):** no se declaran; se respetan los valores por defecto de VS Code.
6. **Terminal integrada y compatibilidad Oh My Posh:** `terminal.background` se alinea exactamente al Nivel 0 (`level0Frame: #0a0a0a`). La paleta `terminal.ansi*` (16 colores, con `ansiMagenta: #ff9632` y `ansiBrightMagenta: #ffb347`) se armoniza con los neutros y acentos del tema sin interferir con secuencias TrueColor (24-bit) emitidas por Oh My Posh.
7. **Estilo tipográfico con itálicas solo en comentarios y énfasis Markdown:** `italic` se declara únicamente en comentarios (`comment`) y `*énfasis*` de Markdown (`markup.italic.markdown`), omitiendo `fontStyle` en el resto de reglas de código para no sobreescribir preferencias del usuario ni del lenguaje.
8. **Lenguajes prioritarios:** Cobertura de reglas y pruebas enfocada en **Python**, **Markdown**, **PowerShell**, **JSON**, **YAML**, **TypeScript** (con `semanticHighlighting: true`) y **Diff/Git**.
9. **Cero literales hexadecimales fuera de la paleta y cero edición manual del artefacto:** Todo color en los mapeadores proviene de `SemanticPalette` (con utilidades puras de opacidad si aplica). El JSON en `themes/` es un artefacto generado, determinista, idempotente y validado contra deriva.

### 4.3 Componentes Clave y Contratos (Inputs / Outputs)

1. **`SemanticPalette` (`src/palette/`):**
   - *Contrato:* objeto inmutable y tipado (`readonly`) que declara `surfaces` (`SurfaceHierarchy`: `level0Frame`, `level1Focus`, `level2Elevated`), `neutrals` (13 neutros y micro-superficies acromáticas), `accents` (4 acentos calibrados: `vividYellow`, `warmGold`, `structureCyan`, `iceCyan`), `status` (`error`/`deleted`: `#ff5252`, `success`: `#00e676`, `warning`, `info`, `modified`) y `ansi` (16 slots ANSI).
   - *Regla:* única ubicación permitida para constantes hexadecimales `#rrggbb` en minúsculas.
2. **Mapeadores de dominio (`src/theme/`):**
   - *`buildWorkbenchColors(palette: SemanticPalette): WorkbenchColors`*: función pura que genera todas las claves `colors` sin herencia residual (3 planos, micro-superficies, destaque de archivo activo en `#ffe600`, controles UI en `#3fa9cc`/`#56d4ff`, contraste interactivo por temperatura, diffs en doble intensidad, git decorations, diagnósticos y terminal; omite `editorBracketHighlight.*`).
   - *`buildTokenColors(palette: SemanticPalette): readonly TokenColorRule[]`*: función pura que genera las 48 reglas TextMate para los lenguajes prioritarios, con `italic` exclusivamente en comentarios y énfasis Markdown.
   - *`buildSemanticTokenColors(palette: SemanticPalette): SemanticTokenColors`*: función pura que mapea 33 tokens semánticos (incluyendo `selfParameter` respaldado por Microsoft Pylance y `comment` en itálica) manteniendo `const`/`readonly` como variables/propiedades neutras y `variable.readonly.defaultLibrary` en `#f2c94c`.
3. **Ensamblador y generador CLI (`src/theme/` y `src/cli/`):**
   - *`buildThemeDocument(palette: SemanticPalette): ThemeDocument`*: función pura que ensambla el documento con `semanticHighlighting: true` y orden determinista.
   - *`serializeThemeDocument(document: ThemeDocument): string`*: serializa a JSON canónico UTF-8 con indentación fija y salto de línea final LF.
   - *Entrada/Salida CLI:* sin argumentos de red ni timestamps; escribe únicamente en la ruta de salida configurada (`themes/zed-carbon-color-theme.json`).
4. **Módulo de verificación de contraste (`tests/`):**
   - *`calculateContrastRatio(foregroundHex: string, backgroundHex: string): number`*: implementa luminancia relativa y contraste según WCAG 2.1 (W3C), incluyendo composición alfa sobre fondo opaco para colores con canal alfa (`#RRGGBBAA`).

---

## 5. Alcance por Etapas (Control de Scope para Parte B)

* **Etapa Actual (`E1` - MVP publicable):**
  - Bootstrap del proyecto Node.js + TypeScript + Vitest + ESLint + `scripts/verify.ps1` operativo.
  - Definición completa de `SemanticPalette` con jerarquía espacial de 3 superficies carbón neutro (`#000000` / `#0a0a0a` / `#141414`), 13 neutros y micro-superficies, 4 acentos calibrados (`#ffe600`, `#f2c94c`, `#3fa9cc`, `#56d4ff`), estados unificados (`#ff5252`, `#00e676`) y 16 slots ANSI.
  - Generador determinista e idempotente del tema `Zed Carbon Theme` (`themes/zed-carbon-color-theme.json`).
  - Mapeo completo de Workbench sin herencia residual (3 planos, archivo activo en `#ffe600`, controles UI en `#3fa9cc`/`#56d4ff`, selección cian hielo `#56d4ff`, `selectionHighlight` con borde nítido, búsqueda cálida `#ffe600`/`#f2c94c`, diffs doble intensidad, terminal Nivel 0 + ANSI; `editorBracketHighlight.*` delegado a VS Code).
  - Reglas de sintaxis TextMate (48 reglas) y Semantic Highlighting (33 claves con `selfParameter` de Pylance) para los 7 lenguajes prioritarios (Python, Markdown, PowerShell, JSON, YAML, TypeScript y Diff/Git), extendibles en `ADR-007` a lenguajes adicionales con gramática nativa de VS Code (HTML, CSS/SCSS, Go, Rust, C/C++, C#, Java/Kotlin, PHP, Shell/Bash, SQL, `log`/`ini`; sin inyección de gramática propia sobre `plaintext`), con `italic` exclusivamente en comentarios y énfasis Markdown.
  - Suite de pruebas Vitest: contraste WCAG 2.1, validación de esquema JSON de VS Code, determinismo, idempotencia y chequeo de no-deriva.
  - Empaquetado `.vsix` limpio con `@vscode/vsce`, `.vscodeignore` estricto *deny-by-default*, configuración de previsualización en Extension Development Host (`F5`), kit de demo visual local `demo/` (excluido del `.vsix`), documentación pública final (`README.md`, `CHANGELOG.md`, `LICENSE`), metadatos completos de Marketplace (`package.json`) y guía operativa paso a paso para publicación manual del Responsable (`ADR-008`).
* **Fuera de Alcance de la Etapa Actual (`E2+`):**
  - Variantes adicionales del tema (versión clara, alto contraste extremo, versión sin itálicas).
  - Extensión con código runtime en VS Code (comandos interactivos, configuración dinámica de intensidad o cambio en caliente).
  - Temas derivados para otras aplicaciones (Windows Terminal, Zed editor nativo, Neovim, Oh My Posh).
  - Publicación automatizada en CI con tokens en GitHub Actions (en `E1` el empaquetado es verificable y la publicación la ejecuta manualmente el Responsable).

---

## 6. Hoja de Ruta y Grafo de ADRs

### 6.1 Grafo de Dependencias (`E1` - MVP publicable)

```mermaid
flowchart LR
    ADR001["ADR-001: Bootstrap y Generador Base (Medio)"]
    ADR002["ADR-002: Paleta Semantica y WCAG (Bajo)"]
    ADR003["ADR-003: Workbench, Interaccion y Terminal (Bajo)"]
    ADR004["ADR-004: Sintaxis TextMate y Semantica (Bajo)"]
    ADR005["ADR-005: Empaquetado VSIX, Demo Local y Marketplace (Medio)"]
    ADR006["ADR-006: Redefinicion de Paleta y Armonizacion Visual (Bajo)"]
    ADR007["ADR-007: Extension de Soporte Multilenguaje (Bajo)"]
    ADR008["ADR-008: Preparacion de Publicacion Marketplace (Medio)"]

    ADR001 --> ADR002
    ADR002 --> ADR003
    ADR002 --> ADR004
    ADR003 --> ADR005
    ADR004 --> ADR005
    ADR005 --> ADR006
    ADR006 --> ADR007
    ADR007 --> ADR008
```

### 6.2 Plan de ADRs

| ID | Slug | Etapa | Título | Estado | Riesgo | Depende de | Alcance de Implementación (Resumen Parte B) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **ADR-001** | `bootstrap-y-generador-base` | `E1` | Bootstrap del entorno y generador determinista base | `Implemented (10-12-2026)` | Medio | — | Bootstrap Node.js `>= 22.13.0` (LTS activo) + TypeScript estricto + ESLint + Vitest, `scripts/verify.ps1` operativo en verde, contratos base (`SemanticPalette`, `ThemeDocument`, `ThemeBuilder`, `JsonSerializer`), CLI de compilación determinista y pruebas iniciales de determinismo, idempotencia y no-deriva. |
| **ADR-002** | `paleta-semantica-y-contraste-wcag` | `E1` | Paleta semántica carbón neutro y contraste WCAG 2.1 | `Implemented (12-12-2026)` | Bajo | ADR-001 | Definición completa de `SemanticPalette` (3 superficies carbón neutro `level0Frame`/`level1Focus`/`level2Elevated`, neutros, tétrada base, cian hielo, estados con rojo/coral restringido y 16 slots `terminal.ansi*` para Oh My Posh) y módulo/suite de pruebas WCAG 2.1 (`calculateContrastRatio` con composición alfa). |
| **ADR-003** | `workbench-interaccion-y-terminal` | `E1` | Mapeo de Workbench, interacción por temperatura y terminal | `Implemented (12-12-2026)` | Bajo | ADR-002 | Mapeador puro `buildWorkbenchColors(palette)`: 3 niveles de superficie, bordes, contraste interactivo por temperatura (selección azul cielo, `selectionHighlight` con borde nítido, búsqueda ámbar/naranja), diffs en doble intensidad, Git, diagnósticos y terminal Nivel 0 + ANSI, con pruebas WCAG y de esquema. |
| **ADR-004** | `sintaxis-textmate-y-resaltado-semantico` | `E1` | Reglas de sintaxis TextMate y resaltado semántico | `Implemented (12-12-2026)` | Bajo | ADR-002 | Mapeadores puros `buildTokenColors(palette)` y `buildSemanticTokenColors(palette)` con `semanticHighlighting: true` para Python, Markdown, PowerShell, JSON, YAML, TypeScript y Diff/Git; roles estrictos de la tétrada + cian hielo, cero morado, `italic` en comentarios/keywords/parámetros y validación WCAG + esquema VS Code. |
| **ADR-005** | `empaquetado-vsix-y-marketplace` | `E1` | Empaquetado VSIX limpio, demo visual local y preparación para Marketplace | `Implemented (17-12-2026)` | Medio | ADR-003, ADR-004 | Manifiesto de extensión (`name: "zed-carbon-theme"`, `displayName: "Zed Carbon Theme"`, `publisher: "JohaoAndree"`, `engines.vscode: "^1.90.0"`, `contributes.themes`), `@vscode/vsce` como `devDependency`, `.vscodeignore` *deny-by-default*, configuración de Extension Development Host (`.vscode/launch.json`), kit de muestras visuales `demo/` (7 lenguajes prioritarios + checklist, excluido del `.vsix`), documentación/licencia base en inglés (`README.md`, `CHANGELOG.md`, `LICENSE`) y verificación automatizada del `.vsix` real. |
| **ADR-006** | `redefinicion-paleta-y-armonizacion-visual` | `E1` | Redefinición de paleta en negro absoluto y armonización visual | `Implemented (18-12-2026)` | Bajo | ADR-005 | Redefinición de `SemanticPalette` (`#000000`/`#0a0a0a`/`#141414`, 13 neutros/micro-superficies, 4 acentos calibrados `#ffe600`/`#f2c94c`/`#3fa9cc`/`#56d4ff`, rojo/verde unificados `#ff5252`/`#00e676`, 16 ANSI), mapeo integral de Workbench sin herencia residual (archivo activo en `#ffe600`, controles UI en `#3fa9cc`/`#56d4ff`, sin `editorBracketHighlight.*`), 48 reglas TextMate (`italic` solo en comentarios y énfasis Markdown, JSON/YAML en 3 roles cromáticos, Diff en 3 roles), 33 tokens semánticos (`const`/`readonly` neutros, `selfParameter` de Pylance), regeneración determinista y actualización de pruebas WCAG/esquema y checklist `demo/CHECKLIST-VISUAL.md`. |
| **ADR-007** | `extension-soporte-multilenguaje` | `E1` | Extensión de soporte multilenguaje | `Implemented (22-12-2026)` | Bajo | ADR-006 | Extensión de reglas TextMate (y semánticas respaldadas por referencia oficial) para HTML, CSS/SCSS, Go, Rust, C/C++, C#, Java/Kotlin, PHP, Shell/Bash y SQL (más `log`/`ini` con gramática nativa; se documenta el límite nativo de `plaintext` sin inyectar gramáticas propias), verificación empírica de scopes en VS Code, muestras visuales en `demo/`, pruebas WCAG/esquema y regeneración determinista de `themes/zed-carbon-color-theme.json`. |
| **ADR-008** | `preparacion-publicacion-marketplace` | `E1` | Preparación final para publicación en VS Code Marketplace | `Implemented (23-12-2026)` | Medio | ADR-007 | Preparación release `1.0.0` en dos entregas (`p1`/`p2`): generador determinista de `images/icon.png` (`256×256`, Node puro + `SemanticPalette`), metadatos finales de Marketplace (`description`, `keywords`, `galleryBanner` `#0a0a0a` validado contra SSOT, `icon`, `homepage`, `bugs`, `qna`), `.vscodeignore` con lista blanca exacta de 6 archivos, redacción concisa orientada al usuario en `README.md`, `CHANGELOG.md` y texto `About` de GitHub (carbón real, amarillo atardecer, foco activo, UI/UX y nota de Luz Nocturna 50%), guion de 4 capturas (`demo/GUIA-CAPTURAS.md`), guía operativa de publicación manual (`docs/guides/publicacion-marketplace.md`) e integración/validación final de las 4 capturas y el `.vsix` real en `p2`. |

> **Validación visual y cierre de `E1`:** Tras implementar y validar visualmente `ADR-006` sobre `demo/`, la identidad cromática queda aprobada como versión definitiva del tema. El cierre de `E1` se divide en `ADR-007` (extensión multilenguaje, Riesgo Bajo) y `ADR-008` (preparación de metadatos, documentación, activos y guía de publicación manual en Marketplace, Riesgo Medio).

---

## 7. Registro de Evolución del Contexto Maestro

* **09-12-2026:** Creación de la línea base arquitectónica (Fase 2) a partir de las decisiones consolidadas de exploración.
* **09-12-2026:** Desglose de la hoja de ruta `E1` en 5 ADRs con grafo de dependencias y niveles de riesgo (Fase 3).
* **10-12-2026:** Alineación del piso de runtime a `Node.js >= 22.13.0` (LTS activo, descartando Node 20 EOL) y limpieza de línea base de `ADR-001`.
* **11-12-2026:** Cierre de ADR-001 (`Implemented (10-12-2026)`) y aprobación de ADR-002 (`Accepted`, paleta semántica carbón neutro completa y módulo de contraste WCAG 2.1).
* **12-12-2026:** Cierre de ADR-002 (`Implemented (12-12-2026)`) y aprobación de ADR-003 (`Accepted`, mapeo de Workbench, interacción por temperatura y terminal integrada).
* **12-12-2026:** Cierre de ADR-003 (`Implemented (12-12-2026)`) y aprobación de ADR-004 (`Accepted`, sintaxis TextMate, resaltado semántico y resolución de `REV-1`).
* **17-12-2026:** Cierre de ADR-004 (`Implemented (12-12-2026)`), adopción de la Opción A en la hoja de ruta (kit de demo visual local y lanzamiento F5 dentro de ADR-005 con compuerta de ajuste visual previa a capturas y publicación manual) y aprobación de ADR-005 (`Accepted`, empaquetado VSIX, demo visual local y documentación pública en inglés para Marketplace).
* **17-12-2026:** Cierre de ADR-005 (`Implemented (17-12-2026)`) y propuesta de ADR-006 (`Proposed`, redefinición de superficies a negro absoluto `#000000`/`#121212`/`#1e1e1e`, paleta simplificada de 4 acentos vivos + carmesí `#ff2e2e`, cero itálicas en código, destaque de archivo activo y armonización sintáctica tras la inspección visual de la demo).
* **18-12-2026:** Triage de `docs/reviews/adr-006-r0.md` (decisiones `D1`–`D8` del Responsable, cierre de `REV-7` y `REV-10..25`), refactorización y aprobación de `ADR-006` (`Accepted (aprobado el 18-12-2026)`): superficies `#000000`/`#0a0a0a`/`#141414`, calibración de `#ffe600` para Marketplace, consolidación rojo/verde (`#ff5252`/`#00e676`), mapeo integral sin herencia residual, `italic` solo en comentarios y énfasis Markdown, `const`/`readonly` neutros, `selfParameter` respaldado por Microsoft Pylance, `constant.language` en `#3fa9cc`, y omisión deliberada de `editorBracketHighlight.*`.
* **21-12-2026:** Cierre de `ADR-006` (`Implemented (18-12-2026)`) tras validación visual definitiva en `demo/`, evaluación técnica descartando inyección de gramática propia sobre `plaintext` (manteniendo tema 100% declarativo) e incorporación en la hoja de ruta `E1` de `ADR-007` (`extension-soporte-multilenguaje`, Riesgo Bajo) y `ADR-008` (`preparacion-publicacion-marketplace`, Riesgo Medio).
* **21-12-2026:** Aprobación de `ADR-007` (`Accepted (aprobado el 21-12-2026)`): extensión modular declarativa en `src/theme/extended-language-token-colors.ts` (39 reglas TextMate nuevas, 87 en total), 4 tokens semánticos oficiales (`builtinType`, `lifetime`, `label`, `event`; 37 en total), 16 muestras sintéticas en `demo/` (excluidas del `.vsix`) y documentación del límite nativo de `plaintext`.
* **22-12-2026:** Cierre de `ADR-007` (`Implemented (22-12-2026)`) tras merge y tag `adr-007-hecho`, y aprobación de `ADR-008` (`Accepted (aprobado el 22-12-2026)`, Riesgo Medio, 2 entregas `p1`/`p2`) para cierre release `1.0.0`, icono determinista `256×256` PNG, `galleryBanner` `#0a0a0a`, redacción orientada al usuario (Marketplace, GitHub y `README.md` con nota de Luz Nocturna 50%), 4 capturas reales y guía de publicación manual.
* **23-12-2026:** Cierre de `ADR-008` (`Implemented (23-12-2026)`) tras merge y tags `adr-008-p1-hecho` y `adr-008-p2-hecho`, completando todos los ADRs de la etapa `E1`.
