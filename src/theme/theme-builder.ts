/**
 * Ensamblador puro del documento de tema a partir de una paleta semantica.
 */

import {
  isValidHexColor,
  type HexColor,
  type SemanticPalette,
} from '../palette/semantic-palette.js';
import {
  THEME_DISPLAY_NAME,
  THEME_TYPE,
  VSCODE_THEME_SCHEMA,
  type SemanticTokenColors,
  type ThemeDocument,
  type WorkbenchColors,
} from './theme-document.js';

function assertValidPaletteGroup(
  groupName: string,
  entries: Readonly<Record<string, string>>,
): void {
  for (const [tokenKey, colorValue] of Object.entries(entries)) {
    if (!isValidHexColor(colorValue)) {
      throw new Error(
        `Color hexadecimal invalido en palette.${groupName}.${tokenKey}: "${colorValue}". Usa formato #rrggbb o #rrggbbaa en minusculas.`,
      );
    }
  }
}

function compareCodePoint(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function sortRecordByCodePoint<T>(record: Readonly<Record<string, T>>): Readonly<Record<string, T>> {
  const sortedEntries = Object.entries(record).sort(([keyA], [keyB]) =>
    compareCodePoint(keyA, keyB),
  );
  return Object.fromEntries(sortedEntries);
}

/** Construye un ThemeDocument determinista y validado desde una SemanticPalette. */
export function buildThemeDocument(palette: SemanticPalette): ThemeDocument {
  assertValidPaletteGroup('surfaces', { ...palette.surfaces });
  assertValidPaletteGroup('neutrals', { ...palette.neutrals });
  assertValidPaletteGroup('accents', { ...palette.accents });
  assertValidPaletteGroup('status', { ...palette.status });
  assertValidPaletteGroup('ansi', { ...palette.ansi });

  const rawColors: Record<string, HexColor> = {
    'activityBar.background': palette.surfaces.level0Frame,
    'editor.background': palette.surfaces.level1Focus,
    'editor.foreground': palette.neutrals.foreground,
    'editorHoverWidget.background': palette.surfaces.level2Elevated,
    focusBorder: palette.neutrals.border,
    'panel.background': palette.surfaces.level0Frame,
    'sideBar.background': palette.surfaces.level0Frame,
    'tab.activeBackground': palette.surfaces.level1Focus,
    'terminal.background': palette.surfaces.level0Frame,
  };

  const colors: WorkbenchColors = sortRecordByCodePoint(rawColors);
  const semanticTokenColors: SemanticTokenColors = sortRecordByCodePoint({});

  return {
    $schema: VSCODE_THEME_SCHEMA,
    name: THEME_DISPLAY_NAME,
    type: THEME_TYPE,
    semanticHighlighting: true,
    colors,
    tokenColors: [],
    semanticTokenColors,
  };
}
