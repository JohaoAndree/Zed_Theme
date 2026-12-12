/**
 * Suite de pruebas del generador determinista base del tema Zed Carbon.
 */

import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { THEME_OUTPUT_RELATIVE_PATH, writeThemeFile } from '../src/cli/build-theme.js';
import {
  BASE_SEMANTIC_PALETTE,
  type HexColor,
  type SemanticPalette,
} from '../src/palette/semantic-palette.js';
import { serializeThemeDocument } from '../src/theme/json-serializer.js';
import { buildThemeDocument } from '../src/theme/theme-builder.js';
import {
  THEME_DISPLAY_NAME,
  THEME_TYPE,
  VSCODE_THEME_SCHEMA,
} from '../src/theme/theme-document.js';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..');

function collectTypeScriptFiles(directoryPath: string): string[] {
  const entries = readdirSync(directoryPath, { withFileTypes: true });
  const collectedFiles: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directoryPath, entry.name);
    if (entry.isDirectory()) {
      collectedFiles.push(...collectTypeScriptFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.ts')) {
      collectedFiles.push(fullPath);
    }
  }

  return collectedFiles;
}

describe('Generador determinista base de Zed Carbon Theme', () => {
  it('CA-2: buildThemeDocument produce estructura valida, jerarquia de 3 superficies y orden canonico', () => {
    const document = buildThemeDocument(BASE_SEMANTIC_PALETTE);

    expect(document.$schema).toBe(VSCODE_THEME_SCHEMA);
    expect(document.name).toBe(THEME_DISPLAY_NAME);
    expect(document.type).toBe(THEME_TYPE);
    expect(document.semanticHighlighting).toBe(true);
    expect(document.tokenColors.length).toBeGreaterThan(0);

    const semanticKeys = Object.keys(document.semanticTokenColors);
    expect(semanticKeys.length).toBeGreaterThan(0);
    const sortedSemanticKeys = [...semanticKeys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    expect(semanticKeys).toEqual(sortedSemanticKeys);

    expect(document.colors['activityBar.background']).toBe(BASE_SEMANTIC_PALETTE.surfaces.level0Frame);
    expect(document.colors['panel.background']).toBe(BASE_SEMANTIC_PALETTE.surfaces.level0Frame);
    expect(document.colors['sideBar.background']).toBe(BASE_SEMANTIC_PALETTE.surfaces.level0Frame);
    expect(document.colors['terminal.background']).toBe(BASE_SEMANTIC_PALETTE.surfaces.level0Frame);
    expect(document.colors['editor.background']).toBe(BASE_SEMANTIC_PALETTE.surfaces.level1Focus);
    expect(document.colors['tab.activeBackground']).toBe(BASE_SEMANTIC_PALETTE.surfaces.level1Focus);
    expect(document.colors['editorHoverWidget.background']).toBe(
      BASE_SEMANTIC_PALETTE.surfaces.level2Elevated,
    );

    const colorKeys = Object.keys(document.colors);
    const sortedByCodePoint = [...colorKeys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    expect(colorKeys).toEqual(sortedByCodePoint);
  });

  it('CA-2: buildThemeDocument rechaza Fail Fast un color hexadecimal invalido', () => {
    const invalidPalette: SemanticPalette = {
      ...BASE_SEMANTIC_PALETTE,
      surfaces: {
        ...BASE_SEMANTIC_PALETTE.surfaces,
        level0Frame: '#GGGGGG' as HexColor,
      },
    };

    expect(() => buildThemeDocument(invalidPalette)).toThrow(Error);
  });

  it('CA-3: serializeThemeDocument es determinista, idempotente, UTF-8 y usa fin de linea LF', () => {
    const firstSerialization = serializeThemeDocument(buildThemeDocument(BASE_SEMANTIC_PALETTE));
    const secondSerialization = serializeThemeDocument(buildThemeDocument(BASE_SEMANTIC_PALETTE));

    expect(Buffer.from(firstSerialization, 'utf8').equals(Buffer.from(secondSerialization, 'utf8'))).toBe(
      true,
    );
    expect(firstSerialization.includes('\r\n')).toBe(false);
    expect(firstSerialization.endsWith('\n')).toBe(true);
    expect(firstSerialization.endsWith('\n\n')).toBe(false);
    expect(firstSerialization).toContain('  "$schema": "vscode://schemas/color-theme"');
  });

  it('CA-4: artefacto generado en themes/ coincide byte a byte con la salida del generador', () => {
    const themePath = path.join(REPO_ROOT, THEME_OUTPUT_RELATIVE_PATH);
    const diskBytes = readFileSync(themePath);
    const expectedBytes = Buffer.from(
      serializeThemeDocument(buildThemeDocument(BASE_SEMANTIC_PALETTE)),
      'utf8',
    );

    expect(diskBytes.equals(expectedBytes)).toBe(true);
  });

  it('CA-SEC-1: package.json no declara dependencias de runtime y existe package-lock.json', () => {
    const packageJsonPath = path.join(REPO_ROOT, 'package.json');
    const lockfilePath = path.join(REPO_ROOT, 'package-lock.json');
    const packageManifest = JSON.parse(readFileSync(packageJsonPath, 'utf8')) as {
      dependencies?: Record<string, string>;
    };

    expect(existsSync(lockfilePath)).toBe(true);
    expect(
      packageManifest.dependencies === undefined ||
        Object.keys(packageManifest.dependencies).length === 0,
    ).toBe(true);
  });

  it('CA-SEC-2: modulos en src/theme/ no contienen literales hexadecimales fuera de src/palette/', () => {
    const themeDir = path.join(REPO_ROOT, 'src', 'theme');
    const themeFiles = collectTypeScriptFiles(themeDir);
    const hexLiteralPattern = /#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?/;

    expect(themeFiles.length).toBeGreaterThan(0);

    for (const filePath of themeFiles) {
      const sourceContent = readFileSync(filePath, 'utf8');
      expect(hexLiteralPattern.test(sourceContent), `Hex literal encontrado en ${filePath}`).toBe(
        false,
      );
    }
  });

  it('CA-SEC-3: writeThemeFile escribe rutas validas y rechaza path traversal, rutas absolutas y extensiones no json', () => {
    const tempBaseDir = mkdtempSync(path.join(os.tmpdir(), 'zed-carbon-theme-test-'));

    try {
      const validOutput = writeThemeFile({
        baseDir: tempBaseDir,
        relativeOutputPath: THEME_OUTPUT_RELATIVE_PATH,
      });
      const writtenPath = path.join(tempBaseDir, THEME_OUTPUT_RELATIVE_PATH);
      expect(existsSync(writtenPath)).toBe(true);
      expect(readFileSync(writtenPath, 'utf8')).toBe(validOutput);

      expect(() =>
        writeThemeFile({
          baseDir: tempBaseDir,
          relativeOutputPath: '../escape.json',
        }),
      ).toThrow(Error);

      expect(() =>
        writeThemeFile({
          baseDir: tempBaseDir,
          relativeOutputPath: path.join(os.tmpdir(), 'external-theme.json'),
        }),
      ).toThrow(Error);

      expect(() =>
        writeThemeFile({
          baseDir: tempBaseDir,
          relativeOutputPath: 'themes/out.txt',
        }),
      ).toThrow(Error);
    } finally {
      rmSync(tempBaseDir, { recursive: true, force: true });
    }
  });
});
