/**
 * Suite de pruebas de sintaxis TextMate, resaltado semantico, contraste WCAG 2.1 y gobernanza cromatica.
 */

import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { THEME_OUTPUT_RELATIVE_PATH } from '../src/cli/build-theme.js';
import {
  BASE_SEMANTIC_PALETTE,
  HEX_COLOR_PATTERN,
  type HexColor,
} from '../src/palette/semantic-palette.js';
import { serializeThemeDocument } from '../src/theme/json-serializer.js';
import { buildSemanticTokenColors } from '../src/theme/semantic-token-colors.js';
import { buildThemeDocument } from '../src/theme/theme-builder.js';
import type { SemanticTokenRule, TokenColorRule } from '../src/theme/theme-document.js';
import { buildTokenColors } from '../src/theme/token-colors.js';
import { convertHexToHsl, isPurpleHue, isRedCoralHue } from './color-hue.js';
import { WCAG_AA_NORMAL_CONTRAST, evaluateContrast } from './wcag-contrast.js';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..');
const ALLOWED_RED_RULE_NAMES = new Set<string>(['Invalid Syntax', 'Diff Deleted', 'Log Errors']);
const EXPECTED_SEMANTIC_KEYS_COUNT = 37;
const EXPECTED_TOKEN_RULES_COUNT = 87;
const MAX_HUE_DEGREES = 360;

function requireTokenRule(rules: readonly TokenColorRule[], ruleName: string): TokenColorRule {
  const found = rules.find((rule) => rule.name === ruleName);
  if (found === undefined) {
    throw new Error(`Regla TextMate esperada no encontrada: ${ruleName}`);
  }
  return found;
}

function expectScopeIncludes(rule: TokenColorRule, expectedScope: string): void {
  const scopes = Array.isArray(rule.scope) ? rule.scope : [rule.scope];
  expect(scopes, `Scope "${expectedScope}" ausente en "${rule.name}"`).toContain(expectedScope);
}

function extractSemanticForeground(
  entry: HexColor | SemanticTokenRule | undefined,
): HexColor | undefined {
  if (entry === undefined) {
    return undefined;
  }
  return typeof entry === 'string' ? entry : entry.foreground;
}

function collectTestFiles(directoryPath: string): string[] {
  const entries = readdirSync(directoryPath, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directoryPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTestFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.ts')) {
      files.push(fullPath);
    }
  }

  return files;
}

