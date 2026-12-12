/**
 * Contratos base y paleta semantica inicial en carbon neutro.
 * Fuente unica de verdad cromatica del tema.
 */

/** Cadena hexadecimal canonica en minusculas (#rrggbb o #rrggbbaa). */
export type HexColor = `#${string}`;

/** Patron canonico para validar colores hexadecimales en minusculas. */
export const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}([0-9a-f]{2})?$/;

/** Patron canonico para validar colores hexadecimales opacos en minusculas (#rrggbb). */
export const OPAQUE_HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/;

const MAX_ALPHA_BYTE = 255;

/** Jerarquia de tres niveles de superficie en carbon neutro. */
export interface SurfaceHierarchy {
  readonly level0Frame: HexColor;
  readonly level1Focus: HexColor;
  readonly level2Elevated: HexColor;
}

/** Colores neutros para texto, comentarios y bordes en carbon neutro. */
export interface NeutralPalette {
  readonly foreground: HexColor;
  readonly secondaryForeground: HexColor;
  readonly mutedForeground: HexColor;
  readonly commentForeground: HexColor;
  readonly subtleForeground: HexColor;
  readonly border: HexColor;
  readonly borderStrong: HexColor;
}

/** Colores de acento de la tetrada base mas cian hielo para tipos y clases. */
export interface AccentPalette {
  readonly amberGold: HexColor;
  readonly terracottaOrange: HexColor;
  readonly mintTurquoise: HexColor;
  readonly skyBlue: HexColor;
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
  return `${color}${alphaHex}` as HexColor;
}

/** Paleta semantica base inmutable en carbon neutro puro. */
export const BASE_SEMANTIC_PALETTE: SemanticPalette = Object.freeze({
  surfaces: Object.freeze({
    level0Frame: '#161616',
    level1Focus: '#1e1e1e',
    level2Elevated: '#262626',
  }),
  neutrals: Object.freeze({
    foreground: '#e0e0e0',
    secondaryForeground: '#bdbdbd',
    mutedForeground: '#9a9a9a',
    commentForeground: '#878787',
    subtleForeground: '#6b6b6b',
    border: '#323232',
    borderStrong: '#484848',
  }),
  accents: Object.freeze({
    amberGold: '#e5b567',
    terracottaOrange: '#e08a5b',
    mintTurquoise: '#6bc5a8',
    skyBlue: '#76b4e8',
    iceCyan: '#88d4e6',
  }),
  status: Object.freeze({
    error: '#e57373',
    warning: '#e5b567',
    info: '#76b4e8',
    success: '#6bc5a8',
    modified: '#76b4e8',
    deleted: '#e57373',
  }),
  ansi: Object.freeze({
    black: '#1e1e1e',
    red: '#e57373',
    green: '#6bc5a8',
    yellow: '#e5b567',
    blue: '#76b4e8',
    magenta: '#c9a07a',
    cyan: '#88d4e6',
    white: '#d4d4d4',
    brightBlack: '#767676',
    brightRed: '#f08c8c',
    brightGreen: '#86d6bc',
    brightYellow: '#f0c980',
    brightBlue: '#93c6f0',
    brightMagenta: '#dbb896',
    brightCyan: '#a3e1ef',
    brightWhite: '#f0f0f0',
  }),
});
