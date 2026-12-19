/**
 * Pruebas de paleta semantica, contraste WCAG 2.1 y restricciones cromaticas.
 */

import { describe, expect, it } from 'vitest';
import {
  applyOpacity,
  BASE_SEMANTIC_PALETTE,
  OPAQUE_HEX_COLOR_PATTERN,
  type HexColor,
  type SemanticPalette,
} from '../src/palette/semantic-palette.js';
import { buildThemeDocument } from '../src/theme/theme-builder.js';
import { convertHexToHsl, isPurpleHue, isRedCoralHue } from './color-hue.js';
import {
  calculateContrastRatio,
  calculateRelativeLuminance,
  evaluateContrast,
  WCAG_AA_LARGE_CONTRAST,
  WCAG_AA_NORMAL_CONTRAST,
} from './wcag-contrast.js';

const HEX_RADIX = 16;
const ANSI_SLOT_COUNT = 16;
const NEUTRAL_TOKEN_COUNT = 13;
const W3C_MAX_CONTRAST_RATIO = 21;
const W3C_MIN_CONTRAST_RATIO = 1;
const HALF_OPACITY = 0.5;
const ZERO_OPACITY = 0;
const FULL_OPACITY = 1;
const INVALID_NEGATIVE_OPACITY = -0.1;
const INVALID_HIGH_OPACITY = 1.1;
const INVALID_MIN_RATIO = 0.9;
const CONTRAST_TOLERANCE_DIGITS = 5;

const RED_SLICE_START = 1;
const RED_SLICE_END = 3;
const GREEN_SLICE_START = 3;
const GREEN_SLICE_END = 5;
const BLUE_SLICE_START = 5;
const BLUE_SLICE_END = 7;

function toSyntheticHex(digits: string): HexColor {
  return `#${digits}`;
}

function parseByteChannels(opaqueHex: HexColor): readonly [number, number, number] {
  return [
    Number.parseInt(opaqueHex.slice(RED_SLICE_START, RED_SLICE_END), HEX_RADIX),
    Number.parseInt(opaqueHex.slice(GREEN_SLICE_START, GREEN_SLICE_END), HEX_RADIX),
    Number.parseInt(opaqueHex.slice(BLUE_SLICE_START, BLUE_SLICE_END), HEX_RADIX),
  ];
}

function flattenPaletteTokens(
  palette: SemanticPalette,
): ReadonlyArray<readonly [string, HexColor]> {
  const tokens: Array<readonly [string, HexColor]> = [];
  const groups = Object.entries(palette) as Array<
    readonly [string, Readonly<Record<string, HexColor>>]
  >;

  for (const [groupName, groupEntries] of groups) {
    for (const [tokenKey, hexValue] of Object.entries(groupEntries)) {
      tokens.push([`${groupName}.${tokenKey}`, hexValue]);
    }
  }

  return tokens;
}

