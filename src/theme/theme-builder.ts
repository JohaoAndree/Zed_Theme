/**
 * Ensamblador puro del documento de tema a partir de una paleta semantica.
 */

import { isValidHexColor, type SemanticPalette } from '../palette/semantic-palette.js';
import { buildSemanticTokenColors } from './semantic-token-colors.js';
import {
  THEME_DISPLAY_NAME,
  THEME_TYPE,
  VSCODE_THEME_SCHEMA,
  type SemanticTokenColors,
  type ThemeDocument,
  type WorkbenchColors,
} from './theme-document.js';
import { buildTokenColors } from './token-colors.js';
import { buildWorkbenchColors } from './workbench-colors.js';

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

  const colors: WorkbenchColors = sortRecordByCodePoint(buildWorkbenchColors(palette));
  const tokenColors = buildTokenColors(palette);
  const semanticTokenColors: SemanticTokenColors = sortRecordByCodePoint(
    buildSemanticTokenColors(palette),
  );

  return {
    $schema: VSCODE_THEME_SCHEMA,
    name: THEME_DISPLAY_NAME,
    type: THEME_TYPE,
    semanticHighlighting: true,
    colors,
    tokenColors,
    semanticTokenColors,
  };
}
