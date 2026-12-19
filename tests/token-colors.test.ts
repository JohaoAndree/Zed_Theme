/**
 * Contrato exacto de buildTokenColors contra la tabla de 48 reglas TextMate de ADR-006.
 */

import { describe, expect, it } from 'vitest';
import { BASE_SEMANTIC_PALETTE, type HexColor } from '../src/palette/semantic-palette.js';
import type { TokenColorRule } from '../src/theme/theme-document.js';
import { buildTokenColors } from '../src/theme/token-colors.js';

const ITALIC = 'italic';
const BOLD = 'bold';
const UNDERLINE = 'underline';
const STRIKETHROUGH = 'strikethrough';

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
    describeExpectedRule(
      'Comments',
      ['comment', 'punctuation.definition.comment'],
      neutrals.commentForeground,
      ITALIC,
    ),
    describeExpectedRule(
      'Keywords and Storage',
      ['keyword', 'keyword.control', 'storage', 'storage.type', 'storage.modifier'],
      accents.structureCyan,
    ),
    describeExpectedRule(
      'Symbolic Operators',
      [
        'keyword.operator',
        'keyword.operator.assignment',
        'keyword.operator.arithmetic',
        'keyword.operator.comparison',
        'keyword.operator.logical',
      ],
      neutrals.secondaryForeground,
    ),
    describeExpectedRule(
      'Word and Logical Operators',
      [
        'keyword.operator.expression',
        'keyword.operator.new',
        'keyword.operator.wordlike',
        'keyword.operator.logical.python',
      ],
      accents.structureCyan,
    ),
    describeExpectedRule(
      'Functions and Methods',
      [
        'entity.name.function',
        'meta.function-call entity.name.function',
        'meta.function-call.generic',
        'support.function',
        'entity.name.function.decorator',
      ],
      accents.vividYellow,
    ),
    describeExpectedRule(
      'Types, Classes and Namespaces',
      [
        'entity.name.type',
        'entity.name.class',
        'entity.name.namespace',
        'entity.other.inherited-class',
        'support.type',
        'support.class',
      ],
      accents.iceCyan,
    ),
    describeExpectedRule(
      'Strings',
      ['string', 'string.quoted', 'string.template'],
      accents.warmGold,
    ),
    describeExpectedRule(
      'Documentation Strings',
      [
        'string.docstring',
        'string.quoted.docstring.single.python',
        'string.quoted.docstring.multi.python',
        'string.quoted.docstring.raw.single.python',
        'string.quoted.docstring.raw.multi.python',
        'comment.block.documentation',
      ],
      neutrals.mutedForeground,
    ),
    describeExpectedRule(
      'String Escapes and Regular Expressions',
      ['constant.character.escape', 'string.regexp'],
      accents.warmGold,
    ),
    describeExpectedRule('Language Constants', ['constant.language'], accents.structureCyan),
    describeExpectedRule(
      'Numbers and Constants',
      ['constant.numeric', 'constant.other', 'constant.other.enum', 'variable.other.constant'],
      accents.warmGold,
    ),
    describeExpectedRule('Parameters', 'variable.parameter', neutrals.foreground),
    describeExpectedRule(
      'Variables',
      [
        'variable',
        'variable.other.readwrite',
        'variable.other.readwrite.alias',
        'variable.other.local',
        'punctuation.definition.variable',
      ],
      neutrals.foreground,
    ),
    describeExpectedRule(
      'Language Variables',
      [
        'variable.language',
        'variable.language.this',
        'variable.language.self',
        'variable.language.special.self.python',
      ],
      accents.structureCyan,
    ),
    describeExpectedRule(
      'Properties and Attributes',
      [
        'variable.other.property',
        'variable.object.property',
        'variable.other.object.property',
        'entity.other.attribute-name',
        'meta.object-literal.key',
      ],
      neutrals.foreground,
    ),
    describeExpectedRule(
      'Punctuation and Braces',
      [
        'punctuation',
        'punctuation.separator',
        'punctuation.terminator',
        'punctuation.accessor',
        'meta.brace',
      ],
      neutrals.mutedForeground,
    ),
    describeExpectedRule(
      'Template Interpolation Delimiters',
      [
        'punctuation.definition.template-expression.begin',
        'punctuation.definition.template-expression.end',
        'punctuation.definition.string.template.begin',
        'punctuation.definition.string.template.end',
        'punctuation.section.embedded',
        'punctuation.definition.decorator',
      ],
      accents.structureCyan,
    ),
    describeExpectedRule('Invalid Syntax', ['invalid', 'invalid.illegal'], status.error, UNDERLINE),
    describeExpectedRule(
      'Deprecated Syntax',
      'invalid.deprecated',
      neutrals.mutedForeground,
      STRIKETHROUGH,
    ),

    describeExpectedRule(
      'Python Decorators',
      [
        'entity.name.function.decorator.python',
        'meta.function.decorator.python',
        'meta.function.decorator.python support.type.python',
      ],
      accents.vividYellow,
    ),
    describeExpectedRule(
      'Python Magic Symbols',
      ['support.function.magic.python', 'support.variable.magic.python'],
      accents.vividYellow,
    ),
    describeExpectedRule(
      'Python Parameters',
      ['variable.parameter.function.language.python', 'variable.parameter.function-call.python'],
      neutrals.foreground,
    ),
    describeExpectedRule(
      'PowerShell Cmdlets and Functions',
      ['support.function.powershell', 'entity.name.function.powershell'],
      accents.vividYellow,
    ),
    describeExpectedRule(
      'PowerShell Flags and Options',
      ['variable.parameter.option.powershell', 'constant.other.option.powershell'],
      neutrals.foreground,
    ),
    describeExpectedRule(
      'PowerShell Variables and Sigils',
      ['variable.other.readwrite.powershell', 'punctuation.definition.variable.powershell'],
      neutrals.foreground,
    ),
    describeExpectedRule('PowerShell Constants', 'variable.other.constant.powershell', accents.warmGold),
    describeExpectedRule(
      'TypeScript and JavaScript Decorators',
      [
        'meta.decorator.ts entity.name.function.ts',
        'meta.decorator.tsx entity.name.function.tsx',
      ],
      accents.vividYellow,
    ),
    describeExpectedRule(
      'TypeScript Primitives and Builtin Types',
      [
        'support.type.python',
        'support.type.primitive.ts',
        'support.type.primitive.tsx',
        'support.type.builtin.ts',
        'support.type.builtin.tsx',
        'entity.name.type.alias.ts',
        'entity.name.type.interface.ts',
        'entity.name.type.enum.ts',
      ],
      accents.iceCyan,
    ),
    describeExpectedRule(
      'TSX and JSX Tags and Components',
      [
        'entity.name.tag.tsx',
        'support.class.component.tsx',
        'entity.name.tag.jsx',
        'support.class.component.jsx',
      ],
      accents.iceCyan,
    ),

    describeExpectedRule(
      'JSON and YAML Keys',
      ['support.type.property-name.json', 'support.type.property-name.yaml', 'entity.name.tag.yaml'],
      accents.iceCyan,
    ),
    describeExpectedRule(
      'JSON and YAML Structural Punctuation',
      [
        'punctuation.separator.key-value.yaml',
        'punctuation.separator.dictionary.key-value.json',
        'punctuation.definition.block.sequence.item.yaml',
        'punctuation.support.type.property-name.begin.json',
        'punctuation.support.type.property-name.end.json',
        'punctuation.separator.dictionary.pair.json',
        'punctuation.separator.array.json',
      ],
      accents.structureCyan,
    ),
    describeExpectedRule(
      'JSON and YAML Strings',
      [
        'string.quoted.double.json',
        'string.quoted.single.yaml',
        'string.quoted.double.yaml',
        'string.unquoted.plain.out.yaml',
        'string.unquoted.plain.in.yaml',
        'string.unquoted.block.yaml',
        'punctuation.definition.string.begin.json',
        'punctuation.definition.string.end.json',
      ],
      accents.warmGold,
    ),
    describeExpectedRule(
      'JSON and YAML Language Literals',
      ['constant.language.json', 'constant.language.boolean.yaml', 'constant.language.null.yaml'],
      accents.structureCyan,
    ),
    describeExpectedRule(
      'JSON and YAML Numbers',
      ['constant.numeric.json', 'constant.numeric.yaml'],
      accents.warmGold,
    ),
    describeExpectedRule(
      'YAML Anchors and Aliases',
      ['entity.name.type.anchor.yaml', 'variable.other.alias.yaml'],
      accents.vividYellow,
    ),

    describeExpectedRule(
      'Markdown Headings',
      ['markup.heading', 'markup.heading.markdown', 'entity.name.section.markdown'],
      accents.vividYellow,
      BOLD,
    ),
    describeExpectedRule(
      'Markdown Structural Punctuation',
      [
        'punctuation.definition.heading.markdown',
        'punctuation.definition.list.begin.markdown',
        'punctuation.definition.bold.markdown',
        'punctuation.definition.italic.markdown',
        'punctuation.definition.strikethrough.markdown',
        'punctuation.definition.raw.markdown',
        'punctuation.definition.markdown',
        'punctuation.definition.quote.begin.markdown',
        'punctuation.definition.link.title.begin.markdown',
        'punctuation.definition.link.title.end.markdown',
        'punctuation.definition.metadata.markdown',
        'punctuation.definition.string.begin.markdown',
        'punctuation.definition.string.end.markdown',
      ],
      accents.structureCyan,
    ),
    describeExpectedRule('Markdown Bold', 'markup.bold.markdown', neutrals.foreground, BOLD),
    describeExpectedRule('Markdown Italic', 'markup.italic.markdown', neutrals.foreground, ITALIC),
    describeExpectedRule(
      'Markdown Code',
      [
        'markup.inline.raw',
        'markup.inline.raw.string',
        'markup.inline.raw.string.markdown',
        'markup.fenced_code.block.markdown',
        'fenced_code.block.language',
        'fenced_code.block.language.markdown',
      ],
      accents.warmGold,
    ),
    describeExpectedRule(
      'Markdown Link Titles',
      ['string.other.link.title.markdown', 'string.other.link.description.markdown'],
      accents.warmGold,
    ),
    describeExpectedRule(
      'Markdown Link URLs',
      ['markup.underline.link.markdown', 'markup.underline.link.image.markdown'],
      accents.vividYellow,
      UNDERLINE,
    ),
    describeExpectedRule('Markdown Quotes', 'markup.quote.markdown', neutrals.silverForeground),

    describeExpectedRule(
      'Diff Inserted',
      ['markup.inserted', 'markup.inserted.diff', 'punctuation.definition.inserted.diff'],
      status.success,
    ),
    describeExpectedRule(
      'Diff Deleted',
      ['markup.deleted', 'markup.deleted.diff', 'punctuation.definition.deleted.diff'],
      status.deleted,
    ),
    describeExpectedRule(
      'Diff Changed',
      ['markup.changed', 'markup.changed.diff', 'punctuation.definition.changed.diff'],
      neutrals.silverForeground,
    ),
    describeExpectedRule(
      'Diff Headers',
      ['meta.diff.header', 'meta.diff.header.from-file', 'meta.diff.header.to-file'],
      neutrals.silverForeground,
      BOLD,
    ),
    describeExpectedRule(
      'Diff Ranges',
      ['meta.diff.range', 'punctuation.definition.range.diff'],
      neutrals.silverForeground,
    ),
  ];
}

describe('Contrato exacto de reglas TextMate (ADR-006, seccion 8 paso 3)', () => {
  it('CA-1, CA-2: buildTokenColors emite exactamente las 48 reglas de la especificacion en orden de cascada', () => {
    expect(buildTokenColors(BASE_SEMANTIC_PALETTE)).toStrictEqual(listExpectedRulesInCascadeOrder());
  });
});
