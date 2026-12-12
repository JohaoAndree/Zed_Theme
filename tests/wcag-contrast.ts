/**
 * Verificador puro de contraste WCAG 2.1 con composicion alfa source-over.
 */

import {
  OPAQUE_HEX_COLOR_PATTERN,
  isValidHexColor,
  type HexColor,
} from '../src/palette/semantic-palette.js';

/** Umbral minimo WCAG 2.1 AA para texto normal. */
export const WCAG_AA_NORMAL_CONTRAST = 4.5;

/** Umbral minimo WCAG 2.1 AA para texto grande y elementos de interfaz. */
export const WCAG_AA_LARGE_CONTRAST = 3.0;

/** Umbral de linealizacion sRGB segun especificacion W3C WCAG 2.1. */
export const SRGB_LINEARIZATION_THRESHOLD = 0.04045;

/** Pendiente del tramo lineal inferior sRGB. */
export const SRGB_LOW_SLOPE = 12.92;

/** Desplazamiento gamma sRGB. */
export const SRGB_GAMMA_OFFSET = 0.055;

/** Divisor gamma sRGB. */
export const SRGB_GAMMA_DIVISOR = 1.055;

/** Exponente gamma sRGB. */
export const SRGB_GAMMA_EXPONENT = 2.4;

/** Desplazamiento de luminancia relativa en la formula de contraste WCAG 2.1. */
export const RELATIVE_LUMINANCE_OFFSET = 0.05;

const MAX_CHANNEL_BYTE = 255;
const HEX_RADIX = 16;
const HEX_BYTE_LENGTH = 2;
const OPAQUE_HEX_LENGTH = 7;
const MIN_CONTRAST_RATIO = 1;
const LUMINANCE_WEIGHT_RED = 0.2126;
const LUMINANCE_WEIGHT_GREEN = 0.7152;
const LUMINANCE_WEIGHT_BLUE = 0.0722;

const RED_SLICE_START = 1;
const RED_SLICE_END = 3;
const GREEN_SLICE_START = 3;
const GREEN_SLICE_END = 5;
const BLUE_SLICE_START = 5;
const BLUE_SLICE_END = 7;
const ALPHA_SLICE_START = 7;
const ALPHA_SLICE_END = 9;

/** Reporte estructurado de evaluacion de contraste entre dos colores. */
export interface ContrastReport {
  readonly foreground: HexColor;
  readonly background: HexColor;
  readonly compositedForeground: HexColor;
  readonly ratio: number;
  readonly minRatio: number;
  readonly isAccessible: boolean;
}

interface RgbChannels {
  readonly red: number;
  readonly green: number;
  readonly blue: number;
}

function isOpaqueHexColor(value: string): value is HexColor {
  return OPAQUE_HEX_COLOR_PATTERN.test(value);
}

function parseRgbChannels(opaqueHex: string): RgbChannels {
  return {
    red: Number.parseInt(opaqueHex.slice(RED_SLICE_START, RED_SLICE_END), HEX_RADIX),
    green: Number.parseInt(opaqueHex.slice(GREEN_SLICE_START, GREEN_SLICE_END), HEX_RADIX),
    blue: Number.parseInt(opaqueHex.slice(BLUE_SLICE_START, BLUE_SLICE_END), HEX_RADIX),
  };
}

function linearizeSrgbChannel(channelByte: number): number {
  const normalized = channelByte / MAX_CHANNEL_BYTE;
  if (normalized <= SRGB_LINEARIZATION_THRESHOLD) {
    return normalized / SRGB_LOW_SLOPE;
  }
  return Math.pow(
    (normalized + SRGB_GAMMA_OFFSET) / SRGB_GAMMA_DIVISOR,
    SRGB_GAMMA_EXPONENT,
  );
}

function formatChannelByte(channelValue: number): string {
  return Math.round(channelValue).toString(HEX_RADIX).padStart(HEX_BYTE_LENGTH, '0');
}

/**
 * Calcula la luminancia relativa WCAG 2.1 de un color hexadecimal opaco (#rrggbb).
 * Lanza Error si el formato no es opaco valido en minusculas.
 */
