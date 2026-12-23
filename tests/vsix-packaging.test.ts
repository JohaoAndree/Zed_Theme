/**
 * Suite de pruebas para manifiesto de extension, entorno demo y empaquetado VSIX real.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';
import { beforeAll, describe, expect, it } from 'vitest';
import { ICON_OUTPUT_RELATIVE_PATH } from '../src/cli/build-icon.js';
import { THEME_OUTPUT_RELATIVE_PATH } from '../src/cli/build-theme.js';
import { BASE_SEMANTIC_PALETTE } from '../src/palette/semantic-palette.js';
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
const ZIP_CD_COMPRESSION_METHOD_OFFSET = 10;
const ZIP_CD_COMPRESSED_SIZE_OFFSET = 20;
const ZIP_CD_LOCAL_HEADER_OFFSET_OFFSET = 42;
const ZIP_LOCAL_HEADER_FIXED_SIZE = 30;
const ZIP_LOCAL_NAME_LENGTH_OFFSET = 26;
const ZIP_LOCAL_EXTRA_LENGTH_OFFSET = 28;
const ZIP_COMPRESSION_STORE = 0;
const ZIP_COMPRESSION_DEFLATE = 8;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PNG_IHDR_WIDTH_OFFSET = 16;
const PNG_IHDR_HEIGHT_OFFSET = 20;
const MIN_SCREENSHOT_WIDTH_PX = 800;
const MIN_SCREENSHOT_HEIGHT_PX = 450;
const MAX_SCREENSHOT_BYTES = 2_097_152;
const MARKETPLACE_RAW_BASE_URL = 'https://github.com/JohaoAndree/Zed_Theme/raw/HEAD/';
const VSIX_PACKAGING_TIMEOUT_MS = 30_000;

const EXPECTED_PACKAGE_FILES = [
  'CHANGELOG.md',
  'LICENSE',
  'README.md',
  ICON_OUTPUT_RELATIVE_PATH,
  'package.json',
  THEME_OUTPUT_RELATIVE_PATH,
].sort();

const EXPECTED_VSCODEIGNORE_LINES = [
  '**',
  '!package.json',
  '!README.md',
  '!CHANGELOG.md',
  '!LICENSE',
  `!${THEME_OUTPUT_RELATIVE_PATH}`,
  `!${ICON_OUTPUT_RELATIVE_PATH}`,
];

const EXPECTED_VSIX_EXTENSION_ENTRIES = [
  'extension/LICENSE.txt',
  'extension/changelog.md',
  `extension/${ICON_OUTPUT_RELATIVE_PATH}`,
  'extension/package.json',
  'extension/readme.md',
  `extension/${THEME_OUTPUT_RELATIVE_PATH}`,
].sort();

const EXPECTED_DEMO_FILES = [
  'CHECKLIST-VISUAL.md',
  'GUIA-CAPTURAS.md',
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
  'images/screenshots/',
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

const HEX_COLOR_GLOBAL_PATTERN = /#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?/g;
const MAX_DESCRIPTION_LENGTH = 160;
const MAX_KEYWORD_COUNT = 30;
const OBSOLETE_DOC_TERMS = ['sky-blue', 'amber/orange', 'ADR-00'];

const EXPECTED_SCREENSHOT_PATHS = [
  'images/screenshots/01-workbench-hero.png',
  'images/screenshots/02-interaction-temperature.png',
  'images/screenshots/03-diff-and-terminal.png',
  'images/screenshots/04-multilanguage-and-palette.png',
];

const EXPECTED_GITHUB_ABOUT =
  'True carbon dark theme for VS Code with sunset-yellow accents, WCAG 2.1 contrast, rapid active-element focus, and vivid colors for a sharper UI and UX.';

const EXPECTED_GITHUB_TOPICS = [
  'vscode-theme',
  'dark-theme',
  'color-theme',
  'carbon',
  'wcag',
  'visual-studio-code',
  'zed',
];

interface PackageManifest {
  readonly name?: string;
  readonly displayName?: string;
  readonly description?: string;
  readonly version?: string;
  readonly publisher?: string;
  readonly license?: string;
  readonly icon?: string;
  readonly galleryBanner?: {
    readonly color?: string;
    readonly theme?: string;
  };
  readonly homepage?: string;
  readonly bugs?: {
    readonly url?: string;
  };
  readonly qna?: string;
  readonly private?: boolean;
  readonly engines?: Readonly<Record<string, string>>;
  readonly categories?: readonly string[];
  readonly keywords?: readonly string[];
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
  readonly zipBytes: Buffer;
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

/** Extrae y decodifica en UTF-8 los bytes de la entrada ZIP apuntada por su encabezado central. */
function extractZipEntryUtf8(zipBytes: Buffer, centralDirHeaderOffset: number): string {
  const compressionMethod = zipBytes.readUInt16LE(
    centralDirHeaderOffset + ZIP_CD_COMPRESSION_METHOD_OFFSET,
  );
  const compressedSize = zipBytes.readUInt32LE(
    centralDirHeaderOffset + ZIP_CD_COMPRESSED_SIZE_OFFSET,
  );
  const localHeaderOffset = zipBytes.readUInt32LE(
    centralDirHeaderOffset + ZIP_CD_LOCAL_HEADER_OFFSET_OFFSET,
  );
  const localNameLength = zipBytes.readUInt16LE(localHeaderOffset + ZIP_LOCAL_NAME_LENGTH_OFFSET);
  const localExtraLength = zipBytes.readUInt16LE(localHeaderOffset + ZIP_LOCAL_EXTRA_LENGTH_OFFSET);
  const dataStart = localHeaderOffset + ZIP_LOCAL_HEADER_FIXED_SIZE + localNameLength + localExtraLength;
  const compressedSlice = zipBytes.subarray(dataStart, dataStart + compressedSize);

  if (compressionMethod === ZIP_COMPRESSION_STORE) {
    return compressedSlice.toString('utf8');
  }
  if (compressionMethod === ZIP_COMPRESSION_DEFLATE) {
    return inflateRawSync(compressedSlice).toString('utf8');
  }
  throw new Error(`Metodo de compresion ZIP no soportado: ${compressionMethod}`);
}

