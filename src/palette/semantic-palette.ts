/**
 * Contratos base y paleta semantica en negro absoluto y 4 acentos calibrados.
 * Fuente unica de verdad cromatica del tema.
 */

/** Cadena hexadecimal canonica en minusculas (#rrggbb o #rrggbbaa). */
export type HexColor = `#${string}`;

/** Patron canonico para validar colores hexadecimales en minusculas. */
export const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}([0-9a-f]{2})?$/;

/** Patron canonico para validar colores hexadecimales opacos en minusculas (#rrggbb). */
export const OPAQUE_HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/;

const MAX_ALPHA_BYTE = 255;

/** Jerarquia de tres superficies por rol espacial: 0=marco, 1=foco, 2=elevado (no orden de luminancia). */
export interface SurfaceHierarchy {
  readonly level0Frame: HexColor;
  readonly level1Focus: HexColor;
  readonly level2Elevated: HexColor;
}

/** Colores neutros acromaticos para texto, micro-superficies y bordes. */
export interface NeutralPalette {
  readonly foreground: HexColor;
  readonly secondaryForeground: HexColor;
  readonly silverForeground: HexColor;
  readonly mutedForeground: HexColor;
  readonly inactiveForeground: HexColor;
  readonly commentForeground: HexColor;
  readonly subtleForeground: HexColor;
  readonly inactiveFrameSurface: HexColor;
  readonly inputSurface: HexColor;
  readonly lineHighlightSurface: HexColor;
  readonly borderSubtle: HexColor;
  readonly border: HexColor;
  readonly borderStrong: HexColor;
}

/** Paleta de 4 acentos en dos temperaturas calibrada para sRGB 6500 K. */
export interface AccentPalette {
  readonly vividYellow: HexColor;
  readonly warmGold: HexColor;
  readonly structureCyan: HexColor;
  readonly iceCyan: HexColor;
}

/** Colores semanticos para diagnosticos y estados de control de versiones. */
export interface StatusPalette {
  readonly error: HexColor;
  readonly warning: HexColor;
  readonly info: HexColor;
  readonly success: HexColor;
  readonly modified: HexColor;
  readonly deleted: HexColor;
}

/** Paleta de 16 colores ANSI para la terminal integrada. */
export interface AnsiPalette {
  readonly black: HexColor;
  readonly red: HexColor;
  readonly green: HexColor;
  readonly yellow: HexColor;
  readonly blue: HexColor;
  readonly magenta: HexColor;
  readonly cyan: HexColor;
  readonly white: HexColor;
  readonly brightBlack: HexColor;
  readonly brightRed: HexColor;
  readonly brightGreen: HexColor;
  readonly brightYellow: HexColor;
  readonly brightBlue: HexColor;
  readonly brightMagenta: HexColor;
  readonly brightCyan: HexColor;
  readonly brightWhite: HexColor;
}

/** Paleta semantica completa consumida por el generador del tema. */
export interface SemanticPalette {
  readonly surfaces: SurfaceHierarchy;
  readonly neutrals: NeutralPalette;
  readonly accents: AccentPalette;
  readonly status: StatusPalette;
  readonly ansi: AnsiPalette;
}

/** Verifica si una cadena cumple el formato hexadecimal canonico. */
export function isValidHexColor(value: string): value is HexColor {
  return HEX_COLOR_PATTERN.test(value);
}

/**
 * Aplica un factor de opacidad [0, 1] a un color hexadecimal opaco (#rrggbb).
 * Lanza Error si el color no es opaco valido o si la opacidad esta fuera de rango.
 */
export function applyOpacity(color: HexColor, opacity: number): HexColor {
  if (!OPAQUE_HEX_COLOR_PATTERN.test(color)) {
    throw new Error(
      `El color "${color}" debe ser un hexadecimal opaco valido en formato #rrggbb sin canal alfa previo.`,
    );
  }
  if (!Number.isFinite(opacity) || opacity < 0 || opacity > 1) {
    throw new Error(
      `La opacidad "${String(opacity)}" debe ser un numero finito dentro del rango [0, 1].`,
    );
  }

  const alphaHex = Math.round(opacity * MAX_ALPHA_BYTE)
    .toString(16)
    .padStart(2, '0');
  return `${color}${alphaHex}`;
}

/** Paleta semantica base inmutable en negro absoluto y 4 acentos calibrados. */
export const BASE_SEMANTIC_PALETTE: SemanticPalette = Object.freeze({
  surfaces: Object.freeze({
    level0Frame: '#0a0a0a',
    level1Focus: '#000000',
    level2Elevated: '#141414',
  }),
  neutrals: Object.freeze({
    foreground: '#e6e6e6',
    secondaryForeground: '#d4d4d4',
    silverForeground: '#b5b5b5',
    mutedForeground: '#9a9a9a',
    inactiveForeground: '#8a8a8a',
    commentForeground: '#808080',
    subtleForeground: '#6e6e6e',
    inactiveFrameSurface: '#060606',
    inputSurface: '#0f0f0f',
    lineHighlightSurface: '#121212',
    borderSubtle: '#1a1a1a',
    border: '#1f1f1f',
    borderStrong: '#2e2e2e',
  }),
  accents: Object.freeze({
    vividYellow: '#ffe600',
    warmGold: '#f2c94c',
    structureCyan: '#3fa9cc',
    iceCyan: '#56d4ff',
  }),
  status: Object.freeze({
    error: '#ff5252',
    warning: '#f2c94c',
    info: '#56d4ff',
    success: '#00e676',
    modified: '#3fa9cc',
    deleted: '#ff5252',
  }),
  ansi: Object.freeze({
    black: '#141414',
    red: '#ff5252',
    green: '#00e676',
    yellow: '#ffe600',
    blue: '#3fa9cc',
    magenta: '#ff9632',
    cyan: '#3fe0ff',
    white: '#d4d4d4',
    brightBlack: '#767676',
    brightRed: '#ff7a7a',
    brightGreen: '#24ff6b',
    brightYellow: '#ffe600',
    brightBlue: '#56d4ff',
    brightMagenta: '#ffb347',
    brightCyan: '#4ae8ff',
    brightWhite: '#ffffff',
  }),
});