export function calculateRelativeLuminance(hexColor: string): number {
  if (!OPAQUE_HEX_COLOR_PATTERN.test(hexColor)) {
    throw new Error(
      `El color "${hexColor}" debe ser un hexadecimal opaco valido en formato #rrggbb para calcular luminancia.`,
    );
  }

  const { red, green, blue } = parseRgbChannels(hexColor);
  const linearRed = linearizeSrgbChannel(red);
  const linearGreen = linearizeSrgbChannel(green);
  const linearBlue = linearizeSrgbChannel(blue);

  return (
    LUMINANCE_WEIGHT_RED * linearRed +
    LUMINANCE_WEIGHT_GREEN * linearGreen +
    LUMINANCE_WEIGHT_BLUE * linearBlue
  );
}

/**
 * Compone un color de primer plano (#rrggbb o #rrggbbaa) sobre un fondo opaco (#rrggbb)
 * usando composicion alfa simple Porter-Duff source-over.
 */
export function compositeAlphaOverOpaque(
  foregroundHex: string,
  backgroundHex: string,
): HexColor {
  if (!isValidHexColor(foregroundHex)) {
    throw new Error(
      `El primer plano "${foregroundHex}" debe cumplir el formato hexadecimal #rrggbb o #rrggbbaa en minusculas.`,
    );
  }
  if (!isOpaqueHexColor(backgroundHex)) {
    throw new Error(
      `El fondo "${backgroundHex}" debe ser un hexadecimal opaco valido en formato #rrggbb.`,
    );
  }

  if (foregroundHex.length === OPAQUE_HEX_LENGTH) {
    return foregroundHex;
  }

  const foregroundChannels = parseRgbChannels(foregroundHex);
  const backgroundChannels = parseRgbChannels(backgroundHex);
  const alphaByte = Number.parseInt(
    foregroundHex.slice(ALPHA_SLICE_START, ALPHA_SLICE_END),
    HEX_RADIX,
  );
  const alpha = alphaByte / MAX_CHANNEL_BYTE;
  const inverseAlpha = 1 - alpha;

  const compositedRed = formatChannelByte(
    foregroundChannels.red * alpha + backgroundChannels.red * inverseAlpha,
  );
  const compositedGreen = formatChannelByte(
    foregroundChannels.green * alpha + backgroundChannels.green * inverseAlpha,
  );
  const compositedBlue = formatChannelByte(
    foregroundChannels.blue * alpha + backgroundChannels.blue * inverseAlpha,
  );

  return `#${compositedRed}${compositedGreen}${compositedBlue}`;
}

/**
 * Calcula la relacion de contraste WCAG 2.1 entre primer plano y fondo opaco.
 * Si el primer plano incluye canal alfa, se compone previamente sobre el fondo.
 */
export function calculateContrastRatio(
  foregroundHex: string,
  backgroundHex: string,
): number {
  const compositedForeground = compositeAlphaOverOpaque(foregroundHex, backgroundHex);
  const foregroundLuminance = calculateRelativeLuminance(compositedForeground);
  const backgroundLuminance = calculateRelativeLuminance(backgroundHex);

  const lighterLuminance = Math.max(foregroundLuminance, backgroundLuminance);
  const darkerLuminance = Math.min(foregroundLuminance, backgroundLuminance);

  return (
    (lighterLuminance + RELATIVE_LUMINANCE_OFFSET) /
    (darkerLuminance + RELATIVE_LUMINANCE_OFFSET)
  );
}

/**
 * Evalua si el contraste entre primer plano y fondo cumple el umbral minimo indicado.
 */
export function evaluateContrast(
  foregroundHex: string,
  backgroundHex: string,
  minRatio: number = WCAG_AA_NORMAL_CONTRAST,
): ContrastReport {
  if (!Number.isFinite(minRatio) || minRatio < MIN_CONTRAST_RATIO) {
    throw new Error(
      `El umbral minimo de contraste "${String(minRatio)}" debe ser un numero finito mayor o igual a ${String(MIN_CONTRAST_RATIO)}.`,
    );
  }
  if (!isValidHexColor(foregroundHex)) {
    throw new Error(
      `El primer plano "${foregroundHex}" debe cumplir el formato hexadecimal #rrggbb o #rrggbbaa en minusculas.`,
    );
  }
  if (!isOpaqueHexColor(backgroundHex)) {
    throw new Error(
      `El fondo "${backgroundHex}" debe ser un hexadecimal opaco valido en formato #rrggbb.`,
    );
  }

  const compositedForeground = compositeAlphaOverOpaque(foregroundHex, backgroundHex);
  const ratio = calculateContrastRatio(compositedForeground, backgroundHex);

  return {
    foreground: foregroundHex,
    background: backgroundHex,
    compositedForeground,
    ratio,
    minRatio,
    isAccessible: ratio >= minRatio,
  };
}
