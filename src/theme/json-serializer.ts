/**
 * Serializador canonico y determinista para el documento de tema JSON.
 */

import type { ThemeDocument } from './theme-document.js';

/** Serializa un ThemeDocument a JSON UTF-8 con indentacion de 2 espacios y fin de linea LF. */
export function serializeThemeDocument(document: ThemeDocument): string {
  const normalizedJson = JSON.stringify(document, null, 2).replace(/\r\n/g, '\n');
  return `${normalizedJson}\n`;
}
