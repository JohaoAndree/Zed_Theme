# Zed Carbon Theme

A neutral carbon dark theme for Visual Studio Code, deterministically compiled from a single semantic palette with WCAG 2.1 verified contrast and low visual fatigue.

## Features

- **Three-Surface Neutral Carbon Hierarchy:** Distinct neutral carbon elevations separating the workbench frame (sidebars, panels, and integrated terminal), the primary editor focus canvas, and elevated widgets (command palette, autocomplete, and hovers).
- **Temperature-Separated Interactions:** Cool sky-blue active selection, crisp bordered `selectionHighlight` occurrences, and warm amber/orange search match highlights so overlapping states remain immediately distinguishable.
- **Dual-Intensity Diffs & Diagnostics:** Clear green/red diff backgrounds and foregrounds with reserved error/warning/info cues.
- **Typography & Italics:** `italic` font style applied to comments, control/declaration keywords, and function parameters, plus strikethrough on `@deprecated` semantic tokens.
- **Priority Language Coverage:** Tuned TextMate and semantic token rules for **Python**, **Markdown**, **PowerShell**, **JSON**, **YAML**, **TypeScript**, and **Diff**.
- **TrueColor Terminal Harmony:** Integrated terminal ANSI palette designed to coexist cleanly with TrueColor prompts such as Oh My Posh.

## Local Installation (`.vsix`)

1. Package the extension locally:

   ```bash
   npm run package
   ```

2. Install the generated `.vsix` file in VS Code:

   ```bash
   code --install-extension zed-carbon-theme-0.1.0.vsix
   ```

3. Open the Color Theme picker (`Ctrl+K Ctrl+T`) and select **Zed Carbon Theme**.

## Development & Build

- `npm run build` — Compiles the TypeScript theme generator and regenerates `themes/zed-carbon-color-theme.json`.
- `npm test` — Runs the Vitest suite (WCAG 2.1 contrast, JSON schema, determinism, boundary rules, and VSIX packaging checks).
- `npm run typecheck` — Runs strict TypeScript type checking (`tsc --noEmit`).
- `npm run lint` — Runs ESLint across the project.
- `npm run package` — Builds the `.vsix` package via `@vscode/vsce --no-dependencies`.

## License

[MIT](LICENSE)
