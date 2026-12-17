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
4. **Baja fatiga visual y jerarquía espacial clara (Prioridad Media-Alta):** Superficies en carbón neutro sin tinte morado, separando marco, foco y capas elevadas mediante luminancia controlada, y diferenciando interacción por temperatura de color (selección fría vs. búsqueda cálida).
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
        Palette["SemanticPalette (Superficies, Tetrada, Estados)"]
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
- `SurfaceHierarchy`: jerarquía de 3 niveles de luminancia en carbón neutro (`level0Frame`, `level1Focus`, `level2Elevated`).
- `SemanticPalette`: fuente única de verdad de todos los colores nombrados del tema (superficies, neutros de texto/borde, tétrada base, acento de tipos, estados y slots ANSI).
- `WorkbenchColors`: diccionario tipado que mapea tokens de `SemanticPalette` a claves `colors` del workbench de VS Code.
- `TokenColorRule`: regla individual de resaltado sintáctico TextMate (`name`, `scope`, `settings`).
- `SemanticTokenColors`: mapa de resaltado semántico de VS Code (`semanticTokenColors`) para lenguajes con soporte semántico (prioritariamente TypeScript).
- `ThemeDocument`: representación estructurada del tema de VS Code (`$schema`, `name`, `type`, `semanticHighlighting`, `colors`, `tokenColors`, `semanticTokenColors`).
- `ThemeBuilder`: función pura que construye un `ThemeDocument` determinista a partir de `SemanticPalette`.
- `ContrastReport`: resultado verificable del cálculo de luminancia relativa y ratio de contraste WCAG 2.1 entre pares primer plano / fondo.

### 4.2 Reglas de Negocio / Dominio Inviolables

1. **Carbón neutro sin tinte morado:** Todas las superficies base y neutros de texto/borde deben ser carbón neutro (sin componente cromática morada/violeta).
2. **Jerarquía estricta de 3 superficies:**
   - **Nivel 0 (marco):** `sideBar`, `terminal`, `panel` y `activityBar` comparten exactamente el mismo tono oscuro base (`level0Frame`).
   - **Nivel 1 (foco):** `editor` y pestaña activa (`tab.activeBackground`) son ligeramente más luminosos (`level1Focus`) para constituir la superficie protagonista.
   - **Nivel 2 (elevado):** widgets flotantes, hovers y menús desplegables utilizan un nivel superior diferenciado (`level2Elevated`).
3. **Prohibición de morado y restricción de rojo/coral:**
   - **Cero morado:** no se usa morado/violeta/púrpura en ningún rol de UI, sintaxis ni resaltado semántico. (*Nota de diseño:* en los 16 slots `terminal.ansi*`, el mapeo de `ansiMagenta` / `ansiBrightMagenta` se resolverá en el ADR de paleta armonizando con la paleta sin introducir tintes morados dominantes en la UI.)
   - **Rojo/coral restringido:** reservado exclusivamente a errores/diagnósticos, eliminaciones en Git/Diff y `terminal.ansiRed` (y su par `ansiBrightRed`).
4. **Tétrada base y asignación de roles sintácticos:**
   - **Ámbar dorado:** funciones y cmdlets.
   - **Naranja terracota:** números, constantes y flags.
   - **Menta / Turquesa:** strings y literales.
   - **Azul cielo:** keywords, estructura y claves (p. ej. propiedades JSON/YAML).
   - **Cian hielo:** tipos y clases.
   - **Neutros carbón:** identificadores estándar, puntuación equilibrada y comentarios con contraste controlado.
5. **Contraste interactivo diferenciado por temperatura:**
   - **Selección activa:** base azul cielo con opacidad controlada.
   - **Coincidencias de selección (`selectionHighlight`):** fondo sutil con borde nítido (`editor.selectionHighlightBorder`) para distinguirlas inequívocamente de la selección activa.
   - **Búsqueda (`findMatch` / `findMatchHighlight`):** gama ámbar/naranja (cálida), generando separación inmediata por temperatura frente a la selección (fría).
   - **Diffs en doble intensidad:** fondo de baja opacidad para la línea completa y fondo de mayor intensidad para los caracteres exactos insertados o eliminados.
