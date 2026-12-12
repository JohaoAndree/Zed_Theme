/**
 * Auxiliar unico de analisis cromatico HSL y deteccion de bandas prohibidas para pruebas.
 */

import { isValidHexColor, type HexColor } from '../src/palette/semantic-palette.js';

/** Limite inferior de matiz (en grados) para tonos morado/violeta prohibidos. */
export const PURPLE_HUE_MIN = 255;

/** Limite superior de matiz (en grados) para tonos morado/violeta prohibidos. */
export const PURPLE_HUE_MAX = 330;

/** Limite superior de matiz (en grados) del tramo bajo de rojo/coral. */
export const RED_LOW_HUE_MAX = 15;

/** Limite inferior de matiz (en grados) del tramo alto de rojo/coral. */
export const RED_HIGH_HUE_MIN = 345;

const HEX_RADIX = 16;
const MAX_CHANNEL_BYTE = 255;
const HUE_DEGREES_PER_SECTOR = 60;
const FULL_HUE_DEGREES = 360;
const RED_SECTOR_MODULO = 6;
const GREEN_SECTOR_OFFSET = 2;
const BLUE_SECTOR_OFFSET = 4;

const RED_SLICE_START = 1;
const RED_SLICE_END = 3;
const GREEN_SLICE_START = 3;
const GREEN_SLICE_END = 5;
const BLUE_SLICE_START = 5;
const BLUE_SLICE_END = 7;

/** Coordenadas de matiz (grados [0, 360)) y saturacion ([0, 1]) en espacio HSL. */
export interface HslColor {
  readonly hue: number;
  readonly saturation: number;
}

/**
 * Convierte un color hexadecimal canonico (#rrggbb o #rrggbbaa) a matiz y saturacion HSL.
 * Lanza Error Fail Fast si la cadena no cumple el formato hexadecimal valido.
 */
export function convertHexToHsl(hexColor: HexColor): HslColor {
  if (!isValidHexColor(hexColor)) {
    throw new Error(
      `El color "${hexColor}" debe cumplir el formato hexadecimal #rrggbb o #rrggbbaa en minusculas para convertir a HSL.`,
    );
  }

  const red = Number.parseInt(hexColor.slice(RED_SLICE_START, RED_SLICE_END), HEX_RADIX) / MAX_CHANNEL_BYTE;
  const green = Number.parseInt(hexColor.slice(GREEN_SLICE_START, GREEN_SLICE_END), HEX_RADIX) / MAX_CHANNEL_BYTE;
  const blue = Number.parseInt(hexColor.slice(BLUE_SLICE_START, BLUE_SLICE_END), HEX_RADIX) / MAX_CHANNEL_BYTE;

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
    rawHue = ((green - blue) / delta) % RED_SECTOR_MODULO;
  } else if (maxChannel === green) {
    rawHue = (blue - red) / delta + GREEN_SECTOR_OFFSET;
  } else {
    rawHue = (red - green) / delta + BLUE_SECTOR_OFFSET;
  }

  const hue = (rawHue * HUE_DEGREES_PER_SECTOR + FULL_HUE_DEGREES) % FULL_HUE_DEGREES;
  return { hue, saturation };
}

/** Indica si un color HSL pertenece a la banda prohibida morado/violeta. */
export function isPurpleHue(hslColor: HslColor): boolean {
  return (
    hslColor.saturation > 0 &&
    hslColor.hue >= PURPLE_HUE_MIN &&
    hslColor.hue <= PURPLE_HUE_MAX
  );
}

/** Indica si un color HSL pertenece a la banda restringida rojo/coral. */
export function isRedCoralHue(hslColor: HslColor): boolean {
  return (
    hslColor.saturation > 0 &&
    (hslColor.hue <= RED_LOW_HUE_MAX || hslColor.hue >= RED_HIGH_HUE_MIN)
  );
}
