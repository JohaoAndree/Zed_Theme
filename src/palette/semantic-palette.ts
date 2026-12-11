/**
 * Contratos base y paleta semantica inicial en carbon neutro.
 * Fuente unica de verdad cromatica del tema.
 */

/** Cadena hexadecimal canonica en minusculas (#rrggbb o #rrggbbaa). */
export type HexColor = `#${string}`;

/** Patron canonico para validar colores hexadecimales en minusculas. */
export const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}([0-9a-f]{2})?$/;

/** Jerarquia de tres niveles de superficie en carbon neutro. */
export interface SurfaceHierarchy {
  readonly level0Frame: HexColor;
  readonly level1Focus: HexColor;
  readonly level2Elevated: HexColor;
}

/** Colores neutros base para texto y bordes. */
export interface NeutralPalette {
  readonly foreground: HexColor;
  readonly mutedForeground: HexColor;
  readonly border: HexColor;
}

/** Paleta semantica completa consumida por el generador del tema. */
export interface SemanticPalette {
  readonly surfaces: SurfaceHierarchy;
  readonly neutrals: NeutralPalette;
}

/** Verifica si una cadena cumple el formato hexadecimal canonico. */
export function isValidHexColor(value: string): value is HexColor {
  return HEX_COLOR_PATTERN.test(value);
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
    mutedForeground: '#9a9a9a',
    border: '#323232',
  }),
});
