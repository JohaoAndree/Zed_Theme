/**
 * Suite de pruebas para manifiesto de extension, entorno demo y empaquetado VSIX real.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { THEME_OUTPUT_RELATIVE_PATH } from '../src/cli/build-theme.js';
import { THEME_DISPLAY_NAME } from '../src/theme/theme-document.js';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..');
const VSCE_ENTRY_PATH = path.join(REPO_ROOT, 'node_modules', '@vscode', 'vsce', 'vsce');

const ZIP_EOCD_SIGNATURE = 0x06054b50;
const ZIP_CD_SIGNATURE = 0x02014b50;
const ZIP_EOCD_MIN_SIZE = 22;
const ZIP_MAX_COMMENT_SIZE = 65_535;
const ZIP_CD_FIXED_HEADER_SIZE = 46;
const ZIP_EOCD_ENTRY_COUNT_OFFSET = 10;
const ZIP_EOCD_CD_SIZE_OFFSET = 12;
const ZIP_EOCD_CD_OFFSET_OFFSET = 16;
const ZIP_CD_NAME_LENGTH_OFFSET = 28;
const ZIP_CD_EXTRA_LENGTH_OFFSET = 30;
const ZIP_CD_COMMENT_LENGTH_OFFSET = 32;
const VSIX_PACKAGING_TIMEOUT_MS = 30_000;

const EXPECTED_PACKAGE_FILES = [
  'CHANGELOG.md',
  'LICENSE',
  'README.md',
  'package.json',
  THEME_OUTPUT_RELATIVE_PATH,
].sort();

const EXPECTED_VSIX_EXTENSION_ENTRIES = [
  'extension/LICENSE.txt',
  'extension/changelog.md',
  'extension/package.json',
  'extension/readme.md',
  `extension/${THEME_OUTPUT_RELATIVE_PATH}`,
].sort();

const EXPECTED_DEMO_FILES = [
  'CHECKLIST-VISUAL.md',
  'c-sample.c',
  'cpp-sample.cpp',
  'csharp-sample.cs',
  'css-sample.css',
  'diff-sample.diff',
  'go-sample.go',
  'html-sample.html',
  'ini-sample.ini',
  'java-sample.java',
  'json-sample.json',
  'kotlin-sample.kt',
  'log-sample.log',
  'markdown-sample.md',
  'php-sample.php',
  'plaintext-sample.txt',
  'powershell-sample.ps1',
  'python-sample.py',
  'rust-sample.rs',
  'scss-sample.scss',
  'shell-sample.sh',
  'sql-sample.sql',
  'typescript-sample.ts',
  'yaml-sample.yaml',
];

const FORBIDDEN_PATH_PREFIXES = [
  'src/',
  'tests/',
  'docs/',
  'demo/',
  'scripts/',
  'dist/',
  'node_modules/',
  '.git/',
  '.vscode/',
  '.github/',
];

const FORBIDDEN_FILE_PATTERNS = [
  /^\.env/i,
  /^AGENTS\.md$/,
  /^package-lock\.json$/,
  /^eslint\.config\.mjs$/,
  /^tsconfig.*\.json$/,
  /^vitest\.config\.ts$/,
];

const FORBIDDEN_EXECUTABLE_EXTENSIONS = [
  '.js',
  '.mjs',
  '.cjs',
  '.ts',
  '.ps1',
  '.sh',
  '.cmd',
  '.bat',
];

const HEX_COLOR_PATTERN = /#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?/;

interface PackageManifest {
  readonly name?: string;
  readonly displayName?: string;
  readonly description?: string;
  readonly version?: string;
  readonly publisher?: string;
  readonly license?: string;
  readonly private?: boolean;
  readonly engines?: Readonly<Record<string, string>>;
  readonly categories?: readonly string[];
  readonly contributes?: {
    readonly grammars?: readonly unknown[];
    readonly themes?: readonly {
      readonly id?: string;
      readonly label?: string;
      readonly uiTheme?: string;
      readonly path?: string;
    }[];
  };
  readonly scripts?: Readonly<Record<string, string>>;
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly main?: string;
  readonly browser?: string;
  readonly activationEvents?: readonly string[];
}

interface LaunchConfigFile {
  readonly version?: string;
  readonly configurations?: readonly {
    readonly name?: string;
    readonly type?: string;
    readonly request?: string;
    readonly args?: readonly string[];
  }[];
}

interface PackagedVsixSnapshot {
  readonly zipEntries: readonly string[];
  readonly themeBefore: Buffer;
  readonly themeAfter: Buffer;
  readonly rootVsixFiles: readonly string[];
}

/** Ejecuta el binario local de @vscode/vsce sin shell y devuelve su salida estandar. */
function runVsceCommand(args: readonly string[]): string {
  return execFileSync(process.execPath, [VSCE_ENTRY_PATH, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

/** Lista y normaliza las rutas que vsce ls incluye en el paquete. */
function listPackagedFiles(): string[] {
  return runVsceCommand(['ls', '--no-dependencies'])
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/\\/g, '/'))
    .sort();
}

/** Localiza el desplazamiento del registro End of Central Directory en un buffer ZIP. */
function findZipEocdOffset(zipBytes: Buffer): number {
  const minOffset = Math.max(0, zipBytes.length - ZIP_EOCD_MIN_SIZE - ZIP_MAX_COMMENT_SIZE);
  for (let offset = zipBytes.length - ZIP_EOCD_MIN_SIZE; offset >= minOffset; offset -= 1) {
    if (zipBytes.readUInt32LE(offset) === ZIP_EOCD_SIGNATURE) {
      return offset;
    }
  }
  throw new Error('El buffer proporcionado no contiene un registro EOCD ZIP valido.');
}

/** Lee y normaliza las rutas de todas las entradas del directorio central de un buffer ZIP. */
function listZipEntryPaths(zipBytes: Buffer): string[] {
  const eocdOffset = findZipEocdOffset(zipBytes);
  const entryCount = zipBytes.readUInt16LE(eocdOffset + ZIP_EOCD_ENTRY_COUNT_OFFSET);
  const centralDirSize = zipBytes.readUInt32LE(eocdOffset + ZIP_EOCD_CD_SIZE_OFFSET);
  const centralDirOffset = zipBytes.readUInt32LE(eocdOffset + ZIP_EOCD_CD_OFFSET_OFFSET);

  if (centralDirOffset + centralDirSize > eocdOffset) {
    throw new Error('El directorio central del archivo ZIP excede los limites del buffer.');
  }

  const entryPaths: string[] = [];
  let cursor = centralDirOffset;

  for (let index = 0; index < entryCount; index += 1) {
    if (cursor + ZIP_CD_FIXED_HEADER_SIZE > eocdOffset) {
      throw new Error('Encabezado de directorio central ZIP truncado.');
    }
    if (zipBytes.readUInt32LE(cursor) !== ZIP_CD_SIGNATURE) {
      throw new Error('Firma invalida en entrada del directorio central ZIP.');
    }

    const fileNameLength = zipBytes.readUInt16LE(cursor + ZIP_CD_NAME_LENGTH_OFFSET);
    const extraLength = zipBytes.readUInt16LE(cursor + ZIP_CD_EXTRA_LENGTH_OFFSET);
    const commentLength = zipBytes.readUInt16LE(cursor + ZIP_CD_COMMENT_LENGTH_OFFSET);
    const nameStart = cursor + ZIP_CD_FIXED_HEADER_SIZE;
    const rawName = zipBytes.toString('utf8', nameStart, nameStart + fileNameLength);

    entryPaths.push(rawName.replace(/\\/g, '/'));
    cursor = nameStart + fileNameLength + extraLength + commentLength;
  }

  return entryPaths;
}

/** Lee y parsea el manifiesto package.json de la raiz del repositorio. */
function readPackageManifest(): PackageManifest {
  const raw = readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8');
  return JSON.parse(raw) as PackageManifest;
}

/** Verifica que ninguna ruta listada pertenezca a directorios o archivos prohibidos. */
function assertNoForbiddenPaths(paths: readonly string[]): void {
  for (const entryPath of paths) {
    const normalized = entryPath.replace(/^extension\//, '');
    for (const prefix of FORBIDDEN_PATH_PREFIXES) {
      expect(normalized.startsWith(prefix), `Ruta prohibida en paquete: ${entryPath}`).toBe(false);
    }
    const baseName = path.posix.basename(normalized);
    for (const pattern of FORBIDDEN_FILE_PATTERNS) {
      expect(pattern.test(normalized) || pattern.test(baseName), `Archivo prohibido: ${entryPath}`).toBe(
        false,
      );
    }
  }
}

/** Empaqueta el VSIX una sola vez en un directorio temporal y captura su contenido y estado del tema. */
function buildPackagedVsixSnapshot(): PackagedVsixSnapshot {
  const tempDir = mkdtempSync(path.join(os.tmpdir(), 'zed-carbon-vsix-'));
  const vsixPath = path.join(tempDir, 'zed-carbon-theme.vsix');
  const themeBefore = readFileSync(path.join(REPO_ROOT, THEME_OUTPUT_RELATIVE_PATH));

  try {
    runVsceCommand(['package', '--no-dependencies', '--out', vsixPath]);
    if (!existsSync(vsixPath)) {
      throw new Error(`No se genero el archivo VSIX esperado en: ${vsixPath}`);
    }

    const zipEntries = listZipEntryPaths(readFileSync(vsixPath)).sort();
    const rootVsixFiles = readdirSync(REPO_ROOT).filter((name) => name.endsWith('.vsix'));
    const themeAfter = readFileSync(path.join(REPO_ROOT, THEME_OUTPUT_RELATIVE_PATH));

    return { zipEntries, themeBefore, themeAfter, rootVsixFiles };
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

describe('Empaquetado VSIX limpio, demo visual y manifiesto de extension', () => {
  it('CA-1: package.json declara metadatos de extension, contributes.themes y scripts de empaquetado', () => {
    const manifest = readPackageManifest();

    expect(manifest.name).toBe('zed-carbon-theme');
    expect(manifest.displayName).toBe(THEME_DISPLAY_NAME);
    expect(manifest.publisher).toBe('JohaoAndree');
    expect(manifest.license).toBe('MIT');
    expect(manifest.engines?.vscode).toBe('^1.90.0');
    expect(manifest.categories).toEqual(['Themes']);
    expect(manifest.contributes?.themes).toEqual([
      {
        id: 'zed-carbon-theme',
        label: THEME_DISPLAY_NAME,
        uiTheme: 'vs-dark',
        path: `./${THEME_OUTPUT_RELATIVE_PATH}`,
      },
    ]);
    expect(manifest.scripts?.['vscode:prepublish']).toBe('npm run build');
    expect(manifest.scripts?.package).toBe('vsce package --no-dependencies');
  });

  it(
    'CA-2: .vscodeignore aplica deny-by-default y vsce ls lista exactamente los 5 archivos permitidos',
    () => {
      const vscodeignoreLines = readFileSync(path.join(REPO_ROOT, '.vscodeignore'), 'utf8')
        .split(/\r?\n/)
        .filter((line) => line.length > 0);

      expect(vscodeignoreLines[0]).toBe('**');

      const listedFiles = listPackagedFiles();

      expect(listedFiles).toEqual(EXPECTED_PACKAGE_FILES);
    },
    VSIX_PACKAGING_TIMEOUT_MS,
  );

  it('CA-3: .gitignore permite .vscode/launch.json y launch.json configura extensionHost sobre demo/', () => {
    const gitignoreContent = readFileSync(path.join(REPO_ROOT, '.gitignore'), 'utf8');
    expect(gitignoreContent).toContain('!.vscode/launch.json');

    const launchPath = path.join(REPO_ROOT, '.vscode', 'launch.json');
    expect(existsSync(launchPath)).toBe(true);

    const launchConfig = JSON.parse(readFileSync(launchPath, 'utf8')) as LaunchConfigFile;
    const hostConfig = launchConfig.configurations?.find((config) => config.type === 'extensionHost');

    expect(hostConfig).toBeDefined();
    expect(hostConfig?.request).toBe('launch');
    expect(hostConfig?.args).toContain('--extensionDevelopmentPath=${workspaceFolder}');
    expect(hostConfig?.args).toContain('${workspaceFolder}/demo');
  });

  it('adr-007:CA-5: demo/ contiene los 24 archivos de muestra y CHECKLIST-VISUAL.md documenta inspeccion multilenguaje', () => {
    const demoDir = path.join(REPO_ROOT, 'demo');
    expect(existsSync(demoDir)).toBe(true);
    expect(EXPECTED_DEMO_FILES).toHaveLength(24);

    for (const fileName of EXPECTED_DEMO_FILES) {
      const filePath = path.join(demoDir, fileName);
      expect(existsSync(filePath), `Falta archivo de demo: ${fileName}`).toBe(true);
      expect(readFileSync(filePath, 'utf8').trim().length).toBeGreaterThan(0);
    }

    const checklistContent = readFileSync(path.join(demoDir, 'CHECKLIST-VISUAL.md'), 'utf8');
    expect(checklistContent).toContain('Developer: Inspect Editor Tokens and Scopes');
    expect(checklistContent).toContain('kotlin-sample.kt');
    expect(checklistContent).toContain('plaintext-sample.txt');

    const eslintConfigSource = readFileSync(path.join(REPO_ROOT, 'eslint.config.mjs'), 'utf8');
    expect(eslintConfigSource).toContain("'demo/**'");
  });

  describe('Empaquetado real de archivo .vsix', () => {
    let vsixSnapshot: PackagedVsixSnapshot;

    beforeAll(() => {
      vsixSnapshot = buildPackagedVsixSnapshot();
    }, VSIX_PACKAGING_TIMEOUT_MS);

    it('CA-5: vsce package genera un .vsix valido con metadatos VSIX y los 5 archivos permitidos sin residuales', () => {
      const expectedEntries = [
        '[Content_Types].xml',
        'extension.vsixmanifest',
        ...EXPECTED_VSIX_EXTENSION_ENTRIES,
      ].sort();

      expect(vsixSnapshot.zipEntries).toEqual(expectedEntries);
      expect(vsixSnapshot.rootVsixFiles).toEqual([]);
      expect(vsixSnapshot.themeAfter.equals(vsixSnapshot.themeBefore)).toBe(true);
    });

    it(
      'adr-007:CA-SEC-1: ni vsce ls ni el .vsix real filtran demo/ ni rutas internas, y package.json carece de grammars',
      () => {
        const manifest = readPackageManifest();
        expect(manifest.contributes?.grammars).toBeUndefined();
        assertNoForbiddenPaths(listPackagedFiles());
        assertNoForbiddenPaths(vsixSnapshot.zipEntries);
      },
      VSIX_PACKAGING_TIMEOUT_MS,
    );

    it('CA-SEC-2: package.json carece de runtime/hexadecimales y el .vsix no contiene archivos ejecutables', () => {
      const rawManifest = readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8');
      const manifest = JSON.parse(rawManifest) as PackageManifest;

      expect(manifest.dependencies).toBeUndefined();
      expect(manifest.main).toBeUndefined();
      expect(manifest.browser).toBeUndefined();
      expect(manifest.activationEvents).toBeUndefined();
      expect(HEX_COLOR_PATTERN.test(rawManifest)).toBe(false);

      for (const entryPath of vsixSnapshot.zipEntries) {
        const ext = path.posix.extname(entryPath).toLowerCase();
        expect(
          FORBIDDEN_EXECUTABLE_EXTENSIONS.includes(ext),
          `Extension ejecutable o fuente prohibida en .vsix: ${entryPath}`,
        ).toBe(false);
      }
    });
  });

  it('CA-SEC-4: package.json mantiene private: true e identidad alineada contra spoofing', () => {
    const manifest = readPackageManifest();

    expect(manifest.private).toBe(true);
    expect(manifest.name).toBe('zed-carbon-theme');
    expect(manifest.displayName).toBe(THEME_DISPLAY_NAME);
    expect(manifest.publisher).toBe('JohaoAndree');
  });
});