/** Lee el contenido UTF-8 de una entrada especifica del ZIP soportando Store (0) y Deflate (8). */
function readZipEntryUtf8(zipBytes: Buffer, targetEntryPath: string): string {
  const eocdOffset = findZipEocdOffset(zipBytes);
  const entryCount = zipBytes.readUInt16LE(eocdOffset + ZIP_EOCD_ENTRY_COUNT_OFFSET);
  let cursor = zipBytes.readUInt32LE(eocdOffset + ZIP_EOCD_CD_OFFSET_OFFSET);

  for (let index = 0; index < entryCount; index += 1) {
    if (cursor + ZIP_CD_FIXED_HEADER_SIZE > eocdOffset) {
      throw new Error('Encabezado de directorio central ZIP truncado.');
    }
    if (zipBytes.readUInt32LE(cursor) !== ZIP_CD_SIGNATURE) {
      throw new Error('Firma invalida en entrada del directorio central ZIP.');
    }

    const nameLength = zipBytes.readUInt16LE(cursor + ZIP_CD_NAME_LENGTH_OFFSET);
    const extraLength = zipBytes.readUInt16LE(cursor + ZIP_CD_EXTRA_LENGTH_OFFSET);
    const commentLength = zipBytes.readUInt16LE(cursor + ZIP_CD_COMMENT_LENGTH_OFFSET);
    const nameStart = cursor + ZIP_CD_FIXED_HEADER_SIZE;
    const entryName = zipBytes.toString('utf8', nameStart, nameStart + nameLength).replace(/\\/g, '/');

    if (entryName === targetEntryPath) {
      return extractZipEntryUtf8(zipBytes, cursor);
    }

    cursor = nameStart + nameLength + extraLength + commentLength;
  }

  throw new Error(`Entrada no encontrada en el archivo ZIP: ${targetEntryPath}`);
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

    const zipBytes = readFileSync(vsixPath);
    const zipEntries = listZipEntryPaths(zipBytes).sort();
    const rootVsixFiles = readdirSync(REPO_ROOT).filter((name) => name.endsWith('.vsix'));
    const themeAfter = readFileSync(path.join(REPO_ROOT, THEME_OUTPUT_RELATIVE_PATH));

    return { zipBytes, zipEntries, themeBefore, themeAfter, rootVsixFiles };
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
    'adr-008:CA-2: package.json 1.0.0 declara metadatos de escaparate, .vscodeignore usa deny-by-default y vsce ls lista 6 archivos',
    () => {
      const manifest = readPackageManifest();

      expect(manifest.version).toBe('1.0.0');
      expect(manifest.icon).toBe(ICON_OUTPUT_RELATIVE_PATH);
      expect(manifest.galleryBanner).toEqual({
        color: BASE_SEMANTIC_PALETTE.surfaces.level0Frame,
        theme: 'dark',
      });
      expect(manifest.homepage).toBe('https://github.com/JohaoAndree/Zed_Theme#readme');
      expect(manifest.bugs?.url).toBe('https://github.com/JohaoAndree/Zed_Theme/issues');
      expect(manifest.qna).toBe('marketplace');
      expect(manifest.description?.length).toBeGreaterThan(0);
      expect(manifest.description?.length).toBeLessThanOrEqual(MAX_DESCRIPTION_LENGTH);
      expect(manifest.keywords?.length).toBeGreaterThan(0);
      expect(manifest.keywords?.length).toBeLessThanOrEqual(MAX_KEYWORD_COUNT);

      const vscodeignoreLines = readFileSync(path.join(REPO_ROOT, '.vscodeignore'), 'utf8')
        .split(/\r?\n/)
        .filter((line) => line.length > 0);

      expect(vscodeignoreLines[0]).toBe('**');
      expect(listPackagedFiles()).toEqual(EXPECTED_PACKAGE_FILES);
    },
    VSIX_PACKAGING_TIMEOUT_MS,
  );

  it('adr-008:CA-2: .vscodeignore contiene exactamente deny-by-default y la lista blanca autorizada', () => {
    const vscodeignore = readFileSync(path.join(REPO_ROOT, '.vscodeignore'), 'utf8');

    expect(vscodeignore.trimEnd().split('\n')).toEqual(EXPECTED_VSCODEIGNORE_LINES);
  });

  it('adr-008:CA-4: publicacion-marketplace.md lista exactamente los topics de GitHub autorizados', () => {
    const publishingGuide = readFileSync(
      path.join(REPO_ROOT, 'docs', 'guides', 'publicacion-marketplace.md'),
      'utf8',
    );
    const expectedTopicsLine = EXPECTED_GITHUB_TOPICS.map((topic) => `\`${topic}\``).join(', ');

    expect(publishingGuide.split('\n').map((line) => line.trim())).toContain(expectedTopicsLine);
  });

  it('adr-008:CA-3: README.md y CHANGELOG.md cumplen el contrato editorial para lanzamiento 1.0.0', () => {
    const readme = readFileSync(path.join(REPO_ROOT, 'README.md'), 'utf8');
    const changelog = readFileSync(path.join(REPO_ROOT, 'CHANGELOG.md'), 'utf8');

    expect(readme.toLowerCase()).toContain('true carbon');
    expect(readme.toLowerCase()).toContain('sunset yellow');
    expect(readme).toContain('50%');
    expect(readme).toContain('Night Light');
    expect(readme).toContain('ext install JohaoAndree.zed-carbon-theme');
    expect(readme).toContain('## Preview');
    for (const screenshotPath of EXPECTED_SCREENSHOT_PATHS) {
      expect(readme, `Falta captura en README.md: ${screenshotPath}`).toContain(screenshotPath);
    }

    for (const obsoleteTerm of OBSOLETE_DOC_TERMS) {
      expect(readme, `Termino obsoleto en README.md: ${obsoleteTerm}`).not.toContain(obsoleteTerm);
    }

    expect(changelog).toContain('## [1.0.0]');
    expect(changelog).toContain('## [0.1.0]');
  });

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

  it('adr-007:CA-5: demo/ contiene los 24 archivos de muestra, GUIA-CAPTURAS.md y CHECKLIST-VISUAL.md', () => {
    const demoDir = path.join(REPO_ROOT, 'demo');
    expect(existsSync(demoDir)).toBe(true);
    expect(EXPECTED_DEMO_FILES).toHaveLength(25);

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

  it(
    'adr-008:CA-4: GUIA-CAPTURAS.md y publicacion-marketplace.md cumplen requisitos y quedan fuera del vsix',
    () => {
      const captureGuidePath = path.join(REPO_ROOT, 'demo', 'GUIA-CAPTURAS.md');
      const publishingGuidePath = path.join(REPO_ROOT, 'docs', 'guides', 'publicacion-marketplace.md');

      expect(existsSync(captureGuidePath)).toBe(true);
      expect(existsSync(publishingGuidePath)).toBe(true);

      const captureGuide = readFileSync(captureGuidePath, 'utf8');
      for (const screenshotPath of EXPECTED_SCREENSHOT_PATHS) {
        expect(captureGuide, `Falta ruta de captura: ${screenshotPath}`).toContain(screenshotPath);
      }
      expect(captureGuide.toLowerCase()).toContain('desactivar **luz nocturna**');

      const publishingGuide = readFileSync(publishingGuidePath, 'utf8');
      expect(EXPECTED_GITHUB_ABOUT.length).toBeLessThanOrEqual(MAX_DESCRIPTION_LENGTH);
      expect(publishingGuide).toContain(EXPECTED_GITHUB_ABOUT);
      for (const topic of EXPECTED_GITHUB_TOPICS) {
        expect(publishingGuide, `Falta topic de GitHub: ${topic}`).toContain(topic);
      }
      expect(publishingGuide).toContain('Marketplace -> Manage');
      expect(publishingGuide.toLowerCase()).toContain('publico');
      expect(publishingGuide).toContain('npx vsce publish --no-dependencies --githubBranch main');

      const packagedFiles = listPackagedFiles();
      expect(packagedFiles).not.toContain('demo/GUIA-CAPTURAS.md');
      expect(packagedFiles).not.toContain('docs/guides/publicacion-marketplace.md');
    },
    VSIX_PACKAGING_TIMEOUT_MS,
  );

  describe('Empaquetado real de archivo .vsix', () => {
    let vsixSnapshot: PackagedVsixSnapshot;

    beforeAll(() => {
      vsixSnapshot = buildPackagedVsixSnapshot();
    }, VSIX_PACKAGING_TIMEOUT_MS);

    it('CA-5: vsce package genera un .vsix valido con metadatos VSIX y los 6 archivos permitidos sin residuales', () => {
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
      'adr-008:CA-SEC-1: ni vsce ls ni el .vsix real filtran images/screenshots/, demo/ ni rutas internas, y package.json carece de grammars',
      () => {
        const manifest = readPackageManifest();
        expect(manifest.contributes?.grammars).toBeUndefined();
        assertNoForbiddenPaths(listPackagedFiles());
        assertNoForbiddenPaths(vsixSnapshot.zipEntries);
      },
      VSIX_PACKAGING_TIMEOUT_MS,
    );

    it('adr-008:CA-SEC-2: package.json solo usa level0Frame como hexadecimal, sin SVG, runtime ni ejecutables en .vsix', () => {
      const rawManifest = readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8');
      const manifest = JSON.parse(rawManifest) as PackageManifest;
      const readme = readFileSync(path.join(REPO_ROOT, 'README.md'), 'utf8');
      const changelog = readFileSync(path.join(REPO_ROOT, 'CHANGELOG.md'), 'utf8');

      expect(manifest.dependencies).toBeUndefined();
      expect(manifest.main).toBeUndefined();
      expect(manifest.browser).toBeUndefined();
      expect(manifest.activationEvents).toBeUndefined();
      expect(manifest.icon?.endsWith('.png')).toBe(true);

      const hexMatches = [...rawManifest.matchAll(HEX_COLOR_GLOBAL_PATTERN)].map(
        (match) => match[0],
      );
      expect(hexMatches.length).toBe(1);
      expect(hexMatches[0]).toBe(BASE_SEMANTIC_PALETTE.surfaces.level0Frame);

      expect(readme.toLowerCase()).not.toContain('<svg');
      expect(readme.toLowerCase()).not.toContain('.svg');
      expect(changelog.toLowerCase()).not.toContain('<svg');
      expect(changelog.toLowerCase()).not.toContain('.svg');

      for (const entryPath of vsixSnapshot.zipEntries) {
        const ext = path.posix.extname(entryPath).toLowerCase();
        expect(
          FORBIDDEN_EXECUTABLE_EXTENSIONS.includes(ext),
          `Extension ejecutable o fuente prohibida en .vsix: ${entryPath}`,
        ).toBe(false);
      }
    });

    it('adr-008:CA-6: capturas PNG son validas, README integra Preview y el VSIX reescribe URLs a HTTPS', () => {
      for (const screenshotPath of EXPECTED_SCREENSHOT_PATHS) {
        const absolutePath = path.join(REPO_ROOT, screenshotPath);
        expect(existsSync(absolutePath), `Falta captura PNG: ${screenshotPath}`).toBe(true);

        const pngBytes = readFileSync(absolutePath);
        expect(pngBytes.length, `Captura excede 2 MB: ${screenshotPath}`).toBeLessThanOrEqual(
          MAX_SCREENSHOT_BYTES,
        );
        expect(
          pngBytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE),
          `Firma PNG invalida: ${screenshotPath}`,
        ).toBe(true);

        const width = pngBytes.readUInt32BE(PNG_IHDR_WIDTH_OFFSET);
        const height = pngBytes.readUInt32BE(PNG_IHDR_HEIGHT_OFFSET);
        expect(width, `Ancho menor a ${MIN_SCREENSHOT_WIDTH_PX}px: ${screenshotPath}`).toBeGreaterThanOrEqual(
          MIN_SCREENSHOT_WIDTH_PX,
        );
        expect(height, `Alto menor a ${MIN_SCREENSHOT_HEIGHT_PX}px: ${screenshotPath}`).toBeGreaterThanOrEqual(
          MIN_SCREENSHOT_HEIGHT_PX,
        );
      }

      const readme = readFileSync(path.join(REPO_ROOT, 'README.md'), 'utf8');
      expect(readme).toContain('## Preview');

      const packagedReadme = readZipEntryUtf8(vsixSnapshot.zipBytes, 'extension/readme.md');
      for (const screenshotPath of EXPECTED_SCREENSHOT_PATHS) {
        const expectedHttpsUrl = `${MARKETPLACE_RAW_BASE_URL}${screenshotPath}`;
        expect(readme, `Falta ruta relativa en README.md: ${screenshotPath}`).toContain(
          `(${screenshotPath})`,
        );
        expect(
          packagedReadme,
          `URL HTTPS no reescrita en extension/readme.md: ${expectedHttpsUrl}`,
        ).toContain(`(${expectedHttpsUrl})`);
        expect(
          packagedReadme,
          `Ruta relativa sin reescribir en extension/readme.md: ${screenshotPath}`,
        ).not.toContain(`(${screenshotPath})`);
      }
    });
  });

  it('adr-008:CA-SEC-4: package.json mantiene private: true, identidad alineada y sin publicacion automatizada con tokens', () => {
    const manifest = readPackageManifest();

    expect(manifest.private).toBe(true);
    expect(manifest.name).toBe('zed-carbon-theme');
    expect(manifest.displayName).toBe(THEME_DISPLAY_NAME);
    expect(manifest.publisher).toBe('JohaoAndree');

    for (const [scriptName, scriptValue] of Object.entries(manifest.scripts ?? {})) {
      expect(scriptValue, `Script prohibido con vsce publish: ${scriptName}`).not.toContain(
        'vsce publish',
      );
    }

    const workflowsDir = path.join(REPO_ROOT, '.github', 'workflows');
    if (existsSync(workflowsDir)) {
      for (const fileName of readdirSync(workflowsDir)) {
        const content = readFileSync(path.join(workflowsDir, fileName), 'utf8');
        expect(content, `Workflow con vsce publish no autorizado: ${fileName}`).not.toContain(
          'vsce publish',
        );
      }
    }
  });
});
