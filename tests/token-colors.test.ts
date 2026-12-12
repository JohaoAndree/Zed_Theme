/**
 * Contrato exacto de buildTokenColors contra la tabla de reglas TextMate del ADR-004 (seccion 8, paso 1).
 */

import { describe, expect, it } from 'vitest';
import { BASE_SEMANTIC_PALETTE, type HexColor } from '../src/palette/semantic-palette.js';
import type { TokenColorRule } from '../src/theme/theme-document.js';
import { buildTokenColors } from '../src/theme/token-colors.js';

const ITALIC = 'italic';
const BOLD = 'bold';
const UNDERLINE = 'underline';
const STRIKETHROUGH = 'strikethrough';
const NO_FONT_STYLE = '';

function describeExpectedRule(
  name: string,
  scope: string | readonly string[],
  foreground: HexColor,
  fontStyle?: string,
): TokenColorRule {
  return {
    name,
    scope,
    settings: fontStyle === undefined ? { foreground } : { foreground, fontStyle },
  };
}

function listExpectedRulesInCascadeOrder(): readonly TokenColorRule[] {
  const { accents, neutrals, status } = BASE_SEMANTIC_PALETTE;
  return [
    describeExpectedRule('Comments', ['comment', 'punctuation.definition.comment'], neutrals.commentForeground, ITALIC),
    describeExpectedRule('Keywords and Storage', ['keyword', 'keyword.control', 'storage', 'storage.type', 'storage.modifier'], accents.skyBlue, ITALIC),
    describeExpectedRule('Symbolic Operators', ['keyword.operator', 'keyword.operator.assignment', 'keyword.operator.arithmetic', 'keyword.operator.comparison', 'keyword.operator.logical'], neutrals.secondaryForeground, NO_FONT_STYLE),
    describeExpectedRule('Word Operators', ['keyword.operator.expression', 'keyword.operator.new', 'keyword.operator.wordlike', 'keyword.operator.logical.python'], accents.skyBlue, ITALIC),
    describeExpectedRule('Functions and Methods', ['entity.name.function', 'meta.function-call entity.name.function', 'support.function'], accents.amberGold),
    describeExpectedRule('Types, Classes and Namespaces', ['entity.name.type', 'entity.name.class', 'entity.name.namespace', 'entity.other.inherited-class', 'support.type', 'support.class'], accents.iceCyan),
    describeExpectedRule('Strings', ['string', 'string.quoted', 'string.template'], accents.mintTurquoise),
    describeExpectedRule('String Escapes and Regular Expressions', ['constant.character.escape', 'string.regexp'], accents.terracottaOrange),
    describeExpectedRule('Numbers and Constants', ['constant.numeric', 'constant.language', 'constant.other.enum', 'variable.other.constant'], accents.terracottaOrange),
    describeExpectedRule('Parameters', 'variable.parameter', neutrals.foreground, ITALIC),
    describeExpectedRule('Variables', ['variable', 'variable.other.readwrite', 'variable.other.local'], neutrals.foreground),
    describeExpectedRule('Language Variables', ['variable.language', 'variable.language.this', 'variable.language.self'], accents.skyBlue, ITALIC),
    describeExpectedRule('Properties and Attributes', ['variable.other.property', 'variable.other.object.property', 'entity.other.attribute-name', 'meta.object-literal.key'], neutrals.secondaryForeground),
    describeExpectedRule('Punctuation and Braces', ['punctuation', 'punctuation.separator', 'punctuation.terminator', 'punctuation.accessor', 'meta.brace'], neutrals.mutedForeground),
    describeExpectedRule('Template Interpolation Delimiters', ['punctuation.definition.template-expression.begin', 'punctuation.definition.template-expression.end', 'punctuation.section.embedded'], accents.skyBlue),
    describeExpectedRule('Invalid Syntax', ['invalid', 'invalid.illegal'], status.error, UNDERLINE),
    describeExpectedRule('Deprecated Syntax', 'invalid.deprecated', neutrals.mutedForeground, STRIKETHROUGH),

    describeExpectedRule('Python Decorators', ['entity.name.function.decorator.python', 'punctuation.definition.decorator.python', 'meta.function.decorator.python support.type.python'], accents.amberGold),
    describeExpectedRule('Python Magic Symbols', ['support.function.magic.python', 'support.variable.magic.python'], accents.amberGold),
    describeExpectedRule('Python Parameters', ['variable.parameter.function.language.python', 'variable.parameter.function-call.python'], neutrals.foreground, ITALIC),
    describeExpectedRule('PowerShell Cmdlets and Functions', ['support.function.powershell', 'entity.name.function.powershell'], accents.amberGold),
    describeExpectedRule('PowerShell Flags and Options', ['variable.parameter.option.powershell', 'constant.other.option.powershell'], accents.terracottaOrange, ITALIC),
    describeExpectedRule('PowerShell Variables', 'variable.other.readwrite.powershell', neutrals.foreground),
    describeExpectedRule('PowerShell Variable Sigils', 'punctuation.definition.variable.powershell', neutrals.mutedForeground),
    describeExpectedRule('PowerShell Constants', 'variable.other.constant.powershell', accents.terracottaOrange),
    describeExpectedRule('TypeScript Decorators', ['meta.decorator.ts entity.name.function.ts', 'meta.decorator.tsx entity.name.function.tsx'], accents.amberGold),
    describeExpectedRule('TypeScript Primitives and Builtin Types', ['support.type.primitive.ts', 'support.type.primitive.tsx', 'support.type.builtin.ts', 'support.type.builtin.tsx', 'entity.name.type.alias.ts', 'entity.name.type.interface.ts', 'entity.name.type.enum.ts'], accents.iceCyan),
    describeExpectedRule('TSX Tags and Components', ['entity.name.tag.tsx', 'support.class.component.tsx'], accents.iceCyan),

    describeExpectedRule('JSON and YAML Keys', ['support.type.property-name.json', 'support.type.property-name.yaml', 'entity.name.tag.yaml'], accents.skyBlue),
    describeExpectedRule('JSON and YAML Strings', ['string.quoted.double.json', 'string.quoted.single.yaml', 'string.quoted.double.yaml', 'string.unquoted.plain.out.yaml'], accents.mintTurquoise),
    describeExpectedRule('JSON and YAML Constants and Numbers', ['constant.language.json', 'constant.numeric.json', 'constant.language.boolean.yaml', 'constant.language.null.yaml', 'constant.numeric.yaml'], accents.terracottaOrange),
    describeExpectedRule('YAML Anchors and Aliases', ['entity.name.type.anchor.yaml', 'variable.other.alias.yaml'], accents.amberGold),

    describeExpectedRule('Markdown Headings', ['markup.heading.markdown', 'entity.name.section.markdown', 'punctuation.definition.heading.markdown'], accents.skyBlue, BOLD),
    describeExpectedRule('Markdown Bold', 'markup.bold.markdown', neutrals.foreground, BOLD),
    describeExpectedRule('Markdown Italic', 'markup.italic.markdown', neutrals.foreground, ITALIC),
    describeExpectedRule('Markdown Code', ['markup.inline.raw.string.markdown', 'markup.fenced_code.block.markdown', 'fenced_code.block.language.markdown'], accents.mintTurquoise),
    describeExpectedRule('Markdown Link Titles', ['string.other.link.title.markdown', 'string.other.link.description.markdown'], accents.amberGold),
    describeExpectedRule('Markdown Link URLs', ['markup.underline.link.markdown', 'markup.underline.link.image.markdown'], accents.iceCyan, UNDERLINE),
    describeExpectedRule('Markdown Quotes', 'markup.quote.markdown', neutrals.commentForeground, ITALIC),
    describeExpectedRule('Markdown List Bullets', 'punctuation.definition.list.begin.markdown', accents.terracottaOrange),

    describeExpectedRule('Diff Inserted', ['markup.inserted', 'markup.inserted.diff', 'punctuation.definition.inserted.diff'], status.success),
    describeExpectedRule('Diff Deleted', ['markup.deleted', 'markup.deleted.diff', 'punctuation.definition.deleted.diff'], status.deleted),
    describeExpectedRule('Diff Changed', ['markup.changed', 'markup.changed.diff', 'punctuation.definition.changed.diff'], status.modified),
    describeExpectedRule('Diff Headers', ['meta.diff.header', 'meta.diff.header.from-file', 'meta.diff.header.to-file'], accents.skyBlue, BOLD),
    describeExpectedRule('Diff Ranges', ['meta.diff.range', 'punctuation.definition.range.diff'], accents.amberGold),
  ];
}

describe('Contrato exacto de reglas TextMate (ADR-004, seccion 8 paso 1)', () => {
  it('CA-1, CA-2: buildTokenColors emite exactamente las reglas de la especificacion en orden de cascada', () => {
    expect(buildTokenColors(BASE_SEMANTIC_PALETTE)).toStrictEqual(listExpectedRulesInCascadeOrder());
  });
});
