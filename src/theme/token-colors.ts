/**
 * Mapeador puro de reglas sintacticas TextMate desde la paleta semantica.
 */

import type { HexColor, SemanticPalette } from '../palette/semantic-palette.js';
import type { TokenColorRule, TokenColorSettings } from './theme-document.js';

const FONT_STYLE_ITALIC = 'italic';
const FONT_STYLE_BOLD = 'bold';
const FONT_STYLE_UNDERLINE = 'underline';
const FONT_STYLE_STRIKETHROUGH = 'strikethrough';
const FONT_STYLE_NONE = '';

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
    createTokenRule('Comments', ['comment', 'punctuation.definition.comment'], neutrals.commentForeground, FONT_STYLE_ITALIC),
    createTokenRule(
      'Keywords and Storage',
      ['keyword', 'keyword.control', 'storage', 'storage.type', 'storage.modifier'],
      accents.skyBlue,
      FONT_STYLE_ITALIC,
    ),
    createTokenRule(
      'Symbolic Operators',
      ['keyword.operator', 'keyword.operator.assignment', 'keyword.operator.arithmetic', 'keyword.operator.comparison', 'keyword.operator.logical'],
      neutrals.secondaryForeground,
      FONT_STYLE_NONE,
    ),
    createTokenRule(
      'Word Operators',
      ['keyword.operator.expression', 'keyword.operator.new', 'keyword.operator.wordlike', 'keyword.operator.logical.python'],
      accents.skyBlue,
      FONT_STYLE_ITALIC,
    ),
    createTokenRule(
      'Functions and Methods',
      ['entity.name.function', 'meta.function-call entity.name.function', 'support.function'],
      accents.amberGold,
    ),
    createTokenRule(
      'Types, Classes and Namespaces',
      ['entity.name.type', 'entity.name.class', 'entity.name.namespace', 'entity.other.inherited-class', 'support.type', 'support.class'],
      accents.iceCyan,
    ),
    createTokenRule('Strings', ['string', 'string.quoted', 'string.template'], accents.mintTurquoise),
    createTokenRule('String Escapes and Regular Expressions', ['constant.character.escape', 'string.regexp'], accents.terracottaOrange),
    createTokenRule(
      'Numbers and Constants',
      ['constant.numeric', 'constant.language', 'constant.other.enum', 'variable.other.constant'],
      accents.terracottaOrange,
    ),
    createTokenRule('Parameters', 'variable.parameter', neutrals.foreground, FONT_STYLE_ITALIC),
    createTokenRule('Variables', ['variable', 'variable.other.readwrite', 'variable.other.local'], neutrals.foreground),
    createTokenRule('Language Variables', ['variable.language', 'variable.language.this', 'variable.language.self'], accents.skyBlue, FONT_STYLE_ITALIC),
    createTokenRule(
      'Properties and Attributes',
      ['variable.other.property', 'variable.other.object.property', 'entity.other.attribute-name', 'meta.object-literal.key'],
      neutrals.secondaryForeground,
    ),
    createTokenRule('Punctuation and Braces', ['punctuation', 'punctuation.separator', 'punctuation.terminator', 'punctuation.accessor', 'meta.brace'], neutrals.mutedForeground),
    createTokenRule(
      'Template Interpolation Delimiters',
      ['punctuation.definition.template-expression.begin', 'punctuation.definition.template-expression.end', 'punctuation.section.embedded'],
      accents.skyBlue,
    ),
    createTokenRule('Invalid Syntax', ['invalid', 'invalid.illegal'], status.error, FONT_STYLE_UNDERLINE),
    createTokenRule('Deprecated Syntax', 'invalid.deprecated', neutrals.mutedForeground, FONT_STYLE_STRIKETHROUGH),
  ];
}