6. **Terminal integrada y compatibilidad Oh My Posh:** `terminal.background` se alinea exactamente al Nivel 0 (`level0Frame`). La paleta `terminal.ansi*` (16 colores) se armoniza con los neutros y acentos del tema sin interferir con secuencias TrueColor (24-bit) emitidas por Oh My Posh.
7. **Estilo tipográfico obligatorio:** `fontStyle: "italic"` aplicado de forma consistente a **comentarios**, **keywords** y **parámetros**.
8. **Lenguajes prioritarios:** Cobertura de reglas y pruebas enfocada en **Python**, **Markdown**, **PowerShell**, **JSON**, **YAML**, **TypeScript** (con `semanticHighlighting: true`) y **Diff/Git**.
9. **Cero literales hexadecimales fuera de la paleta y cero edición manual del artefacto:** Todo color en los mapeadores proviene de `SemanticPalette` (con utilidades puras de opacidad si aplica). El JSON en `themes/` es un artefacto generado, determinista, idempotente y validado contra deriva.

### 4.3 Componentes Clave y Contratos (Inputs / Outputs)

1. **`SemanticPalette` (`src/palette/`):**
   - *Contrato:* objeto inmutable y tipado (`readonly`) que declara `surfaces` (`SurfaceHierarchy`), `neutrals`, `accents` (tétrada + cian hielo), `status` (error, warning, info, success/added, modified, deleted) y `ansi` (16 slots ANSI).
   - *Regla:* única ubicación permitida para constantes hexadecimales `#RRGGBB`.
2. **Mapeadores de dominio (`src/theme/`):**
   - *`buildWorkbenchColors(palette: SemanticPalette): WorkbenchColors`*: función pura que genera todas las claves `colors` (superficies de 3 niveles, bordes, selección, búsqueda, diffs en doble intensidad, git decorations, diagnósticos y terminal).
   - *`buildTokenColors(palette: SemanticPalette): readonly TokenColorRule[]`*: función pura que genera reglas TextMate para los lenguajes prioritarios, aplicando `italic` a comentarios, keywords y parámetros.
   - *`buildSemanticTokenColors(palette: SemanticPalette): SemanticTokenColors`*: función pura que mapea tokens semánticos (TypeScript y lenguajes compatibles) preservando la misma asignación de roles y `italic` en parámetros.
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
  - Definición completa de `SemanticPalette` con jerarquía de 3 superficies carbón neutro, tétrada base, cian hielo, estados y slots ANSI.
  - Generador determinista e idempotente del tema `Zed Carbon Theme` (`themes/zed-carbon-color-theme.json`).
  - Mapeo completo de Workbench (3 niveles, selección azul cielo, `selectionHighlight` con borde nítido, búsqueda ámbar/naranja, diffs doble intensidad, terminal Nivel 0 + ANSI).
  - Reglas de sintaxis TextMate y Semantic Highlighting para Python, Markdown, PowerShell, JSON, YAML, TypeScript y Diff/Git, con `italic` en comentarios, keywords y parámetros.
  - Suite de pruebas Vitest: contraste WCAG 2.1, validación de esquema JSON de VS Code, determinismo, idempotencia y chequeo de no-deriva.
  - Empaquetado `.vsix` limpio con `@vscode/vsce`, `.vscodeignore` estricto *deny-by-default*, configuración de previsualización en Extension Development Host (`F5`), kit de demo visual local `demo/` (7 lenguajes prioritarios + checklist de inspección, excluido del `.vsix`) y documentación/licencia base listos para revisión visual en vivo, instalación local y preparación de publicación manual en VS Code Marketplace (con compuerta opcional de ajuste visual fino antes de capturas finales y publicación).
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

    ADR001 --> ADR002
    ADR002 --> ADR003
    ADR002 --> ADR004
    ADR003 --> ADR005
    ADR004 --> ADR005
