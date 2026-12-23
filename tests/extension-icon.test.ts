/**
 * Suite de pruebas para el generador determinista y seguro del icono PNG de ADR-008.
 */

import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import {
  encodePngRgb,
  ICON_OUTPUT_RELATIVE_PATH,
  writeExtensionIconFile,
} from '../src/cli/build-icon.js';
import {
  BASE_SEMANTIC_PALETTE,
  type HexColor,
} from '../src/palette/semantic-palette.js';
import {
  EXTENSION_ICON_SIZE,
  renderExtensionIcon,
  type IconRaster,
} from '../src/theme/extension-icon.js';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PNG_IHDR_LENGTH = 13;
const PNG_BIT_DEPTH_8 = 8;
const PNG_COLOR_TYPE_RGB = 2;
const RGB_CHANNELS = 3;
const PNG_CHUNK_TYPE_OFFSET = 4;
const PNG_CHUNK_PAYLOAD_OFFSET = 8;
const PNG_CHUNK_OVERHEAD = 12;

interface PngChunk {
  readonly chunkType: string;
  readonly payload: Buffer;
  readonly storedCrc: number;
  readonly expectedCrc: number;
}

/** Recorre los chunks PNG y contrasta su CRC con la implementacion independiente de node:zlib. */
function readPngChunks(pngBytes: Buffer): PngChunk[] {
  const chunks: PngChunk[] = [];
  let cursor = PNG_SIGNATURE.length;
  while (cursor < pngBytes.length) {
    const payloadLength = pngBytes.readUInt32BE(cursor);
    const typeStart = cursor + PNG_CHUNK_TYPE_OFFSET;
    const payloadStart = cursor + PNG_CHUNK_PAYLOAD_OFFSET;
    const payloadEnd = payloadStart + payloadLength;
    chunks.push({
      chunkType: pngBytes.toString('ascii', typeStart, payloadStart),
      payload: pngBytes.subarray(payloadStart, payloadEnd),
      storedCrc: pngBytes.readUInt32BE(payloadEnd),
      expectedCrc: crc32(pngBytes.subarray(typeStart, payloadEnd)),
    });
    cursor += PNG_CHUNK_OVERHEAD + payloadLength;
  }
  return chunks;
}

function toRgbTripletKey(color: HexColor): string {
  const red = Number.parseInt(color.slice(1, 3), 16);
  const green = Number.parseInt(color.slice(3, 5), 16);
  const blue = Number.parseInt(color.slice(5, 7), 16);
  return `${String(red)},${String(green)},${String(blue)}`;
}

function collectDistinctRgbTriplets(raster: IconRaster): Set<string> {
  const triplets = new Set<string>();
  for (let offset = 0; offset < raster.pixels.length; offset += RGB_CHANNELS) {
    const red = raster.pixels[offset] ?? 0;
    const green = raster.pixels[offset + 1] ?? 0;
    const blue = raster.pixels[offset + 2] ?? 0;
    triplets.add(`${String(red)},${String(green)},${String(blue)}`);
  }
  return triplets;
}

