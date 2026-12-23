/**
 * Borde de I/O CLI para codificar y escribir el icono PNG determinista de la extension.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import {
  BASE_SEMANTIC_PALETTE,
  type SemanticPalette,
} from '../palette/semantic-palette.js';
import { renderExtensionIcon, type IconRaster } from '../theme/extension-icon.js';

/** Ruta relativa canonica del icono PNG generado para el Marketplace. */
export const ICON_OUTPUT_RELATIVE_PATH = 'images/icon.png';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PNG_IHDR_SIZE = 13;
const PNG_RGB_CHANNELS = 3;
const PNG_BIT_DEPTH = 8;
const PNG_COLOR_TYPE_RGB = 2;
const PNG_FILTER_NONE = 0;
const PNG_CHUNK_TYPE_BYTES = 4;
const PNG_UINT32_BYTES = 4;
const CRC32_POLYNOMIAL = 0xedb88320;
const CRC32_INITIAL = 0xffffffff;
const CRC32_TABLE_SIZE = 256;

const CRC32_TABLE = buildCrc32Table();

/** Opciones de escritura segura para el generador del icono PNG. */
export interface WriteIconFileOptions {
  readonly baseDir: string;
  readonly relativeOutputPath: string;
  readonly palette?: SemanticPalette;
}

function buildCrc32Table(): Uint32Array {
  const table = new Uint32Array(CRC32_TABLE_SIZE);
  for (let byte = 0; byte < CRC32_TABLE_SIZE; byte += 1) {
    let value = byte;
    for (let bit = 0; bit < 8; bit += 1) {
      value = (value & 1) === 1 ? (value >>> 1) ^ CRC32_POLYNOMIAL : value >>> 1;
    }
    table[byte] = value >>> 0;
  }
  return table;
}

function computeCrc32(buffer: Buffer): number {
  let crc = CRC32_INITIAL;
  for (const byte of buffer) {
    const tableEntry = CRC32_TABLE[(crc ^ byte) & 0xff] ?? 0;
    crc = (crc >>> 8) ^ tableEntry;
  }
  return (crc ^ CRC32_INITIAL) >>> 0;
}

function createPngChunk(chunkType: string, payload: Buffer): Buffer {
  const typeAndPayload = Buffer.alloc(PNG_CHUNK_TYPE_BYTES + payload.length);
  typeAndPayload.write(chunkType, 0, PNG_CHUNK_TYPE_BYTES, 'ascii');
  payload.copy(typeAndPayload, PNG_CHUNK_TYPE_BYTES);

  const lengthBuffer = Buffer.alloc(PNG_UINT32_BYTES);
  lengthBuffer.writeUInt32BE(payload.length, 0);

  const crcBuffer = Buffer.alloc(PNG_UINT32_BYTES);
  crcBuffer.writeUInt32BE(computeCrc32(typeAndPayload), 0);

  return Buffer.concat([lengthBuffer, typeAndPayload, crcBuffer]);
}

function validateRaster(raster: IconRaster): void {
  if (!Number.isInteger(raster.width) || raster.width <= 0) {
    throw new Error(`El ancho del raster debe ser un entero positivo: ${String(raster.width)}.`);
  }
  if (!Number.isInteger(raster.height) || raster.height <= 0) {
    throw new Error(`El alto del raster debe ser un entero positivo: ${String(raster.height)}.`);
  }
  const expectedLength = raster.width * raster.height * PNG_RGB_CHANNELS;
  if (raster.pixels.length !== expectedLength) {
    throw new Error(
      `Longitud de pixeles invalida: se esperaban ${String(expectedLength)} bytes y se recibieron ${String(raster.pixels.length)}.`,
    );
  }
}

function buildFilteredScanlines(raster: IconRaster): Buffer {
  const rowByteLength = raster.width * PNG_RGB_CHANNELS;
  const stride = 1 + rowByteLength;
  const rawScanlines = Buffer.alloc(raster.height * stride);

  for (let row = 0; row < raster.height; row += 1) {
    const destOffset = row * stride;
    rawScanlines[destOffset] = PNG_FILTER_NONE;
    const srcStart = row * rowByteLength;
    rawScanlines.set(raster.pixels.subarray(srcStart, srcStart + rowByteLength), destOffset + 1);
  }

  return rawScanlines;
}

/** Codifica un raster RGB de 8 bits en un buffer PNG determinista sin metadatos variables. */
export function encodePngRgb(raster: IconRaster): Buffer {
  validateRaster(raster);

  const ihdrPayload = Buffer.alloc(PNG_IHDR_SIZE);
  ihdrPayload.writeUInt32BE(raster.width, 0);
  ihdrPayload.writeUInt32BE(raster.height, 4);
  ihdrPayload[8] = PNG_BIT_DEPTH;
  ihdrPayload[9] = PNG_COLOR_TYPE_RGB;
  ihdrPayload[10] = 0;
  ihdrPayload[11] = 0;
  ihdrPayload[12] = 0;

  const compressedScanlines = deflateSync(buildFilteredScanlines(raster), { level: 9 });

  return Buffer.concat([
    PNG_SIGNATURE,
    createPngChunk('IHDR', ihdrPayload),
    createPngChunk('IDAT', compressedScanlines),
    createPngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function resolveSafeIconTargetPath(baseDir: string, relativeOutputPath: string): string {
  const trimmedPath = relativeOutputPath.trim();
  if (trimmedPath.length === 0) {
    throw new Error('La ruta de salida relativa del icono no puede estar vacia.');
  }
  if (path.isAbsolute(trimmedPath)) {
    throw new Error(
      `La ruta de salida del icono debe ser relativa al directorio base: "${relativeOutputPath}".`,
    );
  }
  if (path.extname(trimmedPath) !== '.png') {
    throw new Error(
      `La ruta de salida del icono debe tener extension .png: "${relativeOutputPath}".`,
    );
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
      `Ruta de salida del icono fuera del directorio base permitido: "${relativeOutputPath}".`,
    );
  }

  return resolvedTarget;
}

/** Renderiza y escribe de forma segura el icono PNG de la extension dentro de baseDir. */
export function writeExtensionIconFile(options: WriteIconFileOptions): Buffer {
  const resolvedTarget = resolveSafeIconTargetPath(options.baseDir, options.relativeOutputPath);
  const palette = options.palette ?? BASE_SEMANTIC_PALETTE;
  const pngBuffer = encodePngRgb(renderExtensionIcon(palette));

  mkdirSync(path.dirname(resolvedTarget), { recursive: true });
  writeFileSync(resolvedTarget, pngBuffer);

  return pngBuffer;
}

function isExecutedAsMainModule(): boolean {
  const entryScriptPath = process.argv[1];
  if (!entryScriptPath) {
    return false;
  }
  return path.resolve(entryScriptPath) === path.resolve(fileURLToPath(import.meta.url));
}

if (isExecutedAsMainModule()) {
  writeExtensionIconFile({
    baseDir: process.cwd(),
    relativeOutputPath: ICON_OUTPUT_RELATIVE_PATH,
  });
}
