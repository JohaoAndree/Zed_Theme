/**
 * Pruebas de Auditoria que anclan el verificador WCAG 2.1 a valores de referencia independientes.
 */

import { describe, expect, it } from 'vitest';
import type { HexColor } from '../src/palette/semantic-palette.js';
import {
  calculateContrastRatio,
  calculateRelativeLuminance,
  evaluateContrast,
  WCAG_AA_NORMAL_CONTRAST,
} from './wcag-contrast.js';

// Coeficientes por canal de la definicion W3C de relative luminance (https://www.w3.org/TR/WCAG21/#dfn-relative-luminance).
const W3C_RED_LUMINANCE_COEFFICIENT = 0.2126;
const W3C_GREEN_LUMINANCE_COEFFICIENT = 0.7152;
const W3C_BLUE_LUMINANCE_COEFFICIENT = 0.0722;
// Valores calculados fuera del modulo con la formula W3C: 0x80 y 0x0b caen en el tramo gamma, 0x0a en el lineal.
const MID_GRAY_RELATIVE_LUMINANCE = 0.21586050011389923;
const LINEAR_BRANCH_GRAY_RELATIVE_LUMINANCE = 0.003035269835488375;
const GAMMA_BRANCH_GRAY_RELATIVE_LUMINANCE = 0.0033465357638991604;
const LIGHTEST_AA_GRAY_ON_WHITE_RATIO = 4.54;
const DARKEST_FAILING_GRAY_ON_WHITE_RATIO = 4.48;
const LUMINANCE_TOLERANCE_DIGITS = 10;
const RATIO_TOLERANCE_DIGITS = 2;

function toSyntheticHex(digits: string): HexColor {
  return `#${digits}`;
}

describe('CA-4: verificador WCAG 2.1 anclado a valores de referencia W3C (Auditoria)', () => {
  it('CA-4: calculateRelativeLuminance de cada primario puro devuelve el coeficiente W3C de su canal', () => {
    expect(calculateRelativeLuminance(toSyntheticHex('ff0000'))).toBeCloseTo(
      W3C_RED_LUMINANCE_COEFFICIENT,
      LUMINANCE_TOLERANCE_DIGITS,
    );
    expect(calculateRelativeLuminance(toSyntheticHex('00ff00'))).toBeCloseTo(
      W3C_GREEN_LUMINANCE_COEFFICIENT,
      LUMINANCE_TOLERANCE_DIGITS,
    );
    expect(calculateRelativeLuminance(toSyntheticHex('0000ff'))).toBeCloseTo(
      W3C_BLUE_LUMINANCE_COEFFICIENT,
      LUMINANCE_TOLERANCE_DIGITS,
    );
  });

  it('CA-4: calculateRelativeLuminance de gris medio 0x80 coincide con la curva gamma sRGB W3C', () => {
    expect(calculateRelativeLuminance(toSyntheticHex('808080'))).toBeCloseTo(
      MID_GRAY_RELATIVE_LUMINANCE,
      LUMINANCE_TOLERANCE_DIGITS,
    );
  });

  it('CA-4: calculateRelativeLuminance usa el tramo lineal en 0x0a y el tramo gamma en 0x0b', () => {
    expect(calculateRelativeLuminance(toSyntheticHex('0a0a0a'))).toBeCloseTo(
      LINEAR_BRANCH_GRAY_RELATIVE_LUMINANCE,
      LUMINANCE_TOLERANCE_DIGITS,
    );
    expect(calculateRelativeLuminance(toSyntheticHex('0b0b0b'))).toBeCloseTo(
      GAMMA_BRANCH_GRAY_RELATIVE_LUMINANCE,
      LUMINANCE_TOLERANCE_DIGITS,
    );
  });

  it('CA-4: evaluateContrast sobre blanco aprueba gris 0x76 y rechaza gris 0x77 en el umbral AA normal', () => {
    const white = toSyntheticHex('ffffff');
    const passingGrayReport = evaluateContrast(toSyntheticHex('767676'), white, WCAG_AA_NORMAL_CONTRAST);
    const failingGrayReport = evaluateContrast(toSyntheticHex('777777'), white, WCAG_AA_NORMAL_CONTRAST);

    expect(passingGrayReport.ratio).toBeCloseTo(LIGHTEST_AA_GRAY_ON_WHITE_RATIO, RATIO_TOLERANCE_DIGITS);
    expect(passingGrayReport.isAccessible).toBe(true);
    expect(failingGrayReport.ratio).toBeCloseTo(
      DARKEST_FAILING_GRAY_ON_WHITE_RATIO,
      RATIO_TOLERANCE_DIGITS,
    );
    expect(failingGrayReport.isAccessible).toBe(false);
    expect(calculateContrastRatio(white, toSyntheticHex('767676'))).toBeCloseTo(
      passingGrayReport.ratio,
      LUMINANCE_TOLERANCE_DIGITS,
    );
  });
});
