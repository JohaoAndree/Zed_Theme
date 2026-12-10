/**
 * Borde de I/O CLI para compilar y escribir el archivo JSON del tema en disco.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BASE_SEMANTIC_PALETTE,
  type SemanticPalette,
} from '../palette/semantic-palette.js';
import { serializeThemeDocument } from '../theme/json-serializer.js';
import { buildThemeDocument } from '../theme/theme-builder.js';

/** Ruta relativa canonica del artefacto de tema generado. */
export const THEME_OUTPUT_RELATIVE_PATH = 'themes/zed-carbon-color-theme.json';

/** Opciones de escritura segura para el generador del tema. */
export interface WriteThemeFileOptions {
  readonly baseDir: string;
  readonly relativeOutputPath: string;
  readonly palette?: SemanticPalette;
}

function resolveSafeTargetPath(baseDir: string, relativeOutputPath: string): string {
  const trimmedPath = relativeOutputPath.trim();
  if (trimmedPath.length === 0) {
    throw new Error('La ruta de salida relativa no puede estar vacia.');
  }
  if (path.isAbsolute(trimmedPath)) {
    throw new Error(`La ruta de salida debe ser relativa al directorio base: "${relativeOutputPath}".`);
  }
  if (path.extname(trimmedPath) !== '.json') {
    throw new Error(`La ruta de salida debe tener extension .json: "${relativeOutputPath}".`);
  }

  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, trimmedPath);
  const relativeFromBase = path.relative(resolvedBase, resolvedTarget);

  if (
    relativeFromBase.length === 0 ||
    relativeFromBase.startsWith('..') ||
    path.isAbsolute(relativeFromBase)
  ) {
    throw new Error(
      `Ruta de salida fuera del directorio base permitido: "${relativeOutputPath}".`,
    );
  }

  return resolvedTarget;
}

/** Genera y escribe de forma segura el archivo JSON del tema dentro de baseDir. */
export function writeThemeFile(options: WriteThemeFileOptions): string {
  const resolvedTarget = resolveSafeTargetPath(options.baseDir, options.relativeOutputPath);
  const palette = options.palette ?? BASE_SEMANTIC_PALETTE;
  const serialized = serializeThemeDocument(buildThemeDocument(palette));

  mkdirSync(path.dirname(resolvedTarget), { recursive: true });
  writeFileSync(resolvedTarget, serialized, { encoding: 'utf8' });

  return serialized;
}

function isExecutedAsMainModule(): boolean {
  const entryScriptPath = process.argv[1];
  if (!entryScriptPath) {
    return false;
  }
  return path.resolve(entryScriptPath) === path.resolve(fileURLToPath(import.meta.url));
}

if (isExecutedAsMainModule()) {
  writeThemeFile({
    baseDir: process.cwd(),
    relativeOutputPath: THEME_OUTPUT_RELATIVE_PATH,
  });
}