describe('Sintaxis TextMate y resaltado semantico (ADR-006)', () => {
  const tokenRules = buildTokenColors(BASE_SEMANTIC_PALETTE);
  const semanticTokens = buildSemanticTokenColors(BASE_SEMANTIC_PALETTE);
  const { surfaces, neutrals, accents, status } = BASE_SEMANTIC_PALETTE;

  it('CA-1: asigna los 4 acentos calibrados con italic exclusivamente en Comments y Markdown Italic', () => {
    expect(tokenRules).toHaveLength(EXPECTED_TOKEN_RULES_COUNT);

    const italicRules = tokenRules
      .filter((rule) => rule.settings.fontStyle === 'italic')
      .map((rule) => rule.name);
    expect(italicRules).toEqual(['Comments', 'Markdown Italic']);

    const styledCodeRuleNames = new Set([
      'Comments',
      'Markdown Italic',
      'Markdown Headings',
      'Markdown Bold',
      'Diff Headers',
      'INI Section Headers',
      'Invalid Syntax',
      'Markdown Link URLs',
      'Deprecated Syntax',
    ]);
    for (const rule of tokenRules) {
      if (!styledCodeRuleNames.has(rule.name)) {
        expect(rule.settings.fontStyle, `fontStyle inesperado en "${rule.name}"`).toBeUndefined();
      }
    }

    const commentsRule = requireTokenRule(tokenRules, 'Comments');
    expect(commentsRule.settings.foreground).toBe(neutrals.commentForeground);
    expect(commentsRule.settings.fontStyle).toBe('italic');

    const keywordsRule = requireTokenRule(tokenRules, 'Keywords and Storage');
    expect(keywordsRule.settings.foreground).toBe(accents.structureCyan);
    expect(keywordsRule.settings.fontStyle).toBeUndefined();

    const symbolicOperatorsRule = requireTokenRule(tokenRules, 'Symbolic Operators');
    expect(symbolicOperatorsRule.settings.foreground).toBe(neutrals.secondaryForeground);
    expect(symbolicOperatorsRule.settings.fontStyle).toBeUndefined();

    const wordOperatorsRule = requireTokenRule(tokenRules, 'Word and Logical Operators');
    expect(wordOperatorsRule.settings.foreground).toBe(accents.structureCyan);
    expect(wordOperatorsRule.settings.fontStyle).toBeUndefined();

    const functionsRule = requireTokenRule(tokenRules, 'Functions and Methods');
    expect(functionsRule.settings.foreground).toBe(accents.vividYellow);

    const typesRule = requireTokenRule(tokenRules, 'Types, Classes and Namespaces');
    expect(typesRule.settings.foreground).toBe(accents.iceCyan);

    const stringsRule = requireTokenRule(tokenRules, 'Strings');
    expect(stringsRule.settings.foreground).toBe(accents.warmGold);

    const languageConstantsRule = requireTokenRule(tokenRules, 'Language Constants');
    expect(languageConstantsRule.settings.foreground).toBe(accents.structureCyan);

    const numbersRule = requireTokenRule(tokenRules, 'Numbers and Constants');
    expect(numbersRule.settings.foreground).toBe(accents.warmGold);

    const parametersRule = requireTokenRule(tokenRules, 'Parameters');
    expect(parametersRule.settings.foreground).toBe(neutrals.foreground);
    expect(parametersRule.settings.fontStyle).toBeUndefined();

    const languageVarsRule = requireTokenRule(tokenRules, 'Language Variables');
    expect(languageVarsRule.settings.foreground).toBe(accents.structureCyan);
    expect(languageVarsRule.settings.fontStyle).toBeUndefined();

    const propertiesRule = requireTokenRule(tokenRules, 'Properties and Attributes');
    expect(propertiesRule.settings.foreground).toBe(neutrals.foreground);

    const punctuationRule = requireTokenRule(tokenRules, 'Punctuation and Braces');
    expect(punctuationRule.settings.foreground).toBe(neutrals.mutedForeground);
  });

  it('CA-2: cubre los 7 lenguajes prioritarios, JSON/YAML en 3 roles y excluye meta.function-call suelto', () => {
    for (const rule of tokenRules) {
      const scopes = Array.isArray(rule.scope) ? rule.scope : [rule.scope];
      expect(scopes, `meta.function-call suelto en "${rule.name}"`).not.toContain(
        'meta.function-call',
      );
    }

    const pyDecorators = requireTokenRule(tokenRules, 'Python Decorators');
    expectScopeIncludes(pyDecorators, 'entity.name.function.decorator.python');
    expect(pyDecorators.settings.foreground).toBe(accents.vividYellow);

    const pyParams = requireTokenRule(tokenRules, 'Python Parameters');
    expectScopeIncludes(pyParams, 'variable.parameter.function.language.python');
    expect(pyParams.settings.foreground).toBe(neutrals.foreground);
    expect(pyParams.settings.fontStyle).toBeUndefined();

    const psCmdlets = requireTokenRule(tokenRules, 'PowerShell Cmdlets and Functions');
    expectScopeIncludes(psCmdlets, 'support.function.powershell');
    expect(psCmdlets.settings.foreground).toBe(accents.vividYellow);

    const psFlags = requireTokenRule(tokenRules, 'PowerShell Flags and Options');
    expectScopeIncludes(psFlags, 'variable.parameter.option.powershell');
    expect(psFlags.settings.foreground).toBe(neutrals.foreground);

    const psVariables = requireTokenRule(tokenRules, 'PowerShell Variables and Sigils');
    expectScopeIncludes(psVariables, 'variable.other.readwrite.powershell');
    expectScopeIncludes(psVariables, 'punctuation.definition.variable.powershell');
    expect(psVariables.settings.foreground).toBe(neutrals.foreground);

    const tsTypes = requireTokenRule(tokenRules, 'TypeScript Primitives and Builtin Types');
    expectScopeIncludes(tsTypes, 'support.type.primitive.ts');
    expectScopeIncludes(tsTypes, 'entity.name.type.interface.ts');
    expect(tsTypes.settings.foreground).toBe(accents.iceCyan);

    const jsonYamlKeys = requireTokenRule(tokenRules, 'JSON and YAML Keys');
    expectScopeIncludes(jsonYamlKeys, 'support.type.property-name.json');
    expectScopeIncludes(jsonYamlKeys, 'support.type.property-name.yaml');
    expect(jsonYamlKeys.settings.foreground).toBe(accents.iceCyan);

    const jsonYamlPunct = requireTokenRule(tokenRules, 'JSON and YAML Structural Punctuation');
    expect(jsonYamlPunct.settings.foreground).toBe(accents.structureCyan);

    const jsonYamlStrings = requireTokenRule(tokenRules, 'JSON and YAML Strings');
    expect(jsonYamlStrings.settings.foreground).toBe(accents.warmGold);

    const jsonYamlLiterals = requireTokenRule(tokenRules, 'JSON and YAML Language Literals');
    expectScopeIncludes(jsonYamlLiterals, 'constant.language.json');
    expect(jsonYamlLiterals.settings.foreground).toBe(accents.structureCyan);

    const jsonYamlNumbers = requireTokenRule(tokenRules, 'JSON and YAML Numbers');
    expectScopeIncludes(jsonYamlNumbers, 'constant.numeric.json');
    expect(jsonYamlNumbers.settings.foreground).toBe(accents.warmGold);

    const mdHeadings = requireTokenRule(tokenRules, 'Markdown Headings');
    expectScopeIncludes(mdHeadings, 'markup.heading.markdown');
    expect(mdHeadings.settings.foreground).toBe(accents.vividYellow);
    expect(mdHeadings.settings.fontStyle).toBe('bold');

    const mdCode = requireTokenRule(tokenRules, 'Markdown Code');
    expectScopeIncludes(mdCode, 'markup.fenced_code.block.markdown');
    expect(mdCode.settings.foreground).toBe(accents.warmGold);

    const diffInserted = requireTokenRule(tokenRules, 'Diff Inserted');
    expectScopeIncludes(diffInserted, 'markup.inserted.diff');
    expect(diffInserted.settings.foreground).toBe(status.success);

    const diffDeleted = requireTokenRule(tokenRules, 'Diff Deleted');
    expectScopeIncludes(diffDeleted, 'markup.deleted.diff');
    expect(diffDeleted.settings.foreground).toBe(status.deleted);

    const diffChanged = requireTokenRule(tokenRules, 'Diff Changed');
    expect(diffChanged.settings.foreground).toBe(neutrals.silverForeground);

    const stringsIndex = tokenRules.findIndex((rule) => rule.name === 'Strings');
    const docStringsIndex = tokenRules.findIndex((rule) => rule.name === 'Documentation Strings');
    expect(docStringsIndex).toBeGreaterThan(stringsIndex);

    const keywordsIndex = tokenRules.findIndex((rule) => rule.name === 'Keywords and Storage');
    const symbolicOperatorsIndex = tokenRules.findIndex(
      (rule) => rule.name === 'Symbolic Operators',
    );
    const wordOperatorsIndex = tokenRules.findIndex(
      (rule) => rule.name === 'Word and Logical Operators',
    );
    expect(keywordsIndex).toBeGreaterThanOrEqual(0);
    expect(symbolicOperatorsIndex).toBeGreaterThan(keywordsIndex);
    expect(wordOperatorsIndex).toBeGreaterThan(symbolicOperatorsIndex);
  });

  it('CA-3: buildSemanticTokenColors emite 37 claves con const/readonly neutros, selfParameter y solo comment italic', () => {
    expect(Object.keys(semanticTokens)).toHaveLength(EXPECTED_SEMANTIC_KEYS_COUNT);

    const italicSemanticKeys = Object.entries(semanticTokens)
      .filter(([, entry]) => typeof entry === 'object' && entry.italic === true)
      .map(([key]) => key);
    expect(italicSemanticKeys).toEqual(['comment']);

    expect(semanticTokens.function).toBe(accents.vividYellow);
    expect(semanticTokens['function.defaultLibrary']).toBe(accents.vividYellow);
    expect(semanticTokens.method).toBe(accents.vividYellow);
    expect(semanticTokens['method.defaultLibrary']).toBe(accents.vividYellow);
    expect(semanticTokens.macro).toBe(accents.vividYellow);
    expect(semanticTokens.decorator).toBe(accents.vividYellow);

    expect(semanticTokens.type).toBe(accents.iceCyan);
    expect(semanticTokens['type.defaultLibrary']).toBe(accents.iceCyan);
    expect(semanticTokens.class).toBe(accents.iceCyan);
    expect(semanticTokens['class.defaultLibrary']).toBe(accents.iceCyan);
    expect(semanticTokens.interface).toBe(accents.iceCyan);
    expect(semanticTokens.enum).toBe(accents.iceCyan);
    expect(semanticTokens.struct).toBe(accents.iceCyan);
    expect(semanticTokens.typeParameter).toBe(accents.iceCyan);
    expect(semanticTokens.namespace).toBe(accents.iceCyan);

    expect(semanticTokens.string).toBe(accents.warmGold);
    expect(semanticTokens.number).toBe(accents.warmGold);
    expect(semanticTokens.enumMember).toBe(accents.warmGold);
    expect(semanticTokens.regexp).toBe(accents.warmGold);
    expect(semanticTokens['variable.readonly.defaultLibrary']).toBe(accents.warmGold);

    expect(semanticTokens.keyword).toBe(accents.structureCyan);
    expect(semanticTokens.selfParameter).toBe(accents.structureCyan);
    expect(semanticTokens.comment).toEqual({ foreground: neutrals.commentForeground, italic: true });

    expect(semanticTokens.variable).toBe(neutrals.foreground);
    expect(semanticTokens['variable.readonly']).toBe(neutrals.foreground);
    expect(semanticTokens['variable.defaultLibrary']).toBe(neutrals.foreground);
    expect(semanticTokens.parameter).toBe(neutrals.foreground);
    expect(semanticTokens['parameter.declaration']).toBe(neutrals.foreground);
    expect(semanticTokens.property).toBe(neutrals.foreground);
    expect(semanticTokens['property.declaration']).toBe(neutrals.foreground);
    expect(semanticTokens['property.readonly']).toBe(neutrals.foreground);
    expect(semanticTokens.operator).toBe(neutrals.secondaryForeground);
    expect(semanticTokens['*.deprecated']).toEqual({ strikethrough: true });
  });

  it('CA-4: 100% de colores foreground en tokenColors y semanticTokenColors cumplen WCAG AA y excluyen subtleForeground', () => {
    for (const rule of tokenRules) {
      const foreground = rule.settings.foreground;
      expect(foreground, `Regla "${rule.name}" sin foreground`).toBeDefined();
      if (foreground === undefined) {
        continue;
      }
      expect(foreground, `Uso prohibido de subtleForeground en "${rule.name}"`).not.toBe(
        neutrals.subtleForeground,
      );
      const report = evaluateContrast(foreground, surfaces.level1Focus, WCAG_AA_NORMAL_CONTRAST);
      expect(
        report.isAccessible,
        `TextMate "${rule.name}" (${foreground}) contraste ${report.ratio.toFixed(2)}:1 < 4.5:1`,
      ).toBe(true);
    }

    for (const [tokenKey, entry] of Object.entries(semanticTokens)) {
      const foreground = extractSemanticForeground(entry);
      if (foreground === undefined) {
        continue;
      }
      expect(foreground, `Uso prohibido de subtleForeground en "${tokenKey}"`).not.toBe(
        neutrals.subtleForeground,
      );
      const report = evaluateContrast(foreground, surfaces.level1Focus, WCAG_AA_NORMAL_CONTRAST);
      expect(
        report.isAccessible,
        `Semantic "${tokenKey}" (${foreground}) contraste ${report.ratio.toFixed(2)}:1 < 4.5:1`,
      ).toBe(true);
    }
  });

  it('CA-5: cumple formato HEX_COLOR_PATTERN, cero morado y rojo/coral restringido a Invalid Syntax y Diff Deleted', () => {
    for (const rule of tokenRules) {
      const foreground = rule.settings.foreground;
      if (foreground === undefined) {
        continue;
      }
      expect(HEX_COLOR_PATTERN.test(foreground), `Hex invalido en "${rule.name}"`).toBe(true);
      const hslColor = convertHexToHsl(foreground);
      expect(isPurpleHue(hslColor), `Morado prohibido en "${rule.name}"`).toBe(false);
      if (isRedCoralHue(hslColor)) {
        expect(
          ALLOWED_RED_RULE_NAMES.has(rule.name),
          `Rojo/coral no autorizado en "${rule.name}"`,
        ).toBe(true);
      }
    }

    for (const [tokenKey, entry] of Object.entries(semanticTokens)) {
      const foreground = extractSemanticForeground(entry);
      if (foreground === undefined) {
        continue;
      }
      expect(HEX_COLOR_PATTERN.test(foreground), `Hex invalido en "${tokenKey}"`).toBe(true);
      const hslColor = convertHexToHsl(foreground);
      expect(isPurpleHue(hslColor), `Morado prohibido en "${tokenKey}"`).toBe(false);
      expect(isRedCoralHue(hslColor), `Rojo/coral prohibido en token semantico "${tokenKey}"`).toBe(
        false,
      );
    }
  });

  it('CA-6: buildThemeDocument integra tokenColors (cascada) y semanticTokenColors (code point) sin deriva', () => {
    const firstDocument = buildThemeDocument(BASE_SEMANTIC_PALETTE);
    const secondDocument = buildThemeDocument(BASE_SEMANTIC_PALETTE);

    expect(firstDocument.tokenColors).toEqual(tokenRules);

    const semanticKeys = Object.keys(firstDocument.semanticTokenColors);
    const sortedKeys = [...semanticKeys].sort((left, right) =>
      left < right ? -1 : left > right ? 1 : 0,
    );
    expect(semanticKeys).toEqual(sortedKeys);

    const firstSerialized = serializeThemeDocument(firstDocument);
    const secondSerialized = serializeThemeDocument(secondDocument);
    expect(firstSerialized).toBe(secondSerialized);

    const themeFilePath = path.join(REPO_ROOT, THEME_OUTPUT_RELATIVE_PATH);
    const diskContent = readFileSync(themeFilePath, 'utf8');
    expect(diskContent).toBe(firstSerialized);
  });

  it('CA-7: tests/color-hue.ts valida Fail Fast y elimina duplicacion HSL en tests/', () => {
    expect(() => convertHexToHsl('invalid-hex' as HexColor)).toThrow(Error);

    const achromatic = convertHexToHsl(surfaces.level1Focus);
    expect(achromatic.saturation).toBe(0);
    expect(isPurpleHue(achromatic)).toBe(false);
    expect(isRedCoralHue(achromatic)).toBe(false);

    const redColor = convertHexToHsl(status.error);
    expect(redColor.saturation).toBeGreaterThan(0);
    expect(isRedCoralHue(redColor)).toBe(true);
    expect(isPurpleHue(redColor)).toBe(false);

    const cyanColor = convertHexToHsl(accents.structureCyan);
    expect(cyanColor.hue).toBeGreaterThanOrEqual(0);
    expect(cyanColor.hue).toBeLessThan(MAX_HUE_DEGREES);
    expect(isPurpleHue(cyanColor)).toBe(false);
    expect(isRedCoralHue(cyanColor)).toBe(false);

    const testFiles = collectTestFiles(TEST_DIR).filter(
      (filePath) => path.basename(filePath) !== 'color-hue.ts',
    );
    const duplicateHslDeclaration = /function\s+(computeHueAndSaturation|convertHexToHsl)\b/;
    for (const filePath of testFiles) {
      const content = readFileSync(filePath, 'utf8');
      expect(
        duplicateHslDeclaration.test(content),
        `Funcion HSL duplicada encontrada en ${filePath}`,
      ).toBe(false);
    }
  });

  it('adr-007:CA-2: cubre los 12 grupos multilenguaje con precedencia correcta y sin meta.* sueltos', () => {
    for (const rule of tokenRules) {
      const scopes = Array.isArray(rule.scope) ? rule.scope : [rule.scope];
      expect(scopes, `meta.function-call suelto en "${rule.name}"`).not.toContain(
        'meta.function-call',
      );
      expect(scopes, `meta.attribute.rust suelto en "${rule.name}"`).not.toContain(
        'meta.attribute.rust',
      );
    }

    expect(requireTokenRule(tokenRules, 'HTML Tags').settings.foreground).toBe(accents.iceCyan);
    const htmlDoctype = requireTokenRule(tokenRules, 'HTML Doctype');
    expectScopeIncludes(htmlDoctype, 'meta.tag.metadata.doctype.html entity.name.tag.html');
    expect(htmlDoctype.settings.foreground).toBe(accents.structureCyan);
    expect(requireTokenRule(tokenRules, 'HTML Character Entities').settings.foreground).toBe(
      accents.warmGold,
    );
    expect(requireTokenRule(tokenRules, 'CSS and SCSS Selectors').settings.foreground).toBe(
      accents.vividYellow,
    );
    expect(requireTokenRule(tokenRules, 'CSS and SCSS Properties').settings.foreground).toBe(
      accents.iceCyan,
    );
    expect(requireTokenRule(tokenRules, 'Go Primitive Types and Packages').settings.foreground).toBe(
      accents.iceCyan,
    );
    expect(requireTokenRule(tokenRules, 'Rust Primitive Types').settings.foreground).toBe(
      accents.iceCyan,
    );
    expect(requireTokenRule(tokenRules, 'Rust Macros and Attributes').settings.foreground).toBe(
      accents.vividYellow,
    );
    expect(
      requireTokenRule(tokenRules, 'Rust Lifetimes and Attribute Punctuation').settings.foreground,
    ).toBe(accents.structureCyan);
    expect(
      requireTokenRule(tokenRules, 'C and C++ Primitive Types and Namespaces').settings.foreground,
    ).toBe(accents.iceCyan);
    const csharpPrimitives = requireTokenRule(tokenRules, 'C# Primitive Types');
    const csharpScopes = Array.isArray(csharpPrimitives.scope)
      ? csharpPrimitives.scope
      : [csharpPrimitives.scope];
    expect(csharpScopes).toContain('source.cs keyword.type');
    expect(csharpScopes).not.toContain('keyword.type');
    expect(csharpPrimitives.settings.foreground).toBe(accents.iceCyan);
    expect(requireTokenRule(tokenRules, 'C# Enum Members').settings.foreground).toBe(
      accents.warmGold,
    );
    expect(requireTokenRule(tokenRules, 'Java and Kotlin Types').settings.foreground).toBe(
      accents.iceCyan,
    );
    expect(requireTokenRule(tokenRules, 'Java and Kotlin Annotations').settings.foreground).toBe(
      accents.vividYellow,
    );
    const phpPrimitives = requireTokenRule(tokenRules, 'PHP Primitive Types and Namespaces');
    expectScopeIncludes(phpPrimitives, 'keyword.other.type.php');
    expect(phpPrimitives.settings.foreground).toBe(accents.iceCyan);
    expect(requireTokenRule(tokenRules, 'Shell Commands and Builtins').settings.foreground).toBe(
      accents.vividYellow,
    );
    expect(
      requireTokenRule(tokenRules, 'Shell Variables, Flags and Sigils').settings.foreground,
    ).toBe(neutrals.foreground);
    expect(requireTokenRule(tokenRules, 'SQL Data Types and Objects').settings.foreground).toBe(
      accents.iceCyan,
    );
    expect(requireTokenRule(tokenRules, 'SQL Functions').settings.foreground).toBe(
      accents.vividYellow,
    );
    expect(requireTokenRule(tokenRules, 'INI Section Headers').settings.foreground).toBe(
      accents.vividYellow,
    );
    expect(requireTokenRule(tokenRules, 'INI Section Headers').settings.fontStyle).toBe('bold');
    expect(requireTokenRule(tokenRules, 'INI Keys').settings.foreground).toBe(accents.iceCyan);
    expect(requireTokenRule(tokenRules, 'Log Errors').settings.foreground).toBe(status.error);
    expect(requireTokenRule(tokenRules, 'Log Warnings').settings.foreground).toBe(status.warning);
    expect(requireTokenRule(tokenRules, 'Log Info').settings.foreground).toBe(status.info);
    expect(requireTokenRule(tokenRules, 'Log Timestamps').settings.foreground).toBe(
      neutrals.silverForeground,
    );
    expect(requireTokenRule(tokenRules, 'Log Constants').settings.foreground).toBe(
      accents.warmGold,
    );

    const phpVariables = requireTokenRule(tokenRules, 'PHP Variables and Sigils');
    const phpScopes = Array.isArray(phpVariables.scope) ? phpVariables.scope : [phpVariables.scope];
    expect(phpScopes).not.toContain('variable.language.this');
    expect(requireTokenRule(tokenRules, 'Language Variables').settings.foreground).toBe(
      accents.structureCyan,
    );

    const findIndex = (name: string): number => tokenRules.findIndex((rule) => rule.name === name);
    expect(findIndex('Java and Kotlin Annotations')).toBeGreaterThan(
      findIndex('Java and Kotlin Types'),
    );
    expect(findIndex('INI Keys')).toBeGreaterThan(findIndex('Keywords and Storage'));
    expect(findIndex('CSS and SCSS Selectors')).toBeGreaterThan(
      findIndex('Properties and Attributes'),
    );
  });

  it('adr-007:CA-3: neutraliza token.debug-token sin morado y mantiene rojo limitado a 3 reglas diagnosticas', () => {
    const debugRule = requireTokenRule(tokenRules, 'Log Debug and Verbose');
    expectScopeIncludes(debugRule, 'token.debug-token');
    expect(debugRule.settings.foreground).toBe(neutrals.mutedForeground);
    expect(isPurpleHue(convertHexToHsl(neutrals.mutedForeground))).toBe(false);

    const redRules = tokenRules
      .filter((rule) => {
        const foreground = rule.settings.foreground;
        return foreground !== undefined && isRedCoralHue(convertHexToHsl(foreground));
      })
      .map((rule) => rule.name);
    expect(redRules).toEqual(['Invalid Syntax', 'Diff Deleted', 'Log Errors']);

    const italicRules = tokenRules
      .filter((rule) => rule.settings.fontStyle === 'italic')
      .map((rule) => rule.name);
    expect(italicRules).toEqual(['Comments', 'Markdown Italic']);

    for (const rule of tokenRules) {
      const foreground = rule.settings.foreground;
      if (foreground === undefined) {
        continue;
      }
      expect(foreground).not.toBe(neutrals.subtleForeground);
      const report = evaluateContrast(foreground, surfaces.level1Focus, WCAG_AA_NORMAL_CONTRAST);
      expect(report.isAccessible).toBe(true);
    }
  });

  it('adr-007:CA-4: extiende semanticTokenColors a 37 claves con builtinType, lifetime, label y event', () => {
    expect(Object.keys(semanticTokens)).toHaveLength(EXPECTED_SEMANTIC_KEYS_COUNT);
    expect(semanticTokens.builtinType).toBe(accents.iceCyan);
    expect(semanticTokens.lifetime).toBe(accents.structureCyan);
    expect(semanticTokens.label).toBe(accents.structureCyan);
    expect(semanticTokens.event).toBe(neutrals.foreground);

    expect(semanticTokens.builtinType).toBe(
      requireTokenRule(tokenRules, 'Rust Primitive Types').settings.foreground,
    );
    expect(semanticTokens.lifetime).toBe(
      requireTokenRule(tokenRules, 'Rust Lifetimes and Attribute Punctuation').settings.foreground,
    );

    const italicSemanticKeys = Object.entries(semanticTokens)
      .filter(([, entry]) => typeof entry === 'object' && entry.italic === true)
      .map(([key]) => key);
    expect(italicSemanticKeys).toEqual(['comment']);

    const document = buildThemeDocument(BASE_SEMANTIC_PALETTE);
    const semanticKeys = Object.keys(document.semanticTokenColors);
    const sortedKeys = [...semanticKeys].sort((left, right) =>
      left < right ? -1 : left > right ? 1 : 0,
    );
    expect(semanticKeys).toEqual(sortedKeys);

    for (const [tokenKey, entry] of Object.entries(semanticTokens)) {
      const foreground = extractSemanticForeground(entry);
      if (foreground === undefined) {
        continue;
      }
      const hslColor = convertHexToHsl(foreground);
      expect(isPurpleHue(hslColor), `Morado prohibido en "${tokenKey}"`).toBe(false);
      expect(isRedCoralHue(hslColor), `Rojo/coral prohibido en "${tokenKey}"`).toBe(false);
      const report = evaluateContrast(foreground, surfaces.level1Focus, WCAG_AA_NORMAL_CONTRAST);
      expect(report.isAccessible, `Contraste insuficiente en "${tokenKey}"`).toBe(true);
    }
  });
});
