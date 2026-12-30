import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface AboutDialogProps {
  open: boolean;
  onClose: () => void;
}

export function AboutDialog({ open, onClose }: AboutDialogProps) {
  const xRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (event.key === 'Tab') {
        const first = xRef.current;
        const last = closeRef.current;
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-(--z-modal) flex items-center justify-center bg-ink/30 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCloseRef.current();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-card bg-paper p-6 shadow-lift"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/app-icon.svg" alt="" aria-hidden="true" className="size-10 shrink-0" />
            <div>
              <h2 id="about-title" className="text-xl text-ink">
                About HEIC to JPG
              </h2>
              <p className="num mt-1 text-sm text-muted">Version 1.0.0</p>
            </div>
          </div>
          <button
            ref={xRef}
            type="button"
            aria-label="Close about dialog"
            onClick={onClose}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-pill text-ink-2 transition-[background-color,color,translate] duration-(--dur-micro) ease-out hover:bg-paper-2 hover:text-ink active:translate-y-px"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm text-ink-2">
          Converts iPhone and iPad photos to JPG directly on your computer. Nothing is uploaded.
        </p>

        <div className="mt-5 border-t border-rule pt-4">
          <h3 className="text-sm font-medium text-ink">Open source licenses</h3>
          <p className="mt-2 text-sm text-ink-2">
            libheif (heif.dll / libheif.dylib) and libde265 (libde265.dll / libde265.dylib) are
            dynamically linked as separate replaceable libraries under LGPL 3.0 or later. Unmodified
            source code is available from the upstream projects or on written request for three
            years after distribution, as listed in LICENSES.md included with this app.
          </p>
          <p className="mt-2 text-sm text-muted">
            Also built with Tauri, React, jpeg encoder, img parts, rayon, walkdir, lucide, Schibsted
            Grotesk, and Instrument Sans.
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-11 cursor-pointer items-center rounded-pill border border-rule bg-paper px-5 text-sm font-medium text-ink transition-[background-color,translate] duration-(--dur-micro) ease-out hover:bg-paper-2 active:translate-y-px"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
