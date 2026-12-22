/**
 * Contrato exacto de buildTokenColors contra las 87 reglas TextMate de ADR-006 y ADR-007.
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

    describeExpectedRule('HTML Tags', ['entity.name.tag', 'entity.name.tag.html'], accents.iceCyan),
    describeExpectedRule(
      'HTML Doctype',
      ['meta.tag.sgml.doctype.html', 'entity.name.tag.doctype.html'],
      accents.structureCyan,
    ),
    describeExpectedRule(
      'HTML Character Entities',
      [
        'constant.character.entity',
        'constant.character.entity.html',
        'punctuation.definition.entity.html',
      ],
      accents.warmGold,
    ),
    describeExpectedRule(
      'CSS and SCSS Selectors',
      [
        'entity.other.attribute-name.class.css',
        'entity.other.attribute-name.id.css',
        'entity.other.attribute-name.class.scss',
        'entity.other.attribute-name.id.scss',
      ],
      accents.vividYellow,
    ),
    describeExpectedRule(
      'CSS and SCSS Pseudo Selectors',
      [
        'entity.other.attribute-name.pseudo-class.css',
        'entity.other.attribute-name.pseudo-element.css',
        'entity.other.attribute-name.pseudo-class.scss',
        'entity.other.attribute-name.pseudo-element.scss',
      ],
      accents.structureCyan,
    ),
    describeExpectedRule(
      'CSS and SCSS Properties',
      [
        'support.type.property-name.css',
        'support.type.property-name.scss',
        'support.type.vendored.property-name.css',
      ],
      accents.iceCyan,
    ),
    describeExpectedRule(
      'CSS and SCSS Values and Colors',
      [
        'support.constant.property-value.css',
        'support.constant.property-value.scss',
        'support.constant.font-name.css',
        'constant.other.color',
        'constant.other.color.rgb-value.hex.css',
        'support.constant.color.w3c-standard-color-name.css',
      ],
      accents.warmGold,
    ),
    describeExpectedRule(
      'CSS and SCSS At-Rules and Units',
      [
        'keyword.control.at-rule.css',
        'keyword.control.at-rule.scss',
        'punctuation.definition.keyword.css',
        'punctuation.definition.keyword.scss',
        'keyword.other.unit',
        'keyword.other.important.css',
      ],
      accents.structureCyan,
    ),
    describeExpectedRule(
      'CSS and SCSS Variables',
      ['variable.css', 'variable.argument.css', 'variable.scss', 'variable.other.scss'],
      neutrals.foreground,
    ),

    describeExpectedRule(
      'Go Primitive Types and Packages',
      [
        'storage.type.boolean.go',
        'storage.type.byte.go',
        'storage.type.error.go',
        'storage.type.numeric.go',
        'storage.type.rune.go',
        'storage.type.string.go',
        'storage.type.uintptr.go',
        'entity.name.package.go',
      ],
      accents.iceCyan,
    ),
    describeExpectedRule(
      'Rust Primitive Types',
      ['storage.type.primitive.rust', 'storage.type.numeric.rust'],
      accents.iceCyan,
    ),
    describeExpectedRule(
      'Rust Macros and Attributes',
      [
        'entity.name.function.macro.rust',
        'entity.name.function.macro.rules.rust',
        'support.macro.rust',
        'entity.name.function.attribute.rust',
        'meta.attribute.rust entity.name.function.rust',
      ],
      accents.vividYellow,
    ),
    describeExpectedRule(
      'Rust Lifetimes and Attribute Punctuation',
      [
        'entity.name.type.lifetime.rust',
        'punctuation.definition.lifetime.rust',
        'storage.modifier.lifetime.rust',
        'punctuation.definition.attribute.rust',
      ],
      accents.structureCyan,
    ),
    describeExpectedRule(
      'C and C++ Primitive Types and Namespaces',
      [
        'storage.type.built-in.primitive.c',
        'storage.type.built-in.primitive.cpp',
        'storage.type.built-in.c',
        'storage.type.built-in.cpp',
        'entity.name.scope-resolution',
        'entity.name.scope-resolution.cpp',
      ],
      accents.iceCyan,
    ),
    describeExpectedRule(
      'C and C++ Preprocessor Directives',
      ['keyword.control.directive', 'punctuation.definition.directive'],
      accents.structureCyan,
    ),
    describeExpectedRule(
      'C and C++ Preprocessor Macros',
      [
        'entity.name.function.preprocessor',
        'entity.name.function.preprocessor.c',
        'entity.name.function.preprocessor.cpp',
      ],
      accents.vividYellow,
    ),
    describeExpectedRule('C# Primitive Types', ['keyword.type.cs'], accents.iceCyan),
    describeExpectedRule(
      'C# Preprocessor Directives',
      ['keyword.preprocessor', 'punctuation.separator.hash.cs'],
      accents.structureCyan,
    ),
    describeExpectedRule(
      'C# Variables and Properties',
      [
        'entity.name.variable.local.cs',
        'entity.name.variable.field.cs',
        'entity.name.variable.property.cs',
        'entity.name.variable.parameter.cs',
      ],
      neutrals.foreground,
    ),
    describeExpectedRule('C# Enum Members', ['entity.name.variable.enum-member.cs'], accents.warmGold),
    describeExpectedRule(
      'Java and Kotlin Types',
      [
        'storage.type.primitive.java',
        'storage.type.object.array.java',
        'storage.type.generic.java',
        'storage.type.java',
        'entity.name.type.class.java',
        'entity.name.type.class.kotlin',
        'support.class.kotlin',
      ],
      accents.iceCyan,
    ),
    describeExpectedRule(
      'Java and Kotlin Annotations',
      ['storage.type.annotation.java', 'storage.type.annotation.kotlin'],
      accents.vividYellow,
    ),
    describeExpectedRule(
      'Java Annotation Punctuation',
      ['punctuation.definition.annotation.java'],
      accents.structureCyan,
    ),

    describeExpectedRule(
      'PHP Primitive Types and Namespaces',
      [
        'storage.type.primitive.php',
        'support.other.namespace.php',
        'entity.name.type.class.php',
        'entity.name.type.namespace.php',
      ],
      accents.iceCyan,
    ),
    describeExpectedRule(
      'PHP Embedded Tags',
      ['punctuation.section.embedded.begin.php', 'punctuation.section.embedded.end.php'],
      accents.structureCyan,
    ),
    describeExpectedRule(
      'PHP Variables and Sigils',
      ['variable.other.php', 'variable.other.php punctuation.definition.variable.php'],
      neutrals.foreground,
    ),
    describeExpectedRule(
      'Shell Commands and Builtins',
      ['support.function.builtin.shell', 'entity.name.command.shell', 'entity.name.function.shell'],
      accents.vividYellow,
    ),
    describeExpectedRule(
      'Shell Variables, Flags and Sigils',
      [
        'variable.other.normal.shell',
        'variable.other.positional.shell',
        'variable.other.special.shell',
        'variable.other.bracket.shell',
        'punctuation.definition.variable.shell',
        'constant.other.option',
        'constant.other.option.shell',
      ],
      neutrals.foreground,
    ),
    describeExpectedRule(
      'SQL Data Types and Objects',
      ['storage.type.sql', 'constant.other.table-name.sql', 'constant.other.database-name.sql'],
      accents.iceCyan,
    ),
    describeExpectedRule(
      'SQL Functions',
      ['support.function.aggregate.sql', 'support.function.sql'],
      accents.vividYellow,
    ),
    describeExpectedRule(
      'INI Section Headers',
      ['entity.name.section.group-title.ini'],
      accents.vividYellow,
      BOLD,
    ),
    describeExpectedRule('INI Keys', ['keyword.other.definition.ini'], accents.iceCyan),
    describeExpectedRule(
      'INI Structural Punctuation',
      ['punctuation.definition.entity.ini', 'punctuation.separator.key-value.ini'],
      accents.structureCyan,
    ),
    describeExpectedRule('Log Errors', ['log.error', 'token.error-token'], status.error),
    describeExpectedRule('Log Warnings', ['log.warning', 'token.warn-token'], status.warning),
    describeExpectedRule('Log Info', ['log.info', 'token.info-token'], status.info),
    describeExpectedRule(
      'Log Debug and Verbose',
      ['log.verbose', 'log.debug', 'token.debug-token'],
      neutrals.mutedForeground,
    ),
    describeExpectedRule('Log Timestamps', ['log.date'], neutrals.silverForeground),
    describeExpectedRule('Log Constants', ['log.constant'], accents.warmGold),
  ];
}

describe('Contrato exacto de reglas TextMate (ADR-006 y ADR-007)', () => {
  it('adr-007:CA-1: buildTokenColors conserva las 48 reglas base y agrega las 39 extendidas en orden de cascada', () => {
    const rules = buildTokenColors(BASE_SEMANTIC_PALETTE);
    expect(rules).toHaveLength(87);
    expect(rules).toStrictEqual(listExpectedRulesInCascadeOrder());
  });
});
