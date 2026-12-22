/**
 * Contratos de datos y constantes del documento de tema para VS Code.
 */

import type { HexColor } from '../palette/semantic-palette.js';

/** Esquema JSON oficial de temas de color de VS Code. */
export const VSCODE_THEME_SCHEMA = 'vscode://schemas/color-theme';

/** Nombre visible del tema en el selector de VS Code. */
export const THEME_DISPLAY_NAME = 'Zed Carbon Theme';

/** Tipo de tema declarado para VS Code. */
export const THEME_TYPE = 'dark';

/** Mapa inmutable de claves de interfaz Workbench a colores hexadecimales. */
export type WorkbenchColors = Readonly<Record<string, HexColor>>;

/** Configuracion visual de una regla TextMate. */
export interface TokenColorSettings {
  readonly foreground?: HexColor;
  readonly background?: HexColor;
  readonly fontStyle?: string;
}

/** Regla de resaltado sintactico TextMate. */
export interface TokenColorRule {
  readonly name: string;
  readonly scope: string | readonly string[];
  readonly settings: TokenColorSettings;
}

/** Regla detallada de resaltado semantico. */
export interface SemanticTokenRule {
  readonly foreground?: HexColor;
  readonly fontStyle?: string;
  readonly bold?: boolean;
  readonly italic?: boolean;
  readonly underline?: boolean;
  readonly strikethrough?: boolean;
}

/** Mapa inmutable de tokens semanticos a color hexadecimal o regla detallada. */
export type SemanticTokenColors = Readonly<Record<string, HexColor | SemanticTokenRule>>;

/** Estructura raiz del archivo JSON de tema de VS Code. */
export interface ThemeDocument {
  readonly $schema: typeof VSCODE_THEME_SCHEMA;
  readonly name: typeof THEME_DISPLAY_NAME;
  readonly type: typeof THEME_TYPE;
  readonly semanticHighlighting: true;
  readonly colors: WorkbenchColors;
  readonly tokenColors: readonly TokenColorRule[];
  readonly semanticTokenColors: SemanticTokenColors;
}

/**
 * Construye una regla TextMate inmutable omitiendo fontStyle cuando no se especifica.
 */
export function createTokenRule(
  name: string,
  scope: string | readonly string[],
  foreground: HexColor,
  fontStyle?: string,
): TokenColorRule {
  const settings: TokenColorSettings =
    fontStyle !== undefined
      ? Object.freeze({ foreground, fontStyle })
      : Object.freeze({ foreground });

  return Object.freeze({
    name,
    scope: Array.isArray(scope) ? Object.freeze([...scope]) : scope,
    settings,
  });
}