describe('Paleta semantica negro absoluto y verificador WCAG 2.1 (ADR-006)', () => {
  it('CA-1: BASE_SEMANTIC_PALETTE define los 5 grupos congelados, 13 neutros acromaticos, 4 acentos y luminancia level1 < level0 < level2', () => {
    expect(Object.isFrozen(BASE_SEMANTIC_PALETTE)).toBe(true);
    expect(Object.keys(BASE_SEMANTIC_PALETTE).sort()).toEqual([
      'accents',
      'ansi',
      'neutrals',
      'status',
      'surfaces',
    ]);
    expect(Object.keys(BASE_SEMANTIC_PALETTE.neutrals)).toHaveLength(NEUTRAL_TOKEN_COUNT);
    expect(Object.keys(BASE_SEMANTIC_PALETTE.accents).sort()).toEqual([
      'iceCyan',
      'structureCyan',
      'vividYellow',
      'warmGold',
    ]);
    expect(Object.keys(BASE_SEMANTIC_PALETTE.ansi)).toHaveLength(ANSI_SLOT_COUNT);

    for (const group of Object.values(BASE_SEMANTIC_PALETTE)) {
      expect(Object.isFrozen(group)).toBe(true);
    }

    for (const [tokenPath, hexColor] of flattenPaletteTokens(BASE_SEMANTIC_PALETTE)) {
      expect(OPAQUE_HEX_COLOR_PATTERN.test(hexColor), `Formato invalido en ${tokenPath}`).toBe(
        true,
      );
    }

    const neutralEntries = [
      ...Object.entries(BASE_SEMANTIC_PALETTE.surfaces),
      ...Object.entries(BASE_SEMANTIC_PALETTE.neutrals),
    ];
    for (const [tokenKey, hexColor] of neutralEntries) {
      const [red, green, blue] = parseByteChannels(hexColor);
      expect(red === green && green === blue, `Tinte no neutro en ${tokenKey}`).toBe(true);
    }

    const level0Luminance = calculateRelativeLuminance(BASE_SEMANTIC_PALETTE.surfaces.level0Frame);
    const level1Luminance = calculateRelativeLuminance(BASE_SEMANTIC_PALETTE.surfaces.level1Focus);
    const level2Luminance = calculateRelativeLuminance(BASE_SEMANTIC_PALETTE.surfaces.level2Elevated);
    expect(level1Luminance).toBeLessThan(level0Luminance);
    expect(level0Luminance).toBeLessThan(level2Luminance);
  });

  it('CA-2: ningun token usa morado/violeta y rojo/coral esta restringido a errores, eliminaciones y ansiRed', () => {
    const allowedRedTokens = new Set([
      'status.error',
      'status.deleted',
      'ansi.red',
      'ansi.brightRed',
    ]);
    const detectedRedTokens: string[] = [];

    for (const [tokenPath, hexColor] of flattenPaletteTokens(BASE_SEMANTIC_PALETTE)) {
      const hslColor = convertHexToHsl(hexColor);
      if (hslColor.saturation === 0) {
        continue;
      }

      expect(
        isPurpleHue(hslColor),
        `Tono morado prohibido en ${tokenPath} (hue=${hslColor.hue})`,
      ).toBe(false);

      if (isRedCoralHue(hslColor)) {
        detectedRedTokens.push(tokenPath);
      }
    }

    expect(detectedRedTokens.sort()).toEqual([...allowedRedTokens].sort());
  });

  it('CA-3: applyOpacity genera #rrggbbaa en minusculas y rechaza Fail Fast entradas invalidas', () => {
    const baseColor = BASE_SEMANTIC_PALETTE.accents.vividYellow;
    expect(applyOpacity(baseColor, ZERO_OPACITY)).toBe(`${baseColor}00`);
    expect(applyOpacity(baseColor, HALF_OPACITY)).toBe(`${baseColor}80`);
    expect(applyOpacity(baseColor, FULL_OPACITY)).toBe(`${baseColor}ff`);

    const alreadyAlphaColor = applyOpacity(baseColor, HALF_OPACITY);
    expect(() => applyOpacity(alreadyAlphaColor, HALF_OPACITY)).toThrow(Error);
    expect(() => applyOpacity(toSyntheticHex('12345'), HALF_OPACITY)).toThrow(Error);
    expect(() => applyOpacity(baseColor, INVALID_NEGATIVE_OPACITY)).toThrow(Error);
    expect(() => applyOpacity(baseColor, INVALID_HIGH_OPACITY)).toThrow(Error);
    expect(() => applyOpacity(baseColor, Number.NaN)).toThrow(Error);
  });

  it('CA-4: calculateContrastRatio y evaluateContrast cumplen WCAG 2.1, composicion alfa source-over y Fail Fast', () => {
    const black = toSyntheticHex('000000');
    const white = toSyntheticHex('ffffff');
    const halfWhite = applyOpacity(white, HALF_OPACITY);

    expect(calculateContrastRatio(white, black)).toBeCloseTo(
      W3C_MAX_CONTRAST_RATIO,
      CONTRAST_TOLERANCE_DIGITS,
    );
    expect(calculateContrastRatio(black, white)).toBeCloseTo(
      W3C_MAX_CONTRAST_RATIO,
      CONTRAST_TOLERANCE_DIGITS,
    );
    expect(calculateContrastRatio(white, white)).toBeCloseTo(
      W3C_MIN_CONTRAST_RATIO,
      CONTRAST_TOLERANCE_DIGITS,
    );

    const transparentOverBlack = applyOpacity(white, ZERO_OPACITY);
    const opaqueWhiteOverBlack = applyOpacity(white, FULL_OPACITY);
    expect(calculateContrastRatio(transparentOverBlack, black)).toBeCloseTo(
      W3C_MIN_CONTRAST_RATIO,
      CONTRAST_TOLERANCE_DIGITS,
    );
    expect(calculateContrastRatio(opaqueWhiteOverBlack, black)).toBeCloseTo(
      W3C_MAX_CONTRAST_RATIO,
      CONTRAST_TOLERANCE_DIGITS,
    );

    const halfWhiteReport = evaluateContrast(halfWhite, black, WCAG_AA_NORMAL_CONTRAST);
    expect(halfWhiteReport.compositedForeground).toBe(toSyntheticHex('808080'));
    expect(halfWhiteReport.ratio).toBeCloseTo(
      calculateContrastRatio(toSyntheticHex('808080'), black),
      CONTRAST_TOLERANCE_DIGITS,
    );
    expect(halfWhiteReport.isAccessible).toBe(true);

    expect(() => calculateContrastRatio(toSyntheticHex('12345'), black)).toThrow(Error);
    expect(() => calculateContrastRatio(white, halfWhite)).toThrow(Error);
    expect(() => evaluateContrast(white, black, INVALID_MIN_RATIO)).toThrow(Error);
  });

  it('CA-5: todos los tokens visibles de BASE_SEMANTIC_PALETTE cumplen sus umbrales WCAG 2.1', () => {
    const { surfaces, neutrals, accents, status, ansi } = BASE_SEMANTIC_PALETTE;
    const allSurfaces = [surfaces.level0Frame, surfaces.level1Focus, surfaces.level2Elevated];
    const primarySurfaces = [surfaces.level0Frame, surfaces.level1Focus];

    const normalContrastTokens: ReadonlyArray<readonly [string, HexColor]> = [
      ['neutrals.foreground', neutrals.foreground],
      ['neutrals.secondaryForeground', neutrals.secondaryForeground],
      ['neutrals.silverForeground', neutrals.silverForeground],
      ['neutrals.mutedForeground', neutrals.mutedForeground],
      ['neutrals.inactiveForeground', neutrals.inactiveForeground],
      ['neutrals.commentForeground', neutrals.commentForeground],
      ...Object.entries(accents).map(([key, value]) => [`accents.${key}`, value] as const),
      ...Object.entries(status).map(([key, value]) => [`status.${key}`, value] as const),
    ];

    for (const [tokenPath, foreground] of normalContrastTokens) {
      for (const surface of allSurfaces) {
        const report = evaluateContrast(foreground, surface, WCAG_AA_NORMAL_CONTRAST);
        expect(
          report.isAccessible,
          `${tokenPath} sobre ${surface} obtuvo ${report.ratio.toFixed(2)}:1`,
        ).toBe(true);
      }
    }

    const microSurfaces: ReadonlyArray<readonly [string, HexColor]> = [
      ['neutrals.inputSurface', neutrals.inputSurface],
      ['neutrals.inactiveFrameSurface', neutrals.inactiveFrameSurface],
    ];
    for (const [surfaceName, surface] of microSurfaces) {
      const commentReport = evaluateContrast(
        neutrals.commentForeground,
        surface,
        WCAG_AA_NORMAL_CONTRAST,
      );
      expect(
        commentReport.isAccessible,
        `commentForeground sobre ${surfaceName} obtuvo ${commentReport.ratio.toFixed(2)}:1`,
      ).toBe(true);
    }

    for (const surface of primarySurfaces) {
      const subtleReport = evaluateContrast(
        neutrals.subtleForeground,
        surface,
        WCAG_AA_LARGE_CONTRAST,
      );
      expect(subtleReport.isAccessible).toBe(true);
    }

    const visibleAnsiSlots: ReadonlyArray<readonly [string, HexColor]> = [
      ['ansi.red', ansi.red],
      ['ansi.green', ansi.green],
      ['ansi.yellow', ansi.yellow],
      ['ansi.blue', ansi.blue],
      ['ansi.magenta', ansi.magenta],
      ['ansi.cyan', ansi.cyan],
      ['ansi.white', ansi.white],
      ['ansi.brightRed', ansi.brightRed],
      ['ansi.brightGreen', ansi.brightGreen],
      ['ansi.brightYellow', ansi.brightYellow],
      ['ansi.brightBlue', ansi.brightBlue],
      ['ansi.brightMagenta', ansi.brightMagenta],
      ['ansi.brightCyan', ansi.brightCyan],
      ['ansi.brightWhite', ansi.brightWhite],
    ];

    for (const [slotPath, foreground] of visibleAnsiSlots) {
      const report = evaluateContrast(foreground, surfaces.level0Frame, WCAG_AA_NORMAL_CONTRAST);
      expect(
        report.isAccessible,
        `${slotPath} sobre level0Frame obtuvo ${report.ratio.toFixed(2)}:1`,
      ).toBe(true);
    }

    const brightBlackReport = evaluateContrast(
      ansi.brightBlack,
      surfaces.level0Frame,
      WCAG_AA_LARGE_CONTRAST,
    );
    expect(brightBlackReport.isAccessible).toBe(true);
  });

  it('CA-6: buildThemeDocument rechaza Fail Fast hexadecimales invalidos en accents, status y ansi', () => {
    const invalidHex = toSyntheticHex('12345');

    const invalidAccentsPalette: SemanticPalette = {
      ...BASE_SEMANTIC_PALETTE,
      accents: { ...BASE_SEMANTIC_PALETTE.accents, vividYellow: invalidHex },
    };
    const invalidStatusPalette: SemanticPalette = {
      ...BASE_SEMANTIC_PALETTE,
      status: { ...BASE_SEMANTIC_PALETTE.status, error: invalidHex },
    };
    const invalidAnsiPalette: SemanticPalette = {
      ...BASE_SEMANTIC_PALETTE,
      ansi: { ...BASE_SEMANTIC_PALETTE.ansi, magenta: invalidHex },
    };

    expect(() => buildThemeDocument(invalidAccentsPalette)).toThrow(/palette\.accents\.vividYellow/);
    expect(() => buildThemeDocument(invalidStatusPalette)).toThrow(/palette\.status\.error/);
    expect(() => buildThemeDocument(invalidAnsiPalette)).toThrow(/palette\.ansi\.magenta/);
  });
});
