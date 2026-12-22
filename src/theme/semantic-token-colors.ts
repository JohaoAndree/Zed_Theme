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
    function: accents.vividYellow,
    'function.defaultLibrary': accents.vividYellow,
    method: accents.vividYellow,
    'method.defaultLibrary': accents.vividYellow,
    macro: accents.vividYellow,
    decorator: accents.vividYellow,

    type: accents.iceCyan,
    'type.defaultLibrary': accents.iceCyan,
    class: accents.iceCyan,
    'class.defaultLibrary': accents.iceCyan,
    interface: accents.iceCyan,
    enum: accents.iceCyan,
    struct: accents.iceCyan,
    typeParameter: accents.iceCyan,
    namespace: accents.iceCyan,
    // builtinType respaldado por rust-analyzer Semantic Syntax Highlighting (paridad con Rust Primitive Types).
    builtinType: accents.iceCyan,

    string: accents.warmGold,
    number: accents.warmGold,
    enumMember: accents.warmGold,
    regexp: accents.warmGold,
    'variable.readonly.defaultLibrary': accents.warmGold,

    keyword: accents.structureCyan,
    // selfParameter respaldado por Microsoft Pylance Semantic Highlighting.
    selfParameter: accents.structureCyan,
    // lifetime respaldado por rust-analyzer Semantic Syntax Highlighting (paridad con Rust Lifetimes).
    lifetime: accents.structureCyan,
    // label respaldado por VS Code Semantic Highlighting Guide para etiquetas de bucle/salto.
    label: accents.structureCyan,

    comment: Object.freeze({ foreground: neutrals.commentForeground, italic: true }),

    variable: neutrals.foreground,
    'variable.readonly': neutrals.foreground,
    'variable.defaultLibrary': neutrals.foreground,
    parameter: neutrals.foreground,
    'parameter.declaration': neutrals.foreground,
    property: neutrals.foreground,
    'property.declaration': neutrals.foreground,
    'property.readonly': neutrals.foreground,
    // event respaldado por VS Code Semantic Highlighting Guide para eventos en C# y TypeScript.
    event: neutrals.foreground,

    operator: neutrals.secondaryForeground,

    '*.deprecated': Object.freeze({ strikethrough: true }),
  });
}
