/**
 * Renderizado puro y determinista del icono PNG de la extension a partir de SemanticPalette.
 */

import {
  OPAQUE_HEX_COLOR_PATTERN,
  type HexColor,
  type SemanticPalette,
} from '../palette/semantic-palette.js';

/** Dimension cuadrada canonica (px) del icono PNG del Marketplace. */
export const EXTENSION_ICON_SIZE = 256;

const RGB_CHANNELS = 3;
const SUPERSAMPLE_AXIS = 2;
const SUPERSAMPLE_COUNT = SUPERSAMPLE_AXIS * SUPERSAMPLE_AXIS;

const CARD_MARGIN = 16;
const CARD_BORDER_WIDTH = 4;
const CARD_OUTER_RADIUS = 36;
const CARD_INNER_RADIUS = CARD_OUTER_RADIUS - CARD_BORDER_WIDTH;

const TOP_ACCENT_WIDTH = 120;
const TOP_ACCENT_HEIGHT = 6;
const TOP_ACCENT_TOP = CARD_MARGIN + CARD_BORDER_WIDTH;

const Z_LEFT = 70;
const Z_RIGHT = 186;
const Z_TOP = 58;
const Z_BOTTOM = 178;
const Z_STROKE = 26;
const Z_DIAGONAL_SLICE_WIDTH = 40;

const ACCENT_ROW_TOP = 194;
const ACCENT_ROW_BOTTOM = 208;
const CYAN_ACCENT_RIGHT = 116;
const GOLD_ACCENT_LEFT = 128;
const GOLD_ACCENT_RIGHT = 156;

/** Imagen raster RGB intercalada (8 bits por canal) sin metadatos externos. */
export interface IconRaster {
  readonly width: number;
  readonly height: number;
  readonly pixels: Uint8Array;
}

interface RgbColor {
  readonly red: number;
  readonly green: number;
  readonly blue: number;
}

interface IconPaletteRgb {
  readonly frame: RgbColor;
  readonly focus: RgbColor;
  readonly border: RgbColor;
  readonly primary: RgbColor;
  readonly warm: RgbColor;
  readonly ice: RgbColor;
}

