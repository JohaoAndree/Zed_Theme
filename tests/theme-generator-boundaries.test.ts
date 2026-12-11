/**
 * Pruebas de Auditoria sobre casos borde del generador y del borde CLI de ADR-001.
 */

import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { writeThemeFile } from '../src/cli/build-theme.js';
import {
  BASE_SEMANTIC_PALETTE,
  type HexColor,
  type SemanticPalette,
} from '../src/palette/semantic-palette.js';
import { buildThemeDocument } from '../src/theme/theme-builder.js';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..');
const PALETTE_DIR = path.join(REPO_ROOT, 'src', 'palette');
const HEX_LITERAL_PATTERN = /#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?/;

function collectTypeScriptFiles(directoryPath: string): string[] {
  return readdirSync(directoryPath, { recursive: true, withFileTypes: true })
    .filter((dirent) => dirent.isFile() && dirent.name.endsWith('.ts'))
    .map((dirent) => path.join(dirent.parentPath, dirent.name));
}

function toUppercaseHexColor(color: HexColor): HexColor {
  return `#${color.slice(1).toUpperCase()}`;
}

describe('Casos borde de validacion del generador (Auditoria)', () => {
  it('CA-2: buildThemeDocument con neutral invalido lanza Error que nombra la clave afectada', () => {
    const invalidPalette: SemanticPalette = {
      ...BASE_SEMANTIC_PALETTE,
      neutrals: { ...BASE_SEMANTIC_PALETTE.neutrals, border: '#12345' },
    };

    expect(() => buildThemeDocument(invalidPalette)).toThrow(/palette\.neutrals\.border/);
  });

  it('CA-2: buildThemeDocument con hexadecimal en mayusculas lanza Error por formato no canonico', () => {
    const uppercasePalette: SemanticPalette = {
      ...BASE_SEMANTIC_PALETTE,
      neutrals: {
        ...BASE_SEMANTIC_PALETTE.neutrals,
        foreground: toUppercaseHexColor(BASE_SEMANTIC_PALETTE.neutrals.foreground),
      },
    };

    expect(() => buildThemeDocument(uppercasePalette)).toThrow(/palette\.neutrals\.foreground/);
  });

  it('CA-SEC-2: ningun archivo .ts de src/ fuera de src/palette/ ni de tests/ contiene literales hexadecimales', () => {
    const scannedFiles = [
      ...collectTypeScriptFiles(path.join(REPO_ROOT, 'src')).filter(
        (filePath) => !filePath.startsWith(PALETTE_DIR + path.sep),
      ),
      ...collectTypeScriptFiles(path.join(REPO_ROOT, 'tests')),
    ];

    expect(scannedFiles.length).toBeGreaterThan(0);
    for (const filePath of scannedFiles) {
      const sourceContent = readFileSync(filePath, 'utf8');
      expect(HEX_LITERAL_PATTERN.test(sourceContent), `Hex literal en ${filePath}`).toBe(false);
    }
  });

  it('CA-SEC-3: writeThemeFile con rutas rechazadas lanza Error sin escribir nada en disco', () => {
    const tempRootDir = mkdtempSync(path.join(os.tmpdir(), 'zed-carbon-theme-audit-'));
    const baseDir = path.join(tempRootDir, 'base');
    const rejectedPaths = [
      '',
      '   ',
      '../escape.json',
      'themes/../../escape.json',
      path.join(tempRootDir, 'absolute.json'),
      'themes/out.txt',
    ];

    try {
      for (const relativeOutputPath of rejectedPaths) {
        expect(() => writeThemeFile({ baseDir, relativeOutputPath })).toThrow(Error);
      }
      expect(existsSync(baseDir)).toBe(false);
      expect(readdirSync(tempRootDir)).toEqual([]);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  });
});
