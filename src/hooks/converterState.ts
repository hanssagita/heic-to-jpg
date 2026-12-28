import type { ConversionEvent, OutputMode, ScannedPhoto } from '../lib/tauri';

export type PhotoStatus = 'ready' | 'converting' | 'saved' | 'failed' | 'cancelled';

export interface QueuePhoto {
  id: string;
  sourcePath: string;
  fileName: string;
  sizeBytes: number;
  relativeDir: string;
  status: PhotoStatus;
  outputPath?: string;
  outputSizeBytes?: number;
  error?: string;
}

export interface ConverterSettings {
  quality: number;
  outputMode: OutputMode;
  customOutputDir: string | null;
}

const STORAGE_KEY = 'heic_to_jpg_settings_v1';
const DEFAULTS: ConverterSettings = {
  quality: 92,
  outputMode: 'sameFolder',
  customOutputDir: null,
};

export const clampQuality = (value: number): number =>
  Math.min(100, Math.max(60, Number.isFinite(value) ? Math.round(value) : DEFAULTS.quality));

export function loadSettings(): ConverterSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const p = JSON.parse(raw) as Partial<ConverterSettings>;
    return {
      quality: clampQuality(typeof p.quality === 'number' ? p.quality : DEFAULTS.quality),
      outputMode: p.outputMode === 'customFolder' ? 'customFolder' : 'sameFolder',
      customOutputDir:
        typeof p.customOutputDir === 'string' && p.customOutputDir ? p.customOutputDir : null,
    };
  } catch {
    return DEFAULTS;
  }
}

export function saveSettings(next: ConverterSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

export function applyEvent(list: QueuePhoto[], event: ConversionEvent): QueuePhoto[] {
  if (event.type === 'itemStarted') {
    return list.map((it) =>
      it.id === event.id ? { ...it, status: 'converting', error: undefined } : it,
    );
  }
  if (event.type === 'itemCompleted') {
    return list.map((it) =>
      it.id === event.id
        ? {
            ...it,
            status: 'saved',
            error: undefined,
            outputPath: event.outputPath,
            outputSizeBytes: event.outputSizeBytes,
          }
        : it,
    );
  }
  if (event.type === 'itemFailed') {
    return list.map((it) =>
      it.id === event.id ? { ...it, status: 'failed', error: event.error } : it,
    );
  }
  if (event.type === 'itemCancelled') {
    return list.map((it) => (it.id === event.id ? { ...it, status: 'cancelled' } : it));
  }
  return list;
}

export function mergeScannedPhotos(
  prev: QueuePhoto[],
  scanned: ScannedPhoto[],
  skippedCount: number,
  nextId: () => string,
): { items: QueuePhoto[]; notice: string | null } {
  const seen = new Set(prev.map((it) => it.sourcePath.toLowerCase()));
  const added: QueuePhoto[] = [];
  let dupes = 0;
  for (const photo of scanned) {
    const key = photo.sourcePath.toLowerCase();
    if (seen.has(key)) {
      dupes += 1;
      continue;
    }
    seen.add(key);
    added.push({ ...photo, id: nextId(), status: 'ready' });
  }
  if (added.length === 0) {
    return { items: prev, notice: 'No new HEIC or HEIF photos found.' };
  }
  const parts: string[] = [];
  if (skippedCount > 0) {
    parts.push(`${skippedCount} other file${skippedCount === 1 ? '' : 's'} skipped`);
  }
  if (dupes > 0) {
    parts.push(`${dupes} duplicate${dupes === 1 ? '' : 's'} ignored`);
  }
  return { items: [...prev, ...added], notice: parts.length ? parts.join('. ') : null };
}

export function countPhotos(items: QueuePhoto[]) {
  let savedCount = 0;
  let failedCount = 0;
  let cancelledCount = 0;
  let completedCount = 0;
  for (const it of items) {
    if (it.status === 'saved') savedCount += 1;
    else if (it.status === 'failed') failedCount += 1;
    else if (it.status === 'cancelled') cancelledCount += 1;
    if (it.status === 'saved' || it.status === 'failed' || it.status === 'cancelled') {
      completedCount += 1;
    }
  }
  return { savedCount, failedCount, cancelledCount, completedCount };
}

export const errorMessage = (err: unknown): string =>
  err instanceof Error ? err.message : String(err);

export function resetForBatch(items: QueuePhoto[], targetIds: Set<string>): QueuePhoto[] {
  return items.map((it) =>
    targetIds.has(it.id)
      ? {
          ...it,
          status: 'ready',
          error: undefined,
          outputPath: undefined,
          outputSizeBytes: undefined,
        }
      : it,
  );
}
