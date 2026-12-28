import { act, renderHook } from '@testing-library/react';
import type { Channel } from '@tauri-apps/api/core';
import { mockIPC } from '@tauri-apps/api/mocks';
import { beforeEach, describe, expect, it } from 'vitest';
import type { BatchSummary, ConversionEvent, ConvertRequest } from '../lib/tauri';
import { applyEvent, clampQuality } from './converterState';
import { useConverter } from './useConverter';

describe('useConverter', () => {
  beforeEach(() => window.localStorage.clear());

  it('restores settings safely, clamps quality, and rejects missing custom folder', async () => {
    expect([clampQuality(40), clampQuality(120), clampQuality(NaN)]).toEqual([60, 100, 92]);
    window.localStorage.setItem(
      'heic_to_jpg_settings_v1',
      '{"quality":null,"outputMode":"customFolder"}',
    );
    mockIPC(() => ({
      items: [{ sourcePath: 'C:/a.heic', fileName: 'a.heic', sizeBytes: 1, relativeDir: '' }],
      skippedCount: 0,
    }));
    const { result } = renderHook(() => useConverter());
    expect(result.current.settings).toEqual({
      quality: 92,
      outputMode: 'customFolder',
      customOutputDir: null,
    });
    await act(async () => result.current.addPaths(['C:/a.heic']));
    await act(async () => result.current.convert());
    expect(result.current.error).toBe('Choose a destination folder first.');
    act(() => result.current.setQuality(80));
    expect(JSON.parse(window.localStorage.getItem('heic_to_jpg_settings_v1') ?? '{}').quality).toBe(
      80,
    );
  });

  it('dedupes paths, streams progress, retries failed, removes, and cancels', async () => {
    let run = 0;
    let cancelled = false;
    let finishDeferred: ((value: BatchSummary) => void) | undefined;
    mockIPC((cmd, args) => {
      if (cmd === 'scan_inputs') {
        return {
          items: [
            { sourcePath: 'C:/IMG_1.HEIC', fileName: 'IMG_1.HEIC', sizeBytes: 10, relativeDir: '' },
            { sourcePath: 'C:/img_1.heic', fileName: 'img_1.heic', sizeBytes: 10, relativeDir: '' },
            { sourcePath: 'C:/IMG_2.HEIC', fileName: 'IMG_2.HEIC', sizeBytes: 20, relativeDir: '' },
          ],
          skippedCount: 1,
        };
      }
      if (cmd === 'start_conversion') {
        run += 1;
        const { request, onEvent } = args as {
          request: ConvertRequest;
          onEvent: Channel<ConversionEvent>;
        };
        if (run === 3) {
          return new Promise<BatchSummary>((resolve) => {
            finishDeferred = resolve;
          });
        }
        for (const it of request.items) {
          onEvent.onmessage({ type: 'itemStarted', id: it.id });
          if (run === 1 && it.id === '2')
            onEvent.onmessage({ type: 'itemFailed', id: it.id, error: 'bad' });
          else
            onEvent.onmessage({
              type: 'itemCompleted',
              id: it.id,
              outputPath: `${it.id}.jpg`,
              outputSizeBytes: 5,
            });
        }
        return run === 1
          ? { succeeded: 1, failed: 1, cancelled: 0 }
          : { succeeded: 1, failed: 0, cancelled: 0 };
      }
      if (cmd === 'cancel_conversion') cancelled = true;
      return undefined;
    });

    const { result } = renderHook(() => useConverter());
    await act(async () => result.current.addPaths(['C:/trip']));
    expect(result.current.items).toHaveLength(2);
    expect(result.current.notice).toBe('1 other file skipped. 1 duplicate ignored');
    await act(async () => result.current.convert());
    expect([result.current.savedCount, result.current.failedCount]).toEqual([1, 1]);
    await act(async () => result.current.retryFailed());
    expect([result.current.savedCount, result.current.failedCount]).toEqual([2, 0]);

    let pendingRun!: Promise<void>;
    act(() => {
      pendingRun = result.current.convert();
    });
    await act(async () => result.current.cancel());
    expect(cancelled).toBe(true);
    await act(async () => {
      finishDeferred?.({ succeeded: 0, failed: 0, cancelled: 2 });
      await pendingRun;
    });
    act(() => result.current.removeItem('1'));
    expect(result.current.items).toHaveLength(1);
    expect(result.current.summary).toBeNull();
    const cleared = applyEvent([{ ...result.current.items[0], error: 'old' }], {
      type: 'itemCompleted',
      id: result.current.items[0].id,
      outputPath: 'x.jpg',
      outputSizeBytes: 1,
    });
    expect(cleared[0].error).toBeUndefined();
    expect(result.current.summary).toBeNull();
    const cleared = applyEvent(
      [{ ...result.current.items[0], error: 'old' }],
      { type: 'itemCompleted', id: result.current.items[0].id, outputPath: 'x.jpg', outputSizeBytes: 1 },
    );
    expect(cleared[0].error).toBeUndefined();
    act(() => result.current.clearQueue());
    expect(result.current.items).toHaveLength(0);
  });
});
