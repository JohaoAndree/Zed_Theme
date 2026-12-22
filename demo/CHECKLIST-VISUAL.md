# Checklist de Inspeccion Visual — Zed Carbon Theme

Esta guia permite al Responsable validar visualmente el tema en una instancia real de VS Code antes de generar capturas finales o publicar en el Marketplace (alineada a `ADR-006` y `ADR-007`).

## 1. Como lanzar la demo

### Opcion A: Extension Development Host (`F5`)
1. Abre la raiz del repositorio en VS Code.
2. Presiona `F5` (configuracion **"Previsualizar Zed Carbon Theme"** en `.vscode/launch.json`).
3. En la nueva ventana de VS Code abierta directamente sobre `demo/`, selecciona **Zed Carbon Theme** con `Ctrl+K Ctrl+T`.

### Opcion B: Instalacion local del paquete `.vsix`
1. Ejecuta `npm run package` en la raiz del repositorio.
2. Instala el paquete generado: `code --install-extension zed-carbon-theme-0.1.0.vsix`.
3. Selecciona **Zed Carbon Theme** (`Ctrl+K Ctrl+T`) y abre la carpeta `demo/`.

## 2. Puntos de verificacion visual

- [ ] **Jerarquia de 3 superficies en negro absoluto:**
  - Nivel 1 (foco): lienzo principal del editor (`#000000`), gutter, minimapa y pestana activa.
  - Nivel 0 (marco): Activity Bar, Status Bar, panel lateral y Terminal integrada (`#0a0a0a`).
  - Nivel 2 (elevado): Command Palette (`Ctrl+Shift+P`), autocompletado (`Ctrl+Space`), menus y hovers (`#141414`).
- [ ] **Paleta calibrada de 4 acentos + rojo/verde unificados:**
  - Amarillo protagonista `#ffe600` (calibrado para pantallas sRGB 6500 K del Marketplace), oro calido para datos `#f2c94c`, cian estructura `#3fa9cc`, cian hielo para tipos `#56d4ff`, rojo `#ff5252` y verde `#00e676`.
  - Archivo activo destacado en `#ffe600` tanto en pestana fusionada (`tab.activeBorderTop` / `tab.activeForeground`) como en el Explorer (`list.activeSelection*` / `list.inactiveSelection*`).
- [ ] **Ausencia de morado en reglas del tema y llaves anidadas por defecto:**
  - Revisar UI, sintaxis, badges, iconos y terminal: cero morado declarado en el tema; rojo reservado solo a errores, eliminaciones Git/Diff y `terminal.ansiRed`/`ansiBrightRed`.
  - Llaves anidadas (`editorBracketHighlight.*`) quedan delegadas a los valores por defecto de VS Code.
- [ ] **Separacion por temperatura en el editor (`demo/python-sample.py`, `demo/typescript-sample.ts`):**
  - Seleccionar `target_metric` o `selectedEntry`: la seleccion activa es cian hielo frio (`#56d4ff`); las demas ocurrencias (`selectionHighlight`) muestran fondo sutil con **borde nitido al 50%**.
  - Abrir busqueda (`Ctrl+F`) sobre el mismo identificador: las coincidencias usan **amarillo/oro calido** (`#ffe600` / `#f2c94c`), claramente diferenciables de la seleccion fria.
- [ ] **Tipografia e italicas:**
  - Italica reservada exclusivamente a **comentarios** y `*enfasis*` en Markdown (excepcion aceptada en `ADR-007`: los timestamps de `demo/log-sample.log` heredan italica porque `extensions/log` emite `comment log.date`).
  - Sin `fontStyle` en keywords, parametros, operadores, `this`/`self` ni el resto del codigo.
  - Simbolo `@deprecated` (`legacyFormatEntry` en `demo/typescript-sample.ts`) con tachado (`strikethrough`).
- [ ] **Cobertura de los 7 lenguajes prioritarios:**
  - **TypeScript (`demo/typescript-sample.ts`):** `const` y `readonly` (`variable.readonly`, `property.readonly`) en blanco neutro `#e6e6e6`; constantes de libreria por defecto en `#f2c94c`.
  - **Python (`demo/python-sample.py`):** decoradores y funciones en `#ffe600`, `self` (`selfParameter`) en `#3fa9cc`.
  - **PowerShell (`demo/powershell-sample.ps1`):** `$variable` y su sigilo unificados en blanco neutro `#e6e6e6`.
  - **JSON y YAML (`demo/json-sample.json`, `demo/yaml-sample.yaml`):** 3 roles cromaticos (claves `#56d4ff`, strings y numeros `#f2c94c`, booleanos/`null` y puntuacion estructural `#3fa9cc`).
  - **Markdown (`demo/markdown-sample.md`):** encabezados y URLs en `#ffe600`, `*enfasis*` en italica, codigo en `#f2c94c`, citas en `#b5b5b5`.
  - **Diff (`demo/diff-sample.diff` y vista Git Diff):** 3 roles (`#00e676` inserciones, `#ff5252` eliminaciones, `#b5b5b5` cambios/cabeceras/rangos) y doble intensidad en inserciones/eliminaciones.
