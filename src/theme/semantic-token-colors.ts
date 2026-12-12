/**
 * Mapeador puro de tokens semanticos de VS Code desde la paleta semantica.
 */

import type { SemanticPalette } from '../palette/semantic-palette.js';
import type { SemanticTokenColors } from './theme-document.js';

/**
 * Construye el mapa inmutable de tokens semanticos manteniendo paridad cromatica
 * y tipografica con las reglas TextMate del tema.
 */
export function buildSemanticTokenColors(palette: SemanticPalette): SemanticTokenColors {
  const { accents, neutrals } = palette;

  return Object.freeze({
    function: accents.amberGold,
    'function.defaultLibrary': accents.amberGold,
    method: accents.amberGold,
    'method.defaultLibrary': accents.amberGold,
    macro: accents.amberGold,

    type: accents.iceCyan,
    'type.defaultLibrary': accents.iceCyan,
    class: accents.iceCyan,
    'class.defaultLibrary': accents.iceCyan,
    interface: accents.iceCyan,
    enum: accents.iceCyan,
    struct: accents.iceCyan,
    typeParameter: accents.iceCyan,
    namespace: accents.iceCyan,

    number: accents.terracottaOrange,
    enumMember: accents.terracottaOrange,
    'variable.readonly': accents.terracottaOrange,
    'variable.defaultLibrary': accents.terracottaOrange,
    'property.readonly': accents.terracottaOrange,
    regexp: accents.terracottaOrange,

    string: accents.mintTurquoise,

    keyword: Object.freeze({ foreground: accents.skyBlue, italic: true }),
    comment: Object.freeze({ foreground: neutrals.commentForeground, italic: true }),
    parameter: Object.freeze({ foreground: neutrals.foreground, italic: true }),
    'parameter.declaration': Object.freeze({ foreground: neutrals.foreground, italic: true }),

    variable: neutrals.foreground,
    property: neutrals.secondaryForeground,
    'property.declaration': neutrals.secondaryForeground,
    operator: neutrals.secondaryForeground,

    '*.deprecated': Object.freeze({ strikethrough: true }),
  });
}
