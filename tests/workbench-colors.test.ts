/**
 * Suite de pruebas de Workbench, interaccion por temperatura, diffs, terminal y WCAG 2.1.
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { THEME_OUTPUT_RELATIVE_PATH } from '../src/cli/build-theme.js';
import {
  BASE_SEMANTIC_PALETTE,
  HEX_COLOR_PATTERN,
  type HexColor,
} from '../src/palette/semantic-palette.js';
import { serializeThemeDocument } from '../src/theme/json-serializer.js';
import { buildThemeDocument } from '../src/theme/theme-builder.js';
import type { WorkbenchColors } from '../src/theme/theme-document.js';
import { buildTokenColors } from '../src/theme/token-colors.js';
import { buildWorkbenchColors } from '../src/theme/workbench-colors.js';
import { convertHexToHsl, isPurpleHue, isRedCoralHue } from './color-hue.js';
import {
  WCAG_AA_LARGE_CONTRAST,
  WCAG_AA_NORMAL_CONTRAST,
  compositeAlphaOverOpaque,
  evaluateContrast,
} from './wcag-contrast.js';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..');
const VSCODE_COLOR_KEY_PATTERN = /^[a-zA-Z][a-zA-Z0-9]*(\.[a-zA-Z0-9]+)*$/;

const HEX_RADIX = 16;
const MAX_CHANNEL_BYTE = 255;
const RGB_BASE_LENGTH = 7;
const FULL_HEX_WITH_ALPHA_LENGTH = 9;
const ALPHA_START = 7;
const ALPHA_END = 9;

const ALLOWED_RED_CORAL_KEYS = new Set<string>([
  'errorForeground',
  'editorError.foreground',
  'problemsErrorIcon.foreground',
  'editorOverviewRuler.errorForeground',
  'inputValidation.errorBackground',
  'inputValidation.errorBorder',
  'diffEditor.removedLineBackground',
  'diffEditor.removedTextBackground',
  'editorGutter.deletedBackground',
  'editorOverviewRuler.deletedForeground',
  'gitDecoration.deletedResourceForeground',
  'terminal.ansiRed',
  'terminal.ansiBrightRed',
]);

function extractRgbBase(color: HexColor): string {
  return color.slice(0, RGB_BASE_LENGTH);
}

function extractAlphaByte(color: HexColor): number {
  if (color.length !== FULL_HEX_WITH_ALPHA_LENGTH) {
    return MAX_CHANNEL_BYTE;
  }
  return Number.parseInt(color.slice(ALPHA_START, ALPHA_END), HEX_RADIX);
}

function requireColor(colors: WorkbenchColors, key: string): HexColor {
  const value = colors[key];
  if (value === undefined) {
    throw new Error(`Clave esperada no encontrada en WorkbenchColors: ${key}`);
  }
  return value;
}

function assertAccessibleContrast(
  foreground: HexColor,
  background: HexColor,
  minRatio: number,
  label: string,
): void {
  const report = evaluateContrast(foreground, background, minRatio);
  expect(
    report.isAccessible,
    `${label}: contraste ${report.ratio.toFixed(2)}:1 menor que ${String(minRatio)}:1`,
  ).toBe(true);
}

describe('Mapeo de Workbench, interaccion y terminal (ADR-006)', () => {
  const colors = buildWorkbenchColors(BASE_SEMANTIC_PALETTE);
  const { surfaces, neutrals, accents, status, ansi } = BASE_SEMANTIC_PALETTE;

  it('CA-1: asigna estrictamente los 3 niveles de superficie y micro-superficies neutras', () => {
    const level0Keys = [
      'activityBar.background',
      'sideBar.background',
      'sideBarSectionHeader.background',
      'panel.background',
      'statusBar.background',
      'titleBar.activeBackground',
      'tab.inactiveBackground',
      'terminal.background',
    ];
    const level1Keys = [
      'editor.background',
      'editorGutter.background',
      'minimap.background',
      'editorStickyScroll.background',
      'tab.activeBackground',
      'breadcrumb.background',
    ];
    const level2Keys = [
      'editorWidget.background',
      'editorHoverWidget.background',
      'editorSuggestWidget.background',
      'menu.background',
      'dropdown.background',
      'quickInput.background',
      'notifications.background',
    ];

    for (const key of level0Keys) {
      expect(colors[key], key).toBe(surfaces.level0Frame);
    }
    for (const key of level1Keys) {
      expect(colors[key], key).toBe(surfaces.level1Focus);
    }
    for (const key of level2Keys) {
      expect(colors[key], key).toBe(surfaces.level2Elevated);
    }

    expect(colors['input.background']).toBe(neutrals.inputSurface);
    expect(colors['titleBar.inactiveBackground']).toBe(neutrals.inactiveFrameSurface);
    expect(colors['notificationCenterHeader.background']).toBe(neutrals.borderSubtle);
  });

  it('CA-2: separa seleccion fria, selectionHighlight con borde nitido y busqueda calida con contraste WCAG AA', () => {
    const selectionBg = requireColor(colors, 'editor.selectionBackground');
    const selectionHighlightBg = requireColor(colors, 'editor.selectionHighlightBackground');
    const selectionHighlightBorder = requireColor(colors, 'editor.selectionHighlightBorder');
    const findMatchBg = requireColor(colors, 'editor.findMatchBackground');
    const findMatchHighlightBg = requireColor(colors, 'editor.findMatchHighlightBackground');

    expect(selectionBg.length).toBe(FULL_HEX_WITH_ALPHA_LENGTH);
    expect(extractRgbBase(selectionBg)).toBe(accents.iceCyan);
    expect(extractRgbBase(selectionHighlightBg)).toBe(accents.iceCyan);
    expect(extractAlphaByte(selectionHighlightBg)).toBeLessThan(extractAlphaByte(selectionBg));
    expect(selectionHighlightBorder).toBeDefined();
    assertAccessibleContrast(
      selectionHighlightBorder,
      surfaces.level1Focus,
      WCAG_AA_LARGE_CONTRAST,
      'editor.selectionHighlightBorder',
    );

    expect(extractRgbBase(findMatchBg)).toBe(accents.vividYellow);
    expect(extractRgbBase(findMatchHighlightBg)).toBe(accents.warmGold);
    expect(colors['editor.findMatchBorder']).toBe(accents.vividYellow);

    // Excepcion transitoria documentada en ADR-006: commentForeground sobre selectionBackground da 3.79:1.
    const interactiveBackgrounds: readonly [string, HexColor][] = [
      ['editor.selectionBackground', selectionBg],
      ['editor.selectionHighlightBackground', selectionHighlightBg],
      ['editor.findMatchBackground', findMatchBg],
      ['editor.findMatchHighlightBackground', findMatchHighlightBg],
    ];
    for (const [key, overlayColor] of interactiveBackgrounds) {
      const compositedBg = compositeAlphaOverOpaque(overlayColor, surfaces.level1Focus);
      assertAccessibleContrast(
        neutrals.foreground,
        compositedBg,
        WCAG_AA_NORMAL_CONTRAST,
        `${key} compuesto (foreground)`,
      );
      assertAccessibleContrast(
        accents.structureCyan,
        compositedBg,
        WCAG_AA_NORMAL_CONTRAST,
        `${key} compuesto (keyword)`,
      );
    }
  });

  it('CA-3: diffEditor aplica doble intensidad en inserciones y eliminaciones con contraste WCAG AA', () => {
    const insertedLine = requireColor(colors, 'diffEditor.insertedLineBackground');
    const insertedText = requireColor(colors, 'diffEditor.insertedTextBackground');
    const removedLine = requireColor(colors, 'diffEditor.removedLineBackground');
    const removedText = requireColor(colors, 'diffEditor.removedTextBackground');

    expect(extractRgbBase(insertedLine)).toBe(status.success);
    expect(extractRgbBase(insertedText)).toBe(status.success);
    expect(extractAlphaByte(insertedText)).toBeGreaterThan(extractAlphaByte(insertedLine));

    expect(extractRgbBase(removedLine)).toBe(status.deleted);
    expect(extractRgbBase(removedText)).toBe(status.deleted);
    expect(extractAlphaByte(removedText)).toBeGreaterThan(extractAlphaByte(removedLine));

    const compositedInserted = compositeAlphaOverOpaque(insertedText, surfaces.level1Focus);
    const compositedRemoved = compositeAlphaOverOpaque(removedText, surfaces.level1Focus);
    assertAccessibleContrast(
      neutrals.foreground,
      compositedInserted,
      WCAG_AA_NORMAL_CONTRAST,
      'diffEditor.insertedTextBackground',
    );
    assertAccessibleContrast(
      neutrals.foreground,
      compositedRemoved,
      WCAG_AA_NORMAL_CONTRAST,
      'diffEditor.removedTextBackground',
    );
  });

  it('CA-4: terminal integrada alinea fondo a Nivel 0, mapea 16 ANSI y cumple contraste WCAG', () => {
    expect(colors['terminal.background']).toBe(surfaces.level0Frame);
    expect(colors['terminal.foreground']).toBe(neutrals.foreground);

    const ansiPairs: readonly [string, HexColor][] = [
      ['terminal.ansiBlack', ansi.black],
      ['terminal.ansiRed', ansi.red],
      ['terminal.ansiGreen', ansi.green],
      ['terminal.ansiYellow', ansi.yellow],
      ['terminal.ansiBlue', ansi.blue],
      ['terminal.ansiMagenta', ansi.magenta],
      ['terminal.ansiCyan', ansi.cyan],
      ['terminal.ansiWhite', ansi.white],
      ['terminal.ansiBrightBlack', ansi.brightBlack],
      ['terminal.ansiBrightRed', ansi.brightRed],
      ['terminal.ansiBrightGreen', ansi.brightGreen],
      ['terminal.ansiBrightYellow', ansi.brightYellow],
      ['terminal.ansiBrightBlue', ansi.brightBlue],
      ['terminal.ansiBrightMagenta', ansi.brightMagenta],
      ['terminal.ansiBrightCyan', ansi.brightCyan],
      ['terminal.ansiBrightWhite', ansi.brightWhite],
    ];

    for (const [slotKey, expectedColor] of ansiPairs) {
      expect(colors[slotKey], slotKey).toBe(expectedColor);
    }

    const terminalBg = requireColor(colors, 'terminal.background');
    const terminalFg = requireColor(colors, 'terminal.foreground');
    const ansiBrightBlack = requireColor(colors, 'terminal.ansiBrightBlack');

    assertAccessibleContrast(
      terminalFg,
      terminalBg,
      WCAG_AA_NORMAL_CONTRAST,
      'terminal.foreground',
    );
    assertAccessibleContrast(
      ansiBrightBlack,
      terminalBg,
      WCAG_AA_LARGE_CONTRAST,
      'terminal.ansiBrightBlack',
    );

    const visibleAnsiSlots = ansiPairs
      .map(([slotKey]) => slotKey)
      .filter((slotKey) => slotKey !== 'terminal.ansiBlack' && slotKey !== 'terminal.ansiBrightBlack');
    for (const slotKey of visibleAnsiSlots) {
      assertAccessibleContrast(
        requireColor(colors, slotKey),
        terminalBg,
        WCAG_AA_NORMAL_CONTRAST,
        slotKey,
      );
    }
  });

  it('CA-5: pares principales de texto/fondo de Workbench cumplen WCAG 2.1 AA', () => {
    const contrastPairs: readonly [string, string, string][] = [
      ['editor.foreground', 'editor.foreground', 'editor.background'],
      ['editorLineNumber.activeForeground', 'editorLineNumber.activeForeground', 'editor.background'],
      ['activityBar.foreground', 'activityBar.foreground', 'activityBar.background'],
      [
        'activityBar.inactiveForeground',
        'activityBar.inactiveForeground',
        'activityBar.background',
      ],
      ['activityBarBadge', 'activityBarBadge.foreground', 'activityBarBadge.background'],
      ['sideBar.foreground', 'sideBar.foreground', 'sideBar.background'],
      ['sideBarTitle.foreground', 'sideBarTitle.foreground', 'sideBar.background'],
      [
        'sideBarSectionHeader.foreground',
        'sideBarSectionHeader.foreground',
        'sideBarSectionHeader.background',
      ],
      ['panelTitle.activeForeground', 'panelTitle.activeForeground', 'panel.background'],
      ['panelTitle.inactiveForeground', 'panelTitle.inactiveForeground', 'panel.background'],
      ['statusBar.foreground', 'statusBar.foreground', 'statusBar.background'],
      ['statusBar.debugging', 'statusBar.debuggingForeground', 'statusBar.debuggingBackground'],
      ['titleBar.activeForeground', 'titleBar.activeForeground', 'titleBar.activeBackground'],
      ['titleBar.inactiveForeground', 'titleBar.inactiveForeground', 'titleBar.inactiveBackground'],
      ['tab.active', 'tab.activeForeground', 'tab.activeBackground'],
      ['button', 'button.foreground', 'button.background'],
      ['button.secondary', 'button.secondaryForeground', 'button.secondaryBackground'],
      ['badge', 'badge.foreground', 'badge.background'],
      ['editorWidget', 'editorWidget.foreground', 'editorWidget.background'],
      ['editorHoverWidget', 'editorHoverWidget.foreground', 'editorHoverWidget.background'],
      ['editorSuggestWidget', 'editorSuggestWidget.foreground', 'editorSuggestWidget.background'],
      ['menu', 'menu.foreground', 'menu.background'],
      ['dropdown', 'dropdown.foreground', 'dropdown.background'],
      ['input', 'input.foreground', 'input.background'],
      ['input.placeholderForeground', 'input.placeholderForeground', 'input.background'],
      ['quickInput', 'quickInput.foreground', 'quickInput.background'],
      ['notifications', 'notifications.foreground', 'notifications.background'],
      [
        'notificationCenterHeader',
        'notificationCenterHeader.foreground',
        'notificationCenterHeader.background',
      ],
      ['editorError.foreground', 'editorError.foreground', 'editor.background'],
      ['editorWarning.foreground', 'editorWarning.foreground', 'editor.background'],
      ['editorInfo.foreground', 'editorInfo.foreground', 'editor.background'],
      ['problemsErrorIcon.foreground', 'problemsErrorIcon.foreground', 'panel.background'],
      ['problemsWarningIcon.foreground', 'problemsWarningIcon.foreground', 'panel.background'],
      ['problemsInfoIcon.foreground', 'problemsInfoIcon.foreground', 'panel.background'],
      ['pickerGroup.foreground', 'pickerGroup.foreground', 'quickInput.background'],
    ];

    for (const [label, foregroundKey, backgroundKey] of contrastPairs) {
      assertAccessibleContrast(
        requireColor(colors, foregroundKey),
        requireColor(colors, backgroundKey),
        WCAG_AA_NORMAL_CONTRAST,
        label,
      );
    }

    const compositedPairs: readonly [string, string, string, string][] = [
      [
        'list.activeSelection',
        'list.activeSelectionForeground',
        'list.activeSelectionBackground',
        'sideBar.background',
      ],
      [
        'list.inactiveSelection',
        'list.inactiveSelectionForeground',
        'list.inactiveSelectionBackground',
        'sideBar.background',
      ],
      [
        'editorSuggestWidget.selected',
        'editorSuggestWidget.selectedForeground',
        'editorSuggestWidget.selectedBackground',
        'editorSuggestWidget.background',
      ],
      [
        'quickInputList.focus',
        'quickInputList.focusForeground',
        'quickInputList.focusBackground',
        'quickInput.background',
      ],
      [
        'menu.selection',
        'menu.selectionForeground',
        'menu.selectionBackground',
        'menu.background',
      ],
    ];
    for (const [label, foregroundKey, overlayKey, baseBgKey] of compositedPairs) {
      const compositedBg = compositeAlphaOverOpaque(
        requireColor(colors, overlayKey),
        requireColor(colors, baseBgKey),
      );
      assertAccessibleContrast(
        requireColor(colors, foregroundKey),
        compositedBg,
        WCAG_AA_NORMAL_CONTRAST,
        `${label} compuesto`,
      );
    }

    const bracketHighlightKeys = Object.keys(colors).filter((key) =>
      key.startsWith('editorBracketHighlight.'),
    );
    expect(bracketHighlightKeys).toEqual([]);
  });

  it('CA-6: claves y valores cumplen esquema VS Code, cero morado y rojo/coral restringido', () => {
    for (const [key, value] of Object.entries(colors)) {
      expect(VSCODE_COLOR_KEY_PATTERN.test(key), `Clave invalida: ${key}`).toBe(true);
      expect(HEX_COLOR_PATTERN.test(value), `Color invalido en ${key}: ${value}`).toBe(true);

      const hslColor = convertHexToHsl(value);
      if (hslColor.saturation === 0) {
        continue;
      }

      expect(
        isPurpleHue(hslColor),
        `Tono morado prohibido en ${key}: ${value} (hue=${hslColor.hue.toFixed(1)})`,
      ).toBe(false);

      if (isRedCoralHue(hslColor)) {
        expect(
          ALLOWED_RED_CORAL_KEYS.has(key),
          `Rojo/coral no autorizado en ${key}: ${value} (hue=${hslColor.hue.toFixed(1)})`,
        ).toBe(true);
      }
    }
  });

  it('CA-7: buildThemeDocument integra buildWorkbenchColors con orden canonico y cero deriva en disco', () => {
    const document = buildThemeDocument(BASE_SEMANTIC_PALETTE);
    const documentKeys = Object.keys(document.colors);
    const expectedKeys = Object.keys(colors);

    expect(documentKeys.length).toBe(expectedKeys.length);
    for (const key of expectedKeys) {
      expect(document.colors[key], key).toBe(colors[key]);
    }

    const sortedKeys = [...documentKeys].sort((left, right) =>
      left < right ? -1 : left > right ? 1 : 0,
    );
    expect(documentKeys).toEqual(sortedKeys);
    expect(document.tokenColors).toEqual(buildTokenColors(BASE_SEMANTIC_PALETTE));

    const themeFilePath = path.join(REPO_ROOT, THEME_OUTPUT_RELATIVE_PATH);
    const diskContent = readFileSync(themeFilePath, 'utf8');
    expect(diskContent).toBe(serializeThemeDocument(document));
  });
});