```

### 6.2 Plan de ADRs

| ID | Slug | Etapa | Título | Estado | Riesgo | Depende de | Alcance de Implementación (Resumen Parte B) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **ADR-001** | `bootstrap-y-generador-base` | `E1` | Bootstrap del entorno y generador determinista base | `Implemented (10-12-2026)` | Medio | — | Bootstrap Node.js `>= 22.13.0` (LTS activo) + TypeScript estricto + ESLint + Vitest, `scripts/verify.ps1` operativo en verde, contratos base (`SemanticPalette`, `ThemeDocument`, `ThemeBuilder`, `JsonSerializer`), CLI de compilación determinista y pruebas iniciales de determinismo, idempotencia y no-deriva. |
| **ADR-002** | `paleta-semantica-y-contraste-wcag` | `E1` | Paleta semántica carbón neutro y contraste WCAG 2.1 | `Implemented (12-12-2026)` | Bajo | ADR-001 | Definición completa de `SemanticPalette` (3 superficies carbón neutro `level0Frame`/`level1Focus`/`level2Elevated`, neutros, tétrada base, cian hielo, estados con rojo/coral restringido y 16 slots `terminal.ansi*` para Oh My Posh) y módulo/suite de pruebas WCAG 2.1 (`calculateContrastRatio` con composición alfa). |
| **ADR-003** | `workbench-interaccion-y-terminal` | `E1` | Mapeo de Workbench, interacción por temperatura y terminal | `Implemented (12-12-2026)` | Bajo | ADR-002 | Mapeador puro `buildWorkbenchColors(palette)`: 3 niveles de superficie, bordes, contraste interactivo por temperatura (selección azul cielo, `selectionHighlight` con borde nítido, búsqueda ámbar/naranja), diffs en doble intensidad, Git, diagnósticos y terminal Nivel 0 + ANSI, con pruebas WCAG y de esquema. |
| **ADR-004** | `sintaxis-textmate-y-resaltado-semantico` | `E1` | Reglas de sintaxis TextMate y resaltado semántico | `Implemented (12-12-2026)` | Bajo | ADR-002 | Mapeadores puros `buildTokenColors(palette)` y `buildSemanticTokenColors(palette)` con `semanticHighlighting: true` para Python, Markdown, PowerShell, JSON, YAML, TypeScript y Diff/Git; roles estrictos de la tétrada + cian hielo, cero morado, `italic` en comentarios/keywords/parámetros y validación WCAG + esquema VS Code. |
| **ADR-005** | `empaquetado-vsix-y-marketplace` | `E1` | Empaquetado VSIX limpio, demo visual local y preparación para Marketplace | `Accepted (aprobado el 17-12-2026)` | Medio | ADR-003, ADR-004 | Manifiesto de extensión (`name: "zed-carbon-theme"`, `displayName: "Zed Carbon Theme"`, `publisher: "JohaoAndree"`, `engines.vscode: "^1.90.0"`, `contributes.themes`), `@vscode/vsce` como `devDependency`, `.vscodeignore` *deny-by-default*, configuración de Extension Development Host (`.vscode/launch.json`), kit de muestras visuales `demo/` (7 lenguajes prioritarios + checklist, excluido del `.vsix`), documentación/licencia base en inglés (`README.md`, `CHANGELOG.md`, `LICENSE`) y verificación automatizada del `.vsix` real. |

> **Compuerta de validación visual (Opción A):** Tras implementar `ADR-005`, el Responsable evaluará el tema en vivo en VS Code (`F5` sobre `demo/` o instalación local del `.vsix` con su prompt Oh My Posh). De requerirse ajustes cromáticos o de interacción, se abrirá un `ADR-006` (Riesgo Bajo) sobre `src/palette/` y `src/theme/` antes de tomar capturas finales, agregar icono y ejecutar la publicación manual en el Marketplace.

---

## 7. Registro de Evolución del Contexto Maestro

* **09-12-2026:** Creación de la línea base arquitectónica (Fase 2) a partir de las decisiones consolidadas de exploración.
* **09-12-2026:** Desglose de la hoja de ruta `E1` en 5 ADRs con grafo de dependencias y niveles de riesgo (Fase 3).
* **10-12-2026:** Alineación del piso de runtime a `Node.js >= 22.13.0` (LTS activo, descartando Node 20 EOL) y limpieza de línea base de `ADR-001`.
* **11-12-2026:** Cierre de ADR-001 (`Implemented (10-12-2026)`) y aprobación de ADR-002 (`Accepted`, paleta semántica carbón neutro completa y módulo de contraste WCAG 2.1).
* **12-12-2026:** Cierre de ADR-002 (`Implemented (12-12-2026)`) y aprobación de ADR-003 (`Accepted`, mapeo de Workbench, interacción por temperatura y terminal integrada).
* **12-12-2026:** Cierre de ADR-003 (`Implemented (12-12-2026)`) y aprobación de ADR-004 (`Accepted`, sintaxis TextMate, resaltado semántico y resolución de `REV-1`).
* **17-12-2026:** Cierre de ADR-004 (`Implemented (12-12-2026)`), adopción de la Opción A en la hoja de ruta (kit de demo visual local y lanzamiento F5 dentro de ADR-005 con compuerta de ajuste visual previa a capturas y publicación manual) y aprobación de ADR-005 (`Accepted`, empaquetado VSIX, demo visual local y documentación pública en inglés para Marketplace).
