/** Muestra sintetica de TypeScript para inspeccion visual de Zed Carbon Theme. */

export enum SurfaceElevation {
  Frame = 0,
  Focus = 1,
  Elevated = 2,
}

export interface SamplePaletteEntry<TValue> {
  readonly tokenName: string;
  readonly value: TValue;
}

/** @deprecated Usar `formatPaletteSummary` para inspeccionar tachado semantico. */
export function legacyFormatEntry(entryName: string): string {
  return `legacy:${entryName}`;
}

export class PaletteInspector<TValue extends string | number> {
  private readonly defaultPrefix: string = 'carbon';

  public formatPaletteSummary(
    entry: SamplePaletteEntry<TValue>,
    elevation: SurfaceElevation,
  ): string {
    // Identificador repetido selectedEntry para probar seleccion, borde selectionHighlight y busqueda
    const selectedEntry = `${this.defaultPrefix}:${entry.tokenName}`;
    const summaryLine = `${selectedEntry}@level-${elevation}=${String(entry.value)}`;
    return summaryLine.trim();
  }
}

export function runSampleCheck(): string {
  const inspector = new PaletteInspector<number>();
  const sampleEntry: SamplePaletteEntry<number> = { tokenName: 'foreground', value: 100 };
  const legacyHint = legacyFormatEntry(sampleEntry.tokenName);
  return `${inspector.formatPaletteSummary(sampleEntry, SurfaceElevation.Focus)} (${legacyHint})`;
}
