# Zed Carbon Theme

A dark VS Code theme built on **true carbon** (`#000000` editor over a `#0a0a0a` frame) and **sunset yellow** (`#ffe600`). Enjoy sharp, low-fatigue contrast, instant focus on active code and elements, vivid colors throughout, and a refined UI/UX.

## Highlights

- **True Carbon Depth, Low Eye Fatigue:** Pure black editor canvas (`#000000`), neutral carbon frame (`#0a0a0a`), and elevated layers (`#141414`) with zero purple tints.
- **Sunset-Yellow Focus:** Fused active tab, Explorer selection, cursor, functions, and decorators in `#ffe600` for instant active-element clarity.
- **Vivid Colors, Verified Contrast:** Four calibrated accents across two temperatures (`#ffe600`, `#f2c94c`, `#3fa9cc`, `#56d4ff`), WCAG 2.1 AA verified without harsh saturation.
- **Sharper UI & UX Signals:** Cool ice-cyan selection (`#56d4ff`), bordered highlights, warm search matches (`#ffe600`/`#f2c94c`), and dual-intensity diffs (`#00e676`/`#ff5252`).
- **TrueColor Terminal Harmony:** Integrated terminal shares the `#0a0a0a` frame with 16 balanced ANSI colors tuned for prompts like Oh My Posh.

## Viewing Tip

> **Tip:** Enable **Night Light / Blue Light Filter at 50% intensity** to enrich the warmth of the sunset yellow and maximize visual comfort during long coding sessions. All colors are calibrated for standard 6500 K displays.

## Color System

| Role | Hex | Usage |
|---|---|---|
| Editor Canvas | `#000000` | Primary focus area, gutter, minimap, active tab |
| Frame & Terminal | `#0a0a0a` | Sidebars, Activity Bar, Status Bar, integrated terminal |
| Elevated Layers | `#141414` | Command Palette, autocomplete, menus, hovers |
| Sunset Yellow | `#ffe600` | Active focus, cursor, functions, decorators, headings |
| Warm Gold | `#f2c94c` | Strings, numbers, warnings, secondary search matches |
| Structure & Ice Cyan | `#3fa9cc` / `#56d4ff` | Keywords, types, HTML tags, properties, active selection |
| Diagnostics & Diff | `#00e676` / `#ff5252` | Added/removed diffs, errors, success indicators |

## Language Support

Tuned TextMate and semantic highlighting across TypeScript, Python, PowerShell, Markdown, JSON, YAML, Diff/Git, HTML, CSS/SCSS, Go, Rust, C/C++, C#, Java, Kotlin (with a language extension), PHP, Shell/Bash, SQL, INI, and Log.

Italics are reserved strictly for comments and Markdown emphasis, keeping `const`/`readonly` declarations clean and upright.

## Installation

1. Open Extensions (`Ctrl+Shift+X`) and search for **Zed Carbon Theme**, or run Quick Open (`Ctrl+P`):

   ```text
   ext install JohaoAndree.zed-carbon-theme
   ```

2. Open the Color Theme picker (`Ctrl+K Ctrl+T`) and select **Zed Carbon Theme**.

## Build From Source

```bash
npm ci
npm run build
npm test
npm run package
```

## License

[MIT](LICENSE)
