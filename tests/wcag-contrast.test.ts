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
import {
  calculateContrastRatio,
  calculateRelativeLuminance,
  evaluateContrast,
  WCAG_AA_LARGE_CONTRAST,
  WCAG_AA_NORMAL_CONTRAST,
} from './wcag-contrast.js';

const HEX_RADIX = 16;
const MAX_CHANNEL_BYTE = 255;
const HUE_DEGREES_PER_SECTOR = 60;
const FULL_HUE_DEGREES = 360;
const GREEN_SECTOR_OFFSET = 2;
const BLUE_SECTOR_OFFSET = 4;
const PURPLE_HUE_MIN = 255;
const PURPLE_HUE_MAX = 330;
const RED_LOW_HUE_MAX = 15;
const RED_HIGH_HUE_MIN = 345;
const ANSI_SLOT_COUNT = 16;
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

interface HslColor {
  readonly hue: number;
  readonly saturation: number;
}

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

function convertHexToHsl(opaqueHex: HexColor): HslColor {
  const [redByte, greenByte, blueByte] = parseByteChannels(opaqueHex);
  const red = redByte / MAX_CHANNEL_BYTE;
  const green = greenByte / MAX_CHANNEL_BYTE;
  const blue = blueByte / MAX_CHANNEL_BYTE;

  const maxChannel = Math.max(red, green, blue);
  const minChannel = Math.min(red, green, blue);
  const delta = maxChannel - minChannel;

  if (delta === 0) {
    return { hue: 0, saturation: 0 };
  }

  const lightness = (maxChannel + minChannel) / 2;
  const saturation = delta / (1 - Math.abs(2 * lightness - 1));

  let rawHue: number;
  if (maxChannel === red) {
    rawHue = ((green - blue) / delta) % 6;
  } else if (maxChannel === green) {
    rawHue = (blue - red) / delta + GREEN_SECTOR_OFFSET;
  } else {
    rawHue = (red - green) / delta + BLUE_SECTOR_OFFSET;
  }

  const normalizedHue =
    (rawHue * HUE_DEGREES_PER_SECTOR + FULL_HUE_DEGREES) % FULL_HUE_DEGREES;
  return { hue: normalizedHue, saturation };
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

describe('Paleta semantica carbon neutro y verificador WCAG 2.1 (ADR-002)', () => {
  it('CA-1: BASE_SEMANTIC_PALETTE define los 5 grupos congelados, carbon neutro puro y jerarquia de luminancia creciente', () => {
    expect(Object.isFrozen(BASE_SEMANTIC_PALETTE)).toBe(true);
    expect(Object.keys(BASE_SEMANTIC_PALETTE).sort()).toEqual([
      'accents',
      'ansi',
      'neutrals',
      'status',
      'surfaces',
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
    expect(level0Luminance).toBeLessThan(level1Luminance);
    expect(level1Luminance).toBeLessThan(level2Luminance);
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
      const { hue, saturation } = convertHexToHsl(hexColor);
      if (saturation === 0) {
        continue;
      }

      const isPurpleBand = hue >= PURPLE_HUE_MIN && hue <= PURPLE_HUE_MAX;
      expect(isPurpleBand, `Tono morado prohibido en ${tokenPath} (hue=${hue})`).toBe(false);

      const isRedBand = hue <= RED_LOW_HUE_MAX || hue >= RED_HIGH_HUE_MIN;
      if (isRedBand) {
        detectedRedTokens.push(tokenPath);
      }
    }

    expect(detectedRedTokens.sort()).toEqual([...allowedRedTokens].sort());
  });

  it('CA-3: applyOpacity genera #rrggbbaa en minusculas y rechaza Fail Fast entradas invalidas', () => {
    const baseColor = BASE_SEMANTIC_PALETTE.accents.amberGold;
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
      ['neutrals.mutedForeground', neutrals.mutedForeground],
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

    for (const surface of primarySurfaces) {
      const commentReport = evaluateContrast(
        neutrals.commentForeground,
        surface,
        WCAG_AA_NORMAL_CONTRAST,
      );
      expect(commentReport.isAccessible).toBe(true);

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
      accents: { ...BASE_SEMANTIC_PALETTE.accents, amberGold: invalidHex },
    };
    const invalidStatusPalette: SemanticPalette = {
      ...BASE_SEMANTIC_PALETTE,
      status: { ...BASE_SEMANTIC_PALETTE.status, error: invalidHex },
    };
    const invalidAnsiPalette: SemanticPalette = {
      ...BASE_SEMANTIC_PALETTE,
      ansi: { ...BASE_SEMANTIC_PALETTE.ansi, magenta: invalidHex },
    };

    expect(() => buildThemeDocument(invalidAccentsPalette)).toThrow(/palette\.accents\.amberGold/);
    expect(() => buildThemeDocument(invalidStatusPalette)).toThrow(/palette\.status\.error/);
    expect(() => buildThemeDocument(invalidAnsiPalette)).toThrow(/palette\.ansi\.magenta/);
  });
});
