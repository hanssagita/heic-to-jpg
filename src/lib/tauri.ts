import { Channel, invoke, isTauri } from '@tauri-apps/api/core';
import { getCurrentWebview } from '@tauri-apps/api/webview';
import { open } from '@tauri-apps/plugin-dialog';
import { revealItemInDir } from '@tauri-apps/plugin-opener';

export interface HealthStatus {
  appName: string;
  version: string;
  targetOs: string;
  status: string;
}

export interface ScannedPhoto {
  sourcePath: string;
  fileName: string;
  sizeBytes: number;
  relativeDir: string;
}

export interface ScanResult {
  items: ScannedPhoto[];
  skippedCount: number;
}

export type OutputMode = 'sameFolder' | 'customFolder';

export interface BatchItemInput {
  id: string;
  sourcePath: string;
  relativeDir: string;
}

export interface ConvertRequest {
  items: BatchItemInput[];
  quality: number;
  outputMode: OutputMode;
  customOutputDir: string | null;
}

export type ConversionEvent =
  | { type: 'started'; total: number }
  | { type: 'itemStarted'; id: string }
  | { type: 'itemCompleted'; id: string; outputPath: string; outputSizeBytes: number }
  | { type: 'itemFailed'; id: string; error: string }
  | { type: 'itemCancelled'; id: string }
  | { type: 'finished'; succeeded: number; failed: number; cancelled: number };

export interface BatchSummary {
  succeeded: number;
  failed: number;
  cancelled: number;
}

export interface DragDropHandlers {
  onHoverChange: (hovering: boolean) => void;
  onDrop: (paths: string[]) => void;
}

async function wrap<T>(prefix: string, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`${prefix}: ${message}`, { cause: err });
  }
}

function toPathList(selected: string | string[] | null): string[] {
  if (!selected) return [];
  return Array.isArray(selected) ? selected : [selected];
}

export const checkBackendHealth = (): Promise<HealthStatus> =>
  wrap('Backend health check failed', () => invoke<HealthStatus>('health_check'));

export const scanInputs = (paths: string[]): Promise<ScanResult> =>
  wrap('Could not scan files', () => invoke<ScanResult>('scan_inputs', { paths }));

export const startConversion = (
  request: ConvertRequest,
  onEvent: (event: ConversionEvent) => void,
): Promise<BatchSummary> =>
  wrap('Conversion failed', () =>
    invoke<BatchSummary>('start_conversion', { request, onEvent: new Channel(onEvent) }),
  );

export const cancelConversion = (): Promise<void> =>
  wrap('Could not cancel conversion', () => invoke<void>('cancel_conversion'));

export const pickPhotos = (): Promise<string[]> =>
  wrap('Could not open photo picker', async () =>
    toPathList(
      await open({
        multiple: true,
        filters: [{ name: 'HEIC photos', extensions: ['heic', 'heif', 'HEIC', 'HEIF'] }],
      }),
    ),
  );

export const pickFolder = (): Promise<string[]> =>
  wrap('Could not open folder picker', async () =>
    toPathList(await open({ directory: true, multiple: true, recursive: true })),
  );

export const pickOutputFolder = (): Promise<string | null> =>
  wrap('Could not choose destination folder', async () => {
    const selected = await open({ directory: true, multiple: false });
    return typeof selected === 'string' ? selected : null;
  });

export const revealInFolder = (path: string): Promise<void> =>
  wrap('Could not open folder', () => revealItemInDir(path));

export async function subscribeDragDrop(handlers: DragDropHandlers): Promise<() => void> {
  if (!isTauri()) return () => {};
  return getCurrentWebview().onDragDropEvent((event) => {
    const { type } = event.payload;
    if (type === 'enter' || type === 'over') handlers.onHoverChange(true);
    else if (type === 'leave') handlers.onHoverChange(false);
    else if (type === 'drop') {
      handlers.onHoverChange(false);
      handlers.onDrop(event.payload.paths);
    }
  });
}
