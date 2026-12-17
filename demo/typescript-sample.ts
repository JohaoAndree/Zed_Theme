/** Synthetic TypeScript sample for Zed Carbon Theme visual inspection. */

export enum SurfaceElevation {
  Frame = 0,
  Focus = 1,
  Elevated = 2,
}

export interface SamplePaletteEntry<TValue> {
  readonly tokenName: string;
  readonly value: TValue;
}

/** @deprecated Use `formatPaletteSummary` for semantic strikethrough inspection. */
export function legacyFormatEntry(entryName: string): string {
  return `legacy:${entryName}`;
}

export class PaletteInspector<TValue extends string | number> {
  private readonly defaultPrefix: string = 'carbon';

  public formatPaletteSummary(
    entry: SamplePaletteEntry<TValue>,
    elevation: SurfaceElevation,
  ): string {
    // Repeated identifier `selectedEntry` to test selection, selectionHighlight border, and Find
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
