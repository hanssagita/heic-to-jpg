import { Channel } from '@tauri-apps/api/core';
import { mockIPC } from '@tauri-apps/api/mocks';
import { describe, expect, it } from 'vitest';
import {
  cancelConversion,
  pickFolder,
  pickOutputFolder,
  pickPhotos,
  revealInFolder,
  scanInputs,
  startConversion,
  subscribeDragDrop,
  type ConversionEvent,
} from './tauri';

describe('tauri IPC client', () => {
  it('scans inputs, streams conversion events, cancels, and reveals', async () => {
    const calls: string[] = [];
    const seen: ConversionEvent[] = [];
    mockIPC((cmd, args) => {
      calls.push(cmd);
      if (cmd === 'scan_inputs') return { items: [], skippedCount: 2 };
      if (cmd === 'start_conversion') {
        const ch = (args as { onEvent: Channel<ConversionEvent> }).onEvent;
        ch.onmessage({ type: 'started', total: 1 });
        ch.onmessage({ type: 'itemCompleted', id: '1', outputPath: 'a.jpg', outputSizeBytes: 10 });
        return { succeeded: 1, failed: 0, cancelled: 0 };
      }
      return undefined;
    });
    expect(await scanInputs(['a.heic'])).toEqual({ items: [], skippedCount: 2 });
    const req = {
      items: [],
      quality: 92,
      outputMode: 'sameFolder' as const,
      customOutputDir: null,
    };
    expect(await startConversion(req, (e) => seen.push(e))).toEqual({
      succeeded: 1,
      failed: 0,
      cancelled: 0,
    });
    expect(seen).toHaveLength(2);
    await cancelConversion();
    await revealInFolder('a.jpg');
    expect(calls).toEqual([
      'scan_inputs',
      'start_conversion',
      'cancel_conversion',
      'plugin:opener|reveal_item_in_dir',
    ]);
  });

  it('normalizes dialog picker results and wraps errors with cause', async () => {
    mockIPC((cmd, args) => {
      if (cmd === 'plugin:dialog|open') {
        const opts = (args as { options?: { directory?: boolean; multiple?: boolean } }).options;
        if (opts?.directory && !opts.multiple) return 'C:/out';
        if (opts?.directory) return null;
        return 'C:/a.heic';
      }
      throw new Error('boom');
    });
    expect(await pickPhotos()).toEqual(['C:/a.heic']);
    expect(await pickFolder()).toEqual([]);
    expect(await pickOutputFolder()).toBe('C:/out');
    await expect(scanInputs(['bad'])).rejects.toMatchObject({
      message: 'Could not scan files: boom',
      cause: expect.any(Error),
    });
    const unlisten = await subscribeDragDrop({ onHoverChange: () => {}, onDrop: () => {} });
    expect(() => unlisten()).not.toThrow();
  });
});