interface RectBounds {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

const CARD_OUTER_RECT: RectBounds = {
  left: CARD_MARGIN,
  top: CARD_MARGIN,
  right: EXTENSION_ICON_SIZE - CARD_MARGIN,
  bottom: EXTENSION_ICON_SIZE - CARD_MARGIN,
};

const CARD_INNER_RECT: RectBounds = {
  left: CARD_MARGIN + CARD_BORDER_WIDTH,
  top: CARD_MARGIN + CARD_BORDER_WIDTH,
  right: EXTENSION_ICON_SIZE - CARD_MARGIN - CARD_BORDER_WIDTH,
  bottom: EXTENSION_ICON_SIZE - CARD_MARGIN - CARD_BORDER_WIDTH,
};

const TOP_ACCENT_RECT: RectBounds = {
  left: (EXTENSION_ICON_SIZE - TOP_ACCENT_WIDTH) / 2,
  top: TOP_ACCENT_TOP,
  right: (EXTENSION_ICON_SIZE + TOP_ACCENT_WIDTH) / 2,
  bottom: TOP_ACCENT_TOP + TOP_ACCENT_HEIGHT,
};

const CYAN_ACCENT_RECT: RectBounds = {
  left: Z_LEFT,
  top: ACCENT_ROW_TOP,
  right: CYAN_ACCENT_RIGHT,
  bottom: ACCENT_ROW_BOTTOM,
};

const GOLD_ACCENT_RECT: RectBounds = {
  left: GOLD_ACCENT_LEFT,
  top: ACCENT_ROW_TOP,
  right: GOLD_ACCENT_RIGHT,
  bottom: ACCENT_ROW_BOTTOM,
};

function parseOpaqueHexToRgb(color: HexColor, label: string): RgbColor {
  if (!OPAQUE_HEX_COLOR_PATTERN.test(color)) {
    throw new Error(
      `Color invalido en "${label}": "${color}" debe tener formato hexadecimal opaco #rrggbb.`,
    );
  }
  return {
    red: Number.parseInt(color.slice(1, 3), 16),
    green: Number.parseInt(color.slice(3, 5), 16),
    blue: Number.parseInt(color.slice(5, 7), 16),
  };
}

function resolveIconPalette(palette: SemanticPalette): IconPaletteRgb {
  return {
    frame: parseOpaqueHexToRgb(palette.surfaces.level0Frame, 'palette.surfaces.level0Frame'),
    focus: parseOpaqueHexToRgb(palette.surfaces.level1Focus, 'palette.surfaces.level1Focus'),
    border: parseOpaqueHexToRgb(palette.neutrals.borderStrong, 'palette.neutrals.borderStrong'),
    primary: parseOpaqueHexToRgb(palette.accents.vividYellow, 'palette.accents.vividYellow'),
    warm: parseOpaqueHexToRgb(palette.accents.warmGold, 'palette.accents.warmGold'),
    ice: parseOpaqueHexToRgb(palette.accents.iceCyan, 'palette.accents.iceCyan'),
  };
}

function isInsideRect(x: number, y: number, rect: RectBounds): boolean {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

function isInsideRoundedRect(x: number, y: number, rect: RectBounds, radius: number): boolean {
  const halfWidth = (rect.right - rect.left) / 2;
  const halfHeight = (rect.bottom - rect.top) / 2;
  const centerX = rect.left + halfWidth;
  const centerY = rect.top + halfHeight;
  const dx = Math.max(Math.abs(x - centerX) - (halfWidth - radius), 0);
  const dy = Math.max(Math.abs(y - centerY) - (halfHeight - radius), 0);
  return dx * dx + dy * dy <= radius * radius;
}

function isInsideZMonogram(x: number, y: number): boolean {
  if (x < Z_LEFT || x > Z_RIGHT || y < Z_TOP || y > Z_BOTTOM) {
    return false;
  }
  const diagonalTop = Z_TOP + Z_STROKE;
  const diagonalBottom = Z_BOTTOM - Z_STROKE;
  if (y <= diagonalTop || y >= diagonalBottom) {
    return true;
  }
  const progress = (y - diagonalTop) / (diagonalBottom - diagonalTop);
  const diagonalTravel = Z_RIGHT - Z_DIAGONAL_SLICE_WIDTH - Z_LEFT;
  const leftEdge = Z_RIGHT - Z_DIAGONAL_SLICE_WIDTH - progress * diagonalTravel;
  return x >= leftEdge && x <= leftEdge + Z_DIAGONAL_SLICE_WIDTH;
}

function resolveSubpixelColor(x: number, y: number, colors: IconPaletteRgb): RgbColor {
  if (!isInsideRoundedRect(x, y, CARD_OUTER_RECT, CARD_OUTER_RADIUS)) {
    return colors.frame;
  }
  if (!isInsideRoundedRect(x, y, CARD_INNER_RECT, CARD_INNER_RADIUS)) {
    return colors.border;
  }
  if (isInsideRect(x, y, TOP_ACCENT_RECT) || isInsideZMonogram(x, y)) {
    return colors.primary;
  }
  if (isInsideRect(x, y, CYAN_ACCENT_RECT)) {
    return colors.ice;
  }
  if (isInsideRect(x, y, GOLD_ACCENT_RECT)) {
    return colors.warm;
  }
  return colors.focus;
}

function samplePixelRgb(px: number, py: number, colors: IconPaletteRgb): RgbColor {
  let redSum = 0;
  let greenSum = 0;
  let blueSum = 0;

  for (let sy = 0; sy < SUPERSAMPLE_AXIS; sy += 1) {
    const sampleY = py + (sy + 0.5) / SUPERSAMPLE_AXIS;
    for (let sx = 0; sx < SUPERSAMPLE_AXIS; sx += 1) {
      const sampleX = px + (sx + 0.5) / SUPERSAMPLE_AXIS;
      const color = resolveSubpixelColor(sampleX, sampleY, colors);
      redSum += color.red;
      greenSum += color.green;
      blueSum += color.blue;
    }
  }

  return {
    red: Math.round(redSum / SUPERSAMPLE_COUNT),
    green: Math.round(greenSum / SUPERSAMPLE_COUNT),
    blue: Math.round(blueSum / SUPERSAMPLE_COUNT),
  };
}

/**
 * Renderiza el icono cuadrado 256x256 RGB del tema usando exclusivamente colores de la paleta.
 */
export function renderExtensionIcon(palette: SemanticPalette): IconRaster {
  const colors = resolveIconPalette(palette);
  const pixels = new Uint8Array(EXTENSION_ICON_SIZE * EXTENSION_ICON_SIZE * RGB_CHANNELS);

  for (let py = 0; py < EXTENSION_ICON_SIZE; py += 1) {
    const rowOffset = py * EXTENSION_ICON_SIZE * RGB_CHANNELS;
    for (let px = 0; px < EXTENSION_ICON_SIZE; px += 1) {
      const pixel = samplePixelRgb(px, py, colors);
      const offset = rowOffset + px * RGB_CHANNELS;
      pixels[offset] = pixel.red;
      pixels[offset + 1] = pixel.green;
      pixels[offset + 2] = pixel.blue;
    }
  }

  return {
    width: EXTENSION_ICON_SIZE,
    height: EXTENSION_ICON_SIZE,
    pixels,
  };
}
