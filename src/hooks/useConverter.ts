import { useCallback, useEffect, useRef, useState } from 'react';
import {
  cancelConversion,
  pickFolder,
  pickOutputFolder,
  pickPhotos,
  revealInFolder,
  scanInputs,
  startConversion,
  subscribeDragDrop,
  type BatchSummary,
  type OutputMode,
} from '../lib/tauri';
import {
  applyEvent,
  clampQuality,
  countPhotos,
  errorMessage,
  loadSettings,
  mergeScannedPhotos,
  resetForBatch,
  saveSettings,
  type ConverterSettings,
  type QueuePhoto,
} from './converterState';

export function useConverter() {
  const [items, setItems] = useState<QueuePhoto[]>([]);
  const [settings, setSettings] = useState<ConverterSettings>(loadSettings);
  const [isScanning, setIsScanning] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<BatchSummary | null>(null);
  const itemsRef = useRef<QueuePhoto[]>([]);
  const busyRef = useRef(false);
  const nextIdRef = useRef(1);

  const updateItems = useCallback((fn: (prev: QueuePhoto[]) => QueuePhoto[]) => {
    const next = fn(itemsRef.current);
    itemsRef.current = next;
    setItems(next);
  }, []);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const addPaths = useCallback(
    async (paths: string[]) => {
      if (!paths.length || busyRef.current) return;
      setIsScanning(true);
      setError(null);
      setNotice(null);
      try {
        const res = await scanInputs(paths);
        const merged = mergeScannedPhotos(itemsRef.current, res.items, res.skippedCount, () =>
          String(nextIdRef.current++),
        );
        updateItems(() => merged.items);
        setNotice(merged.notice);
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setIsScanning(false);
      }
    },
    [updateItems],
  );

  useEffect(() => {
    let active = true;
    let unlisten: (() => void) | undefined;
    void subscribeDragDrop({
      onHoverChange: (hovering) => {
        if (active && (!hovering || !busyRef.current)) setIsDragging(hovering);
      },
      onDrop: (paths) => {
        if (active) void addPaths(paths);
      },
    })
      .then((fn) => {
        if (active) unlisten = fn;
        else fn();
      })
      .catch((err) => {
        if (active) setError(errorMessage(err));
      });
    return () => {
      active = false;
      unlisten?.();
    };
  }, [addPaths]);

  const runBatch = useCallback(
    async (targets: QueuePhoto[]) => {
      if (!targets.length || busyRef.current) return;
      if (settings.outputMode === 'customFolder' && !settings.customOutputDir) {
        setError('Choose a destination folder first.');
        return;
      }
      busyRef.current = true;
      setIsConverting(true);
      setIsCancelling(false);
      setError(null);
      setNotice(null);
      setSummary(null);
      const ids = new Set(targets.map((t) => t.id));
      updateItems((prev) => resetForBatch(prev, ids));
      try {
        const res = await startConversion(
          {
            items: targets.map(({ id, sourcePath, relativeDir }) => ({
              id,
              sourcePath,
              relativeDir,
            })),
            ...settings,
          },
          (event) => updateItems((prev) => applyEvent(prev, event)),
        );
        setSummary(res);
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        busyRef.current = false;
        setIsConverting(false);
        setIsCancelling(false);
      }
    },
    [settings, updateItems],
  );

  const runSafe = useCallback(async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  const cancel = useCallback(async () => {
    if (!busyRef.current) return;
    setIsCancelling(true);
    try {
      await cancelConversion();
    } catch (err) {
      setError(errorMessage(err));
      setIsCancelling(false);
    }
  }, []);

  return {
    items,
    settings,
    isScanning,
    isConverting,
    isCancelling,
    isDragging,
    notice,
    error,
    summary,
    ...countPhotos(items),
    addPaths,
    addPhotos: () => runSafe(async () => addPaths(await pickPhotos())),
    addFolder: () => runSafe(async () => addPaths(await pickFolder())),
    chooseOutputFolder: () =>
      runSafe(async () => {
        const dir = await pickOutputFolder();
        if (dir) setSettings((p) => ({ ...p, outputMode: 'customFolder', customOutputDir: dir }));
      }),
    setQuality: (q: number) => setSettings((p) => ({ ...p, quality: clampQuality(q) })),
    setOutputMode: (outputMode: OutputMode) => setSettings((p) => ({ ...p, outputMode })),
    removeItem: (id: string) => {
      if (busyRef.current) return;
      updateItems((p) => p.filter((it) => it.id !== id));
      setSummary(null);
    },
    clearQueue: () => {
      if (busyRef.current) return;
      updateItems(() => []);
      setNotice(null);
      setError(null);
      setSummary(null);
    },
    convert: () => {
      const pending = itemsRef.current.filter((it) => it.status !== 'saved');
      return runBatch(pending.length ? pending : itemsRef.current);
    },
    retryFailed: () =>
      runBatch(
        itemsRef.current.filter((it) => it.status === 'failed' || it.status === 'cancelled'),
      ),
    cancel,
    revealPhoto: (path: string) => runSafe(() => revealInFolder(path)),
  };
}