describe('Generador determinista del icono PNG de la extension', () => {
  it('adr-008:CA-1: renderExtensionIcon y encodePngRgb producen PNG 256x256 RGB determinista igual a images/icon.png', () => {
    const firstRaster = renderExtensionIcon(BASE_SEMANTIC_PALETTE);
    const secondRaster = renderExtensionIcon(BASE_SEMANTIC_PALETTE);

    expect(firstRaster.width).toBe(EXTENSION_ICON_SIZE);
    expect(firstRaster.height).toBe(EXTENSION_ICON_SIZE);
    expect(firstRaster.pixels.length).toBe(EXTENSION_ICON_SIZE * EXTENSION_ICON_SIZE * RGB_CHANNELS);
    expect(Buffer.from(firstRaster.pixels).equals(Buffer.from(secondRaster.pixels))).toBe(true);

    const distinctColors = collectDistinctRgbTriplets(firstRaster);
    const expectedPaletteColors: readonly HexColor[] = [
      BASE_SEMANTIC_PALETTE.surfaces.level0Frame,
      BASE_SEMANTIC_PALETTE.surfaces.level1Focus,
      BASE_SEMANTIC_PALETTE.neutrals.borderStrong,
      BASE_SEMANTIC_PALETTE.accents.vividYellow,
      BASE_SEMANTIC_PALETTE.accents.warmGold,
      BASE_SEMANTIC_PALETTE.accents.iceCyan,
    ];
    for (const color of expectedPaletteColors) {
      expect(distinctColors.has(toRgbTripletKey(color)), `Falta color ${color} en raster`).toBe(
        true,
      );
    }

    const firstPng = encodePngRgb(firstRaster);
    const secondPng = encodePngRgb(secondRaster);
    expect(firstPng.equals(secondPng)).toBe(true);

    expect(firstPng.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
    expect(firstPng.readUInt32BE(8)).toBe(PNG_IHDR_LENGTH);
    expect(firstPng.toString('ascii', 12, 16)).toBe('IHDR');
    expect(firstPng.readUInt32BE(16)).toBe(EXTENSION_ICON_SIZE);
    expect(firstPng.readUInt32BE(20)).toBe(EXTENSION_ICON_SIZE);
    expect(firstPng[24]).toBe(PNG_BIT_DEPTH_8);
    expect(firstPng[25]).toBe(PNG_COLOR_TYPE_RGB);
    expect(firstPng[26]).toBe(0);
    expect(firstPng[27]).toBe(0);
    expect(firstPng[28]).toBe(0);
    expect(firstPng.toString('ascii', firstPng.length - 8, firstPng.length - 4)).toBe('IEND');

    const committedIconPath = path.join(REPO_ROOT, ICON_OUTPUT_RELATIVE_PATH);
    expect(existsSync(committedIconPath)).toBe(true);
    expect(readFileSync(committedIconPath).equals(firstPng)).toBe(true);
  });

  it('adr-008:CA-1: images/icon.png contiene solo IHDR, IDAT e IEND con CRC valido y decodifica al raster original', () => {
    const raster = renderExtensionIcon(BASE_SEMANTIC_PALETTE);
    const chunks = readPngChunks(readFileSync(path.join(REPO_ROOT, ICON_OUTPUT_RELATIVE_PATH)));

    expect(chunks.map((chunk) => chunk.chunkType)).toEqual(['IHDR', 'IDAT', 'IEND']);
    for (const chunk of chunks) {
      expect(chunk.storedCrc, `CRC invalido en ${chunk.chunkType}`).toBe(chunk.expectedCrc);
    }

    const scanlines = inflateSync(chunks[1]?.payload ?? Buffer.alloc(0));
    const rowByteLength = raster.width * RGB_CHANNELS;
    const stride = rowByteLength + 1;
    expect(scanlines.length).toBe(raster.height * stride);
    for (let row = 0; row < raster.height; row += 1) {
      const rowStart = row * stride;
      const expectedRow = raster.pixels.subarray(row * rowByteLength, (row + 1) * rowByteLength);
      expect(scanlines[rowStart]).toBe(0);
      expect(scanlines.subarray(rowStart + 1, rowStart + stride).equals(expectedRow)).toBe(true);
    }
  });

  it('adr-008:CA-1: encodePngRgb rechaza dimensiones no positivas y longitudes de pixeles incoherentes', () => {
    const invalidRasters: readonly IconRaster[] = [
      { width: 0, height: 1, pixels: new Uint8Array(0) },
      { width: 1, height: -1, pixels: new Uint8Array(RGB_CHANNELS) },
      { width: 1.5, height: 2, pixels: new Uint8Array(RGB_CHANNELS * RGB_CHANNELS) },
      { width: 1, height: 1, pixels: new Uint8Array(RGB_CHANNELS + 1) },
    ];

    for (const invalidRaster of invalidRasters) {
      expect(() => encodePngRgb(invalidRaster)).toThrow(/raster|pixeles/);
    }
  });

  it('adr-008:CA-SEC-3: writeExtensionIconFile rechaza rutas invalidas, traversal y extensiones no png sin escribir en disco', () => {
    const tempRootDir = mkdtempSync(path.join(os.tmpdir(), 'zed-carbon-icon-audit-'));
    const baseDir = path.join(tempRootDir, 'base');
    const rejectedPaths = [
      '',
      '   ',
      '../escape.png',
      'images/../../escape.png',
      path.join(tempRootDir, 'absolute.png'),
      'images/icon.svg',
      'images/icon.jpg',
    ];

    try {
      for (const relativeOutputPath of rejectedPaths) {
        expect(() => writeExtensionIconFile({ baseDir, relativeOutputPath })).toThrow(Error);
      }
      expect(existsSync(baseDir)).toBe(false);
      expect(readdirSync(tempRootDir)).toEqual([]);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  });
});
