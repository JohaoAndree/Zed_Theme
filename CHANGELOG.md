# Changelog

All notable changes to the **Zed Carbon Theme** extension will be documented in this file.

## [1.0.0] - 2026-12-22

### Added

- Deterministic `256x256` PNG extension icon (`images/icon.png`) compiled directly from the semantic palette.
- Marketplace showcase metadata: dark carbon `galleryBanner` (`#0a0a0a`), refined description, targeted keywords, `homepage`, `bugs`, and `qna`.
- Active-file emphasis in `#ffe600` across fused editor tabs and Explorer selection states.
- Expanded coverage with 87 TextMate rules and 37 semantic tokens across TypeScript, Python, PowerShell, Markdown, JSON, YAML, Diff/Git, HTML, CSS/SCSS, Go, Rust, C/C++, C#, Java, Kotlin, PHP, Shell/Bash, SQL, INI, and Log.
- Comprehensive workbench UI mapping covering editor, sidebars, panels, widgets, diffs, diagnostics, and integrated TrueColor terminal.

### Changed

- Finalized surface hierarchy in pure black editor canvas (`#000000`), neutral carbon frame and terminal (`#0a0a0a`), and elevated overlays (`#141414`).
- Replaced the initial preview palette with the calibrated 4-accent two-temperature system: sunset yellow (`#ffe600`), warm gold (`#f2c94c`), structure cyan (`#3fa9cc`), and ice cyan (`#56d4ff`), plus unified `#00e676` / `#ff5252` status and diff tones.
- Reserved italics strictly for comments and Markdown emphasis, keeping keywords, parameters, and `const`/`readonly` identifiers upright.
- Rewrote `README.md` for VS Code Marketplace users, including the 50% Night Light viewing recommendation.

## [0.1.0] - 2026-12-17

### Added

- Initial release of **Zed Carbon Theme** (`zed-carbon-color-theme.json`) compiled deterministically from a single semantic palette.
- Three-surface neutral carbon hierarchy for frame (sidebars, panels, integrated terminal), editor focus, and elevated widgets (command palette, autocomplete, hovers).
- WCAG 2.1 AA verified text contrast and temperature-separated interactive highlights (sky-blue selection, crisp `selectionHighlight` border, amber/orange search matches).
- TextMate and semantic highlighting rules tuned for Python, Markdown, PowerShell, JSON, YAML, TypeScript, and Diff, with `italic` styling on comments, keywords, and parameters.
- Clean VSIX packaging setup (`@vscode/vsce`) with deny-by-default `.vscodeignore`.
