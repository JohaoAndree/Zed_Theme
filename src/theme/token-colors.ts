/**
 * Mapeador puro de reglas sintacticas TextMate desde la paleta semantica.
 */

import type { HexColor, SemanticPalette } from '../palette/semantic-palette.js';
import type { TokenColorRule, TokenColorSettings } from './theme-document.js';

const FONT_STYLE_ITALIC = 'italic';
const FONT_STYLE_BOLD = 'bold';
const FONT_STYLE_UNDERLINE = 'underline';
const FONT_STYLE_STRIKETHROUGH = 'strikethrough';

function createTokenRule(
  name: string,
  scope: string | readonly string[],
  foreground: HexColor,
  fontStyle?: string,
): TokenColorRule {
  const settings: TokenColorSettings =
    fontStyle !== undefined
      ? Object.freeze({ foreground, fontStyle })
      : Object.freeze({ foreground });

  return Object.freeze({
    name,
    scope: Array.isArray(scope) ? Object.freeze([...scope]) : scope,
    settings,
  });
}

function buildCoreSyntaxRules(palette: SemanticPalette): readonly TokenColorRule[] {
  const { accents, neutrals, status } = palette;
  return [
    createTokenRule(
      'Comments',
      ['comment', 'punctuation.definition.comment'],
      neutrals.commentForeground,
      FONT_STYLE_ITALIC,
    ),
    createTokenRule(
      'Keywords and Storage',
      ['keyword', 'keyword.control', 'storage', 'storage.type', 'storage.modifier'],
      accents.structureCyan,
    ),
    createTokenRule(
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
    createTokenRule(
      'Word and Logical Operators',
      [
        'keyword.operator.expression',
        'keyword.operator.new',
        'keyword.operator.wordlike',
        'keyword.operator.logical.python',
      ],
      accents.structureCyan,
    ),
    createTokenRule(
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
    createTokenRule(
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
    createTokenRule('Strings', ['string', 'string.quoted', 'string.template'], accents.warmGold),
    createTokenRule(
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
    createTokenRule(
      'String Escapes and Regular Expressions',
      ['constant.character.escape', 'string.regexp'],
      accents.warmGold,
    ),
    createTokenRule('Language Constants', ['constant.language'], accents.structureCyan),
    createTokenRule(
      'Numbers and Constants',
      ['constant.numeric', 'constant.other', 'constant.other.enum', 'variable.other.constant'],
      accents.warmGold,
    ),
    createTokenRule('Parameters', 'variable.parameter', neutrals.foreground),
    createTokenRule(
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
    createTokenRule(
      'Language Variables',
      [
        'variable.language',
        'variable.language.this',
        'variable.language.self',
        'variable.language.special.self.python',
      ],
      accents.structureCyan,
    ),
    createTokenRule(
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
    createTokenRule(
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
    createTokenRule(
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
    createTokenRule('Invalid Syntax', ['invalid', 'invalid.illegal'], status.error, FONT_STYLE_UNDERLINE),
    createTokenRule(
      'Deprecated Syntax',
      'invalid.deprecated',
      neutrals.mutedForeground,
      FONT_STYLE_STRIKETHROUGH,
    ),
  ];
}

function buildScriptingAndTypedLanguageRules(palette: SemanticPalette): readonly TokenColorRule[] {
  const { accents, neutrals } = palette;
  return [
    createTokenRule(
      'Python Decorators',
      [
        'entity.name.function.decorator.python',
        'meta.function.decorator.python',
        'meta.function.decorator.python support.type.python',
      ],
      accents.vividYellow,
    ),
    createTokenRule(
      'Python Magic Symbols',
      ['support.function.magic.python', 'support.variable.magic.python'],
      accents.vividYellow,
    ),
    createTokenRule(
      'Python Parameters',
      ['variable.parameter.function.language.python', 'variable.parameter.function-call.python'],
      neutrals.foreground,
    ),
    createTokenRule(
      'PowerShell Cmdlets and Functions',
      ['support.function.powershell', 'entity.name.function.powershell'],
      accents.vividYellow,
    ),
    createTokenRule(
      'PowerShell Flags and Options',
      ['variable.parameter.option.powershell', 'constant.other.option.powershell'],
      neutrals.foreground,
    ),
    createTokenRule(
      'PowerShell Variables and Sigils',
      ['variable.other.readwrite.powershell', 'punctuation.definition.variable.powershell'],
      neutrals.foreground,
    ),
    createTokenRule('PowerShell Constants', 'variable.other.constant.powershell', accents.warmGold),
    createTokenRule(
      'TypeScript and JavaScript Decorators',
      [
        'meta.decorator.ts entity.name.function.ts',
        'meta.decorator.tsx entity.name.function.tsx',
      ],
      accents.vividYellow,
    ),
    createTokenRule(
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
    createTokenRule(
      'TSX and JSX Tags and Components',
      [
        'entity.name.tag.tsx',
        'support.class.component.tsx',
        'entity.name.tag.jsx',
        'support.class.component.jsx',
      ],
      accents.iceCyan,
    ),
  ];
}

function buildStructuredDataRules(palette: SemanticPalette): readonly TokenColorRule[] {
  const { accents } = palette;
  return [
    createTokenRule(
      'JSON and YAML Keys',
      ['support.type.property-name.json', 'support.type.property-name.yaml', 'entity.name.tag.yaml'],
      accents.iceCyan,
    ),
    createTokenRule(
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
    createTokenRule(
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
    createTokenRule(
      'JSON and YAML Language Literals',
      ['constant.language.json', 'constant.language.boolean.yaml', 'constant.language.null.yaml'],
      accents.structureCyan,
    ),
    createTokenRule(
      'JSON and YAML Numbers',
      ['constant.numeric.json', 'constant.numeric.yaml'],
      accents.warmGold,
    ),
    createTokenRule(
      'YAML Anchors and Aliases',
      ['entity.name.type.anchor.yaml', 'variable.other.alias.yaml'],
      accents.vividYellow,
    ),
  ];
}

function buildMarkdownRules(palette: SemanticPalette): readonly TokenColorRule[] {
  const { accents, neutrals } = palette;
  return [
    createTokenRule(
      'Markdown Headings',
      ['markup.heading', 'markup.heading.markdown', 'entity.name.section.markdown'],
      accents.vividYellow,
      FONT_STYLE_BOLD,
    ),
    createTokenRule(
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
    createTokenRule('Markdown Bold', 'markup.bold.markdown', neutrals.foreground, FONT_STYLE_BOLD),
    createTokenRule(
      'Markdown Italic',
      'markup.italic.markdown',
      neutrals.foreground,
      FONT_STYLE_ITALIC,
    ),
    createTokenRule(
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
    createTokenRule(
      'Markdown Link Titles',
      ['string.other.link.title.markdown', 'string.other.link.description.markdown'],
      accents.warmGold,
    ),
    createTokenRule(
      'Markdown Link URLs',
      ['markup.underline.link.markdown', 'markup.underline.link.image.markdown'],
      accents.vividYellow,
      FONT_STYLE_UNDERLINE,
    ),
    createTokenRule('Markdown Quotes', 'markup.quote.markdown', neutrals.silverForeground),
  ];
}

function buildDiffAndGitRules(palette: SemanticPalette): readonly TokenColorRule[] {
  const { neutrals, status } = palette;
  return [
    createTokenRule(
      'Diff Inserted',
      ['markup.inserted', 'markup.inserted.diff', 'punctuation.definition.inserted.diff'],
      status.success,
    ),
    createTokenRule(
      'Diff Deleted',
      ['markup.deleted', 'markup.deleted.diff', 'punctuation.definition.deleted.diff'],
      status.deleted,
    ),
    createTokenRule(
      'Diff Changed',
      ['markup.changed', 'markup.changed.diff', 'punctuation.definition.changed.diff'],
      neutrals.silverForeground,
    ),
    createTokenRule(
      'Diff Headers',
      ['meta.diff.header', 'meta.diff.header.from-file', 'meta.diff.header.to-file'],
      neutrals.silverForeground,
      FONT_STYLE_BOLD,
    ),
    createTokenRule(
      'Diff Ranges',
      ['meta.diff.range', 'punctuation.definition.range.diff'],
      neutrals.silverForeground,
    ),
  ];
}

/**
 * Construye la lista ordenada de reglas TextMate a partir de la paleta semantica.
 * Conserva el orden explicito de declaracion para respetar la precedencia de cascada.
 */
export function buildTokenColors(palette: SemanticPalette): readonly TokenColorRule[] {
  return Object.freeze([
    ...buildCoreSyntaxRules(palette),
    ...buildScriptingAndTypedLanguageRules(palette),
    ...buildStructuredDataRules(palette),
    ...buildMarkdownRules(palette),
    ...buildDiffAndGitRules(palette),
  ]);
}