- [ ] **Terminal integrada (Nivel 0) + Oh My Posh:**
  - Abrir la terminal (`` Ctrl+` ``) y comprobar que el fondo coincide con Nivel 0 (`#0a0a0a`) y que los 16 colores ANSI conviven con el prompt TrueColor sin perdida de legibilidad.

## 3. Inspeccion multilenguaje (ADR-007)

Para verificar empiricamente los scopes TextMate y tokens semanticos en VS Code:
1. Abre una muestra en el Extension Development Host (`F5`).
2. Ejecuta **`Developer: Inspect Editor Tokens and Scopes`** desde la Command Palette (`Ctrl+Shift+P`).
3. Posiciona el cursor sobre el constructo y comprueba el scope emitido, la regla aplicada y el color final.

- [ ] **Web (HTML, CSS y SCSS):**
  - `demo/html-sample.html`: en `<!DOCTYPE html>` solo `DOCTYPE` sale en `#3fa9cc` (`<!` y `>` en `#9a9a9a`, `html` en `#e6e6e6`), etiquetas HTML en `#56d4ff`, entidades (`&amp;`, `&copy;`) en `#f2c94c`.
  - `demo/css-sample.css`: selectores `.class`/`#id` en `#ffe600`, pseudoselectores `:hover`/`::before` y `@media`/unidades en `#3fa9cc`, propiedades en `#56d4ff`, valores/colores en `#f2c94c`, `--custom-property` en `#e6e6e6`.
  - `demo/scss-sample.scss`: `$variable` en `#e6e6e6`, `@mixin`/`@include` en `#3fa9cc`, `.card` no anidado en `#ffe600` (en selectores anidados, `&` sale en `#56d4ff`, `__title` en `#9a9a9a` y `focus` en `#3fa9cc`).
- [ ] **Sistemas y JVM (Go, Rust, C, C++, C#, Java y Kotlin):**
  - `demo/go-sample.go`: primitivos (`int`, `string`, `bool`, `error`) y el nombre de paquete `palette` en `#56d4ff` (la palabra clave `package` sale en `#3fa9cc`); etiqueta `ScanLoop` en `#e6e6e6` solo con gramatica TextMate (`#3fa9cc` cuando un servidor de lenguaje emite el token semantico `label`).
  - `demo/rust-sample.rs`: primitivos y `builtinType` en `#56d4ff`, macros (`macro_rules!`, `println!`) en `#ffe600` (`derive` queda en `#e6e6e6` con la gramatica TextMate integrada), lifetimes `<'a>` en `#3fa9cc`.
  - `demo/c-sample.c`: directivas (`#include`, `#define`) en `#3fa9cc`, macros en `#ffe600`, primitivos en `#56d4ff`.
  - `demo/cpp-sample.cpp`: `std::` y primitivos en `#56d4ff`, directivas en `#3fa9cc`.
  - `demo/csharp-sample.cs`: primitivos en `#56d4ff`, `#region` en `#3fa9cc` (en `#nullable`, `#` sale en `#3fa9cc` y la palabra `nullable` en `#e6e6e6` con gramatica sola), variables/propiedades/eventos en `#e6e6e6`, miembros de enum en `#f2c94c`.
  - `demo/java-sample.java`: anotaciones (`@Override`, `@Deprecated`) en `#ffe600`, primitivos/genericos/arreglos en `#56d4ff`, puntuacion `@` en `#3fa9cc`.
  - `demo/kotlin-sample.kt`: *Nota de gramatica externa.* VS Code no incluye gramatica integrada para Kotlin; instala una extension de lenguaje (p. ej. `fwcd.kotlin`) para validar `@Deprecated`, `data class` y tipos anulables.
- [ ] **Scripting, datos, logs y texto plano:**
  - `demo/php-sample.php`: `<?php` en `#3fa9cc`, tipos/namespaces en `#56d4ff`, `$variable` en `#e6e6e6`, `$this` preservado en `#3fa9cc`.
  - `demo/shell-sample.sh`: builtins/comandos en `#ffe600` (`export` y `local` en `#3fa9cc` con gramatica integrada), banderas (`--strict`, `-n`) y variables (`$1`, `${target_file}`) en `#e6e6e6`.
  - `demo/sql-sample.sql`: tipos (`INT`, `VARCHAR`, `TIMESTAMP`, `BOOLEAN`) en `#56d4ff`, funciones (`COUNT`, `AVG`) en `#ffe600`; con gramatica integrada sola, el nombre de tabla sale en `#ffe600` en `CREATE TABLE` y en `#e6e6e6` en `FROM`.
  - `demo/ini-sample.ini`: encabezados `[section]` en `#ffe600` (negrita), claves en `#56d4ff`, separadores en `#3fa9cc`.
  - `demo/log-sample.log`: `ERROR` en `#ff5252`, `WARN` en `#f2c94c`, `INFO` en `#56d4ff`, `DEBUG` (`token.debug-token`) en `#9a9a9a` (cero morado; `VERBOSE` sale en `#e6e6e6` con la gramatica integrada), timestamps en `#b5b5b5` (en italica heredada de `comment log.date`, efecto aceptado) y constantes en `#f2c94c`. *Nota:* los scopes `log.date` y `log.constant` funcionan de forma nativa en VS Code mediante la gramatica integrada `extensions/log` (`text.log`), sin requerir extension externa.
  - `demo/plaintext-sample.txt`: *Limite nativo de `plaintext`.* VS Code no asigna gramatica TextMate a `*.txt`; este tema no inyecta gramaticas sobre `text.plain`, por lo que se renderiza en blanco neutro `#e6e6e6` sobre `#000000` (`16.84:1`).