function buildScriptingAndTypedLanguageRules(palette: SemanticPalette): readonly TokenColorRule[] {
  const { accents, neutrals } = palette;
  return [
    createTokenRule(
      'Python Decorators',
      ['entity.name.function.decorator.python', 'punctuation.definition.decorator.python', 'meta.function.decorator.python support.type.python'],
      accents.amberGold,
    ),
    createTokenRule('Python Magic Symbols', ['support.function.magic.python', 'support.variable.magic.python'], accents.amberGold),
    createTokenRule(
      'Python Parameters',
      ['variable.parameter.function.language.python', 'variable.parameter.function-call.python'],
      neutrals.foreground,
      FONT_STYLE_ITALIC,
    ),
    createTokenRule('PowerShell Cmdlets and Functions', ['support.function.powershell', 'entity.name.function.powershell'], accents.amberGold),
    createTokenRule(
      'PowerShell Flags and Options',
      ['variable.parameter.option.powershell', 'constant.other.option.powershell'],
      accents.terracottaOrange,
      FONT_STYLE_ITALIC,
    ),
    createTokenRule('PowerShell Variables', 'variable.other.readwrite.powershell', neutrals.foreground),
    createTokenRule('PowerShell Variable Sigils', 'punctuation.definition.variable.powershell', neutrals.mutedForeground),
    createTokenRule('PowerShell Constants', 'variable.other.constant.powershell', accents.terracottaOrange),
    createTokenRule(
      'TypeScript Decorators',
      ['meta.decorator.ts entity.name.function.ts', 'meta.decorator.tsx entity.name.function.tsx'],
      accents.amberGold,
    ),
    createTokenRule(
      'TypeScript Primitives and Builtin Types',
      [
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
    createTokenRule('TSX Tags and Components', ['entity.name.tag.tsx', 'support.class.component.tsx'], accents.iceCyan),
  ];
}

function buildStructuredDataRules(palette: SemanticPalette): readonly TokenColorRule[] {
  const { accents } = palette;
  return [
    createTokenRule(
      'JSON and YAML Keys',
      ['support.type.property-name.json', 'support.type.property-name.yaml', 'entity.name.tag.yaml'],
      accents.skyBlue,
    ),
    createTokenRule(
      'JSON and YAML Strings',
      ['string.quoted.double.json', 'string.quoted.single.yaml', 'string.quoted.double.yaml', 'string.unquoted.plain.out.yaml'],
      accents.mintTurquoise,
    ),
    createTokenRule(
      'JSON and YAML Constants and Numbers',
      ['constant.language.json', 'constant.numeric.json', 'constant.language.boolean.yaml', 'constant.language.null.yaml', 'constant.numeric.yaml'],
      accents.terracottaOrange,
    ),
    createTokenRule('YAML Anchors and Aliases', ['entity.name.type.anchor.yaml', 'variable.other.alias.yaml'], accents.amberGold),
  ];
}

function buildMarkdownRules(palette: SemanticPalette): readonly TokenColorRule[] {
  const { accents, neutrals } = palette;
  return [
    createTokenRule(
      'Markdown Headings',
      ['markup.heading.markdown', 'entity.name.section.markdown', 'punctuation.definition.heading.markdown'],
      accents.skyBlue,
      FONT_STYLE_BOLD,
    ),
    createTokenRule('Markdown Bold', 'markup.bold.markdown', neutrals.foreground, FONT_STYLE_BOLD),
    createTokenRule('Markdown Italic', 'markup.italic.markdown', neutrals.foreground, FONT_STYLE_ITALIC),
    createTokenRule(
      'Markdown Code',
      ['markup.inline.raw.string.markdown', 'markup.fenced_code.block.markdown', 'fenced_code.block.language.markdown'],
      accents.mintTurquoise,
    ),
    createTokenRule(
      'Markdown Link Titles',
      ['string.other.link.title.markdown', 'string.other.link.description.markdown'],
      accents.amberGold,
    ),
    createTokenRule(
      'Markdown Link URLs',
      ['markup.underline.link.markdown', 'markup.underline.link.image.markdown'],
      accents.iceCyan,
      FONT_STYLE_UNDERLINE,
    ),
    createTokenRule('Markdown Quotes', 'markup.quote.markdown', neutrals.commentForeground, FONT_STYLE_ITALIC),
    createTokenRule('Markdown List Bullets', 'punctuation.definition.list.begin.markdown', accents.terracottaOrange),
  ];
}

function buildDiffAndGitRules(palette: SemanticPalette): readonly TokenColorRule[] {
  const { accents, status } = palette;
  return [
    createTokenRule('Diff Inserted', ['markup.inserted', 'markup.inserted.diff', 'punctuation.definition.inserted.diff'], status.success),
    createTokenRule('Diff Deleted', ['markup.deleted', 'markup.deleted.diff', 'punctuation.definition.deleted.diff'], status.deleted),
    createTokenRule('Diff Changed', ['markup.changed', 'markup.changed.diff', 'punctuation.definition.changed.diff'], status.modified),
    createTokenRule(
      'Diff Headers',
      ['meta.diff.header', 'meta.diff.header.from-file', 'meta.diff.header.to-file'],
      accents.skyBlue,
      FONT_STYLE_BOLD,
    ),
    createTokenRule('Diff Ranges', ['meta.diff.range', 'punctuation.definition.range.diff'], accents.amberGold),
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
