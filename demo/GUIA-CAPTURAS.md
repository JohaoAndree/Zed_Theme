# Guia de Capturas Reales — Zed Carbon Theme

Esta guia define exactamente las 4 capturas reales en VS Code que se integraran en `README.md` durante la entrega `p2` de `ADR-008`. Este archivo esta excluido del paquete `.vsix` mediante `.vscodeignore` (`demo/`).

## 1. Condiciones comunes de captura

- **Entorno:** lanza VS Code en Extension Development Host (`F5`, configuracion en `.vscode/launch.json`) o con el paquete local `zed-carbon-theme-1.0.0.vsix` instalado sobre la carpeta `demo/`.
- **Resolucion y proporcion:** `1600x900` o `1920x1080` (`16:9`), con zoom de VS Code en `0`.
- **Formato y peso:** PNG (`<= 2 MB` por archivo; ideal `< 500 KB`).
- **Calibracion de color:** desactivar **Luz Nocturna** / filtro de luz azul durante la captura para que los pixeles PNG conserven los valores sRGB fieles en el VS Code Marketplace.
- **Privacidad y limpieza:** ocultar o evitar rutas locales personales, nombres de usuario del sistema, pestanas ajenas y cualquier credencial o token visible (especialmente en la terminal).
- **Tema activo:** confirmar **Zed Carbon Theme** seleccionado (`Ctrl+K Ctrl+T`).

## 2. Lista exacta de las 4 capturas

Guarda cada imagen con la ruta y el nombre exacto dentro de `images/screenshots/`:

### 1. `images/screenshots/01-workbench-hero.png`
- **Objetivo:** workbench principal y foco activo.
- **Archivos de `demo/`:** `demo/typescript-sample.ts` (opcional en vista dividida junto a `demo/python-sample.py`).
- **Composicion:**
  - Explorer lateral abierto mostrando el archivo activo destacado en `#ffe600`.
  - Pestana activa fusionada sobre `#000000` con borde superior `#ffe600`.
  - Marco de workbench (`Activity Bar`, `Status Bar`, panel lateral) en `#0a0a0a`.
  - Codigo visible con los 4 acentos vividos (`#ffe600`, `#f2c94c`, `#3fa9cc`, `#56d4ff`).

### 2. `images/screenshots/02-interaction-temperature.png`
- **Objetivo:** interaccion por temperatura (seleccion fria vs. busqueda calida).
- **Archivos de `demo/`:** `demo/python-sample.py` (o `demo/typescript-sample.ts`).
- **Composicion:**
  - Seleccionar un identificador repetido (`target_metric` o `selectedEntry`) para mostrar la seleccion fria (`#56d4ff`) y sus ocurrencias (`selectionHighlight`) con borde nitido.
  - Abrir el cuadro de busqueda (`Ctrl+F`) buscando **otro** simbolo repetido visible en pantalla para mostrar simultaneamente las coincidencias calidas (`#ffe600` / `#f2c94c`).

### 3. `images/screenshots/03-diff-and-terminal.png`
- **Objetivo:** Diff en doble intensidad y Terminal integrada Nivel 0.
- **Archivos de `demo/`:** `demo/diff-sample.diff` (o vista Git Diff equivalente).
- **Composicion:**
  - Panel superior mostrando inserciones y eliminaciones en doble intensidad (`#00e676` / `#ff5252`) con encabezados neutros.
  - Terminal integrada abierta abajo (`` Ctrl+` ``) sobre el mismo fondo carbon `#0a0a0a` del marco, mostrando el prompt Oh My Posh y salida ANSI limpia sin rutas privadas ni secretos.

### 4. `images/screenshots/04-multilanguage-and-palette.png`
- **Objetivo:** cobertura multilenguaje y capas elevadas (`#141414`).
- **Archivos de `demo/`:** vista dividida con dos lenguajes contrastantes (`demo/rust-sample.rs` o `demo/html-sample.html` junto a `demo/css-sample.css` o `demo/json-sample.json`).
- **Composicion:**
  - Dos editores lado a lado exhibiendo contraste y colores vividos entre gramaticas distintas.
  - Command Palette (`Ctrl+Shift+P`) abierta o un hover activo desplegado sobre superficie elevada `#141414`, sin tapar por completo el codigo de fondo.

## 3. Verificacion antes de iniciar `p2`

- [ ] Existen exactamente 4 archivos PNG en `images/screenshots/` (`01-workbench-hero.png`, `02-interaction-temperature.png`, `03-diff-and-terminal.png`, `04-multilanguage-and-palette.png`).
- [ ] Cada archivo supera `800x450` px y pesa `<= 2 MB`.
- [ ] Luz Nocturna estuvo desactivada al tomar las capturas.
- [ ] Ninguna captura contiene datos personales, rutas privadas ni credenciales.
