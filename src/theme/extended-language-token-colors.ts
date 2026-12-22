/**
 * Reglas TextMate extendidas para familias de lenguajes fuera de los 7 prioritarios.
 */

import type { SemanticPalette } from '../palette/semantic-palette.js';
import { createTokenRule, type TokenColorRule } from './theme-document.js';

const FONT_STYLE_BOLD = 'bold';

function buildWebLanguageRules(palette: SemanticPalette): readonly TokenColorRule[] {
  const { accents, neutrals } = palette;
  return [
    createTokenRule('HTML Tags', ['entity.name.tag', 'entity.name.tag.html'], accents.iceCyan),
    createTokenRule(
      'HTML Doctype',
      ['meta.tag.sgml.doctype.html', 'entity.name.tag.doctype.html'],
      accents.structureCyan,
    ),
    createTokenRule(
      'HTML Character Entities',
      [
        'constant.character.entity',
        'constant.character.entity.html',
        'punctuation.definition.entity.html',
      ],
      accents.warmGold,
    ),
    createTokenRule(
      'CSS and SCSS Selectors',
      [
        'entity.other.attribute-name.class.css',
        'entity.other.attribute-name.id.css',
        'entity.other.attribute-name.class.scss',
        'entity.other.attribute-name.id.scss',
      ],
      accents.vividYellow,
    ),
    createTokenRule(
      'CSS and SCSS Pseudo Selectors',
      [
        'entity.other.attribute-name.pseudo-class.css',
        'entity.other.attribute-name.pseudo-element.css',
        'entity.other.attribute-name.pseudo-class.scss',
        'entity.other.attribute-name.pseudo-element.scss',
      ],
      accents.structureCyan,
    ),
    createTokenRule(
      'CSS and SCSS Properties',
      [
        'support.type.property-name.css',
        'support.type.property-name.scss',
        'support.type.vendored.property-name.css',
      ],
      accents.iceCyan,
    ),
    createTokenRule(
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
    createTokenRule(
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
    createTokenRule(
      'CSS and SCSS Variables',
      ['variable.css', 'variable.argument.css', 'variable.scss', 'variable.other.scss'],
      neutrals.foreground,
    ),
  ];
}

function buildSystemsAndJvmLanguageRules(palette: SemanticPalette): readonly TokenColorRule[] {
  const { accents, neutrals } = palette;
  return [
    createTokenRule(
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
    createTokenRule(
      'Rust Primitive Types',
      ['storage.type.primitive.rust', 'storage.type.numeric.rust'],
      accents.iceCyan,
    ),
    createTokenRule(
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
    createTokenRule(
      'Rust Lifetimes and Attribute Punctuation',
      [
        'entity.name.type.lifetime.rust',
        'punctuation.definition.lifetime.rust',
        'storage.modifier.lifetime.rust',
        'punctuation.definition.attribute.rust',
      ],
      accents.structureCyan,
    ),
    createTokenRule(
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
    createTokenRule(
      'C and C++ Preprocessor Directives',
      ['keyword.control.directive', 'punctuation.definition.directive'],
      accents.structureCyan,
    ),
    createTokenRule(
      'C and C++ Preprocessor Macros',
      [
        'entity.name.function.preprocessor',
        'entity.name.function.preprocessor.c',
        'entity.name.function.preprocessor.cpp',
      ],
      accents.vividYellow,
    ),
    createTokenRule('C# Primitive Types', ['keyword.type.cs'], accents.iceCyan),
    createTokenRule(
      'C# Preprocessor Directives',
      ['keyword.preprocessor', 'punctuation.separator.hash.cs'],
      accents.structureCyan,
    ),
    createTokenRule(
      'C# Variables and Properties',
      [
        'entity.name.variable.local.cs',
        'entity.name.variable.field.cs',
        'entity.name.variable.property.cs',
        'entity.name.variable.parameter.cs',
      ],
      neutrals.foreground,
    ),
    createTokenRule('C# Enum Members', ['entity.name.variable.enum-member.cs'], accents.warmGold),
    createTokenRule(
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
    createTokenRule(
      'Java and Kotlin Annotations',
      ['storage.type.annotation.java', 'storage.type.annotation.kotlin'],
      accents.vividYellow,
    ),
    createTokenRule(
      'Java Annotation Punctuation',
      ['punctuation.definition.annotation.java'],
      accents.structureCyan,
    ),
  ];
}

function buildScriptingDataAndLogRules(palette: SemanticPalette): readonly TokenColorRule[] {
  const { accents, neutrals, status } = palette;
  return [
    createTokenRule(
      'PHP Primitive Types and Namespaces',
      [
        'storage.type.primitive.php',
        'support.other.namespace.php',
        'entity.name.type.class.php',
        'entity.name.type.namespace.php',
      ],
      accents.iceCyan,
    ),
    createTokenRule(
      'PHP Embedded Tags',
      ['punctuation.section.embedded.begin.php', 'punctuation.section.embedded.end.php'],
      accents.structureCyan,
    ),
    createTokenRule(
      'PHP Variables and Sigils',
      ['variable.other.php', 'variable.other.php punctuation.definition.variable.php'],
      neutrals.foreground,
    ),
    createTokenRule(
      'Shell Commands and Builtins',
      ['support.function.builtin.shell', 'entity.name.command.shell', 'entity.name.function.shell'],
      accents.vividYellow,
    ),
    createTokenRule(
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
    createTokenRule(
      'SQL Data Types and Objects',
      ['storage.type.sql', 'constant.other.table-name.sql', 'constant.other.database-name.sql'],
      accents.iceCyan,
    ),
    createTokenRule(
      'SQL Functions',
      ['support.function.aggregate.sql', 'support.function.sql'],
      accents.vividYellow,
    ),
    createTokenRule(
      'INI Section Headers',
      ['entity.name.section.group-title.ini'],
      accents.vividYellow,
      FONT_STYLE_BOLD,
    ),
    createTokenRule('INI Keys', ['keyword.other.definition.ini'], accents.iceCyan),
    createTokenRule(
      'INI Structural Punctuation',
      ['punctuation.definition.entity.ini', 'punctuation.separator.key-value.ini'],
      accents.structureCyan,
    ),
    createTokenRule('Log Errors', ['log.error', 'token.error-token'], status.error),
    createTokenRule('Log Warnings', ['log.warning', 'token.warn-token'], status.warning),
    createTokenRule('Log Info', ['log.info', 'token.info-token'], status.info),
    createTokenRule(
      'Log Debug and Verbose',
      ['log.verbose', 'log.debug', 'token.debug-token'],
      neutrals.mutedForeground,
    ),
    createTokenRule('Log Timestamps', ['log.date'], neutrals.silverForeground),
    createTokenRule('Log Constants', ['log.constant'], accents.warmGold),
  ];
}

/**
 * Construye las 39 reglas TextMate extendidas en orden estricto de cascada.
 */
export function buildExtendedLanguageTokenColors(
  palette: SemanticPalette,
): readonly TokenColorRule[] {
  return Object.freeze([
    ...buildWebLanguageRules(palette),
    ...buildSystemsAndJvmLanguageRules(palette),
    ...buildScriptingDataAndLogRules(palette),
  ]);
}
