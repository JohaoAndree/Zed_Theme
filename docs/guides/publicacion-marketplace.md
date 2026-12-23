# Guia Operativa de Publicacion — GitHub y VS Code Marketplace

Esta guia reune los pasos manuales reservados al Responsable para actualizar los metadatos del repositorio en GitHub y publicar `zed-carbon-theme` `1.0.0` en el VS Code Marketplace. Este archivo esta excluido del paquete `.vsix` mediante `.vscodeignore` (`docs/`).

## 1. Metadatos del repositorio en GitHub (`About` y `Topics`)

Actualiza manualmente la seccion **About** del repositorio `JohaoAndree/Zed_Theme` con estos valores exactos:

- **Description** (151 caracteres, copiar literal):

  ```text
  True carbon dark theme for VS Code with sunset-yellow accents, WCAG 2.1 contrast, rapid active-element focus, and vivid colors for a sharper UI and UX.
  ```

- **Topics:**
  `vscode-theme`, `dark-theme`, `color-theme`, `carbon`, `wcag`, `visual-studio-code`, `zed`

- **Visibilidad obligatoria (repositorio publico):** confirma que `JohaoAndree/Zed_Theme` sea **publico** antes de ejecutar `vsce publish`. Las capturas de `README.md` se reescriben automaticamente a URLs HTTPS de GitHub (`raw`) y el Marketplace no puede cargarlas si el repositorio es privado.

## 2. Prerrequisitos y seguridad de credenciales

1. Crea una organizacion en **Azure DevOps** si aun no dispones de una.
2. Registra el publisher **`JohaoAndree`** en el Visual Studio Marketplace Management Portal (debe coincidir exactamente con `package.json`).
3. Emite un **Personal Access Token (PAT)** en Azure DevOps con:
   - Organizacion: **All accessible organizations** (elegir una organizacion concreta provoca errores 401/403 al publicar segun *Publishing Extensions*).
   - Alcance minimo exclusivo: **`Marketplace -> Manage`**.
   - Expiracion corta recomendada (por ejemplo, 30 dias).
   - **Aviso de vigencia:** segun la documentacion oficial de VS Code (*Publishing Extensions*), los PAT globales de Azure DevOps se retiran el **27-01-2027** y ya no se recomiendan. La publicacion de `1.0.0` esta prevista para el **23-12-2026** (antes de esa fecha); mas adelante se realizara la actualizacion correspondiente para migrar a otro metodo (OIDC, Entra ID o subida manual del `.vsix`).
4. **Higiene de secretos:** nunca guardes el PAT en archivos del repositorio, `.env`, scripts, workflows ni commits. Introducelo solo de forma interactiva con `npx vsce login JohaoAndree` o mediante una variable de entorno efimera de tu terminal local.

## 3. Verificacion previa a publicar (en `main` tras fusionar `p2`)

Ejecuta desde la raiz del repositorio sobre `main` actualizado:

1. Confirma el arbol limpio y las 4 capturas presentes en `images/screenshots/`:

   ```powershell
   git status
   ```

2. Ejecuta la compuerta completa en verde:

   ```powershell
   pwsh scripts/verify.ps1
   ```

3. Verifica que `@vscode/vsce` incluya exactamente los 6 archivos permitidos (sin `images/screenshots/`, `demo/` ni `docs/`):

   ```powershell
   npx vsce ls --no-dependencies
   ```

   Salida esperada:
   - `CHANGELOG.md`
   - `LICENSE`
   - `package.json`
   - `README.md`
   - `images/icon.png`
   - `themes/zed-carbon-color-theme.json`

4. Prueba el paquete localmente antes de publicarlo:

   ```powershell
   npm run package
   code --install-extension zed-carbon-theme-1.0.0.vsix
   ```

   Confirma visualmente el tema en VS Code y elimina el archivo `.vsix` local despues de probarlo para mantener el arbol limpio.

## 4. Publicacion manual y verificacion post-publicacion

1. Publica la version `1.0.0` (manual, desde tu terminal local):

   ```powershell
   npx vsce publish --no-dependencies --githubBranch main
   ```

2. Una vez procesada la extension en el Marketplace, inspecciona:
   `https://marketplace.visualstudio.com/items?itemName=JohaoAndree.zed-carbon-theme`
   - [ ] Icono `256x256` nitido en `#0a0a0a` / `#000000` / `#ffe600`.
   - [ ] Banner `galleryBanner` oscuro en `#0a0a0a`.
   - [ ] Las 4 capturas reales cargan correctamente via HTTPS (`images/screenshots/01..04-*.png`).
   - [ ] Nota visible recomendando **Night Light / Blue Light Filter at 50%**.
   - [ ] Instalacion correcta desde la vista Extensions (`Ctrl+Shift+X`) de VS Code.

3. Crea el tag y release **`v1.0.0`** en GitHub apuntando al commit publicado en `main`, adjuntando un resumen basado en `CHANGELOG.md`.
