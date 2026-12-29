import { FolderPlus, ImagePlus, Upload } from 'lucide-react';

interface DropZoneProps {
  compact: boolean;
  isDragging: boolean;
  isScanning: boolean;
  disabled: boolean;
  onAddPhotos: () => void;
  onAddFolder: () => void;
}

const PRIMARY_BTN =
  'inline-flex h-11 cursor-pointer items-center gap-2 rounded-pill bg-accent px-6 font-medium text-accent-ink transition-[background-color,translate] duration-(--dur-micro) ease-out hover:bg-accent-deep active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60';

const SECONDARY_BTN =
  'inline-flex h-11 cursor-pointer items-center gap-2 rounded-pill border border-rule bg-paper px-5 font-medium text-ink transition-[background-color,translate] duration-(--dur-micro) ease-out hover:bg-paper-3 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60';

export function DropZone({
  compact,
  isDragging,
  isScanning,
  disabled,
  onAddPhotos,
  onAddFolder,
}: DropZoneProps) {
  const busy = disabled || isScanning;
  const surface = isDragging ? 'bg-paper-3 ring-2 ring-accent' : 'bg-paper-2';

  if (compact) {
    return (
      <section
        aria-label="Add more photos"
        className={`flex flex-wrap items-center justify-between gap-3 rounded-card px-5 py-3 transition-[background-color] duration-(--dur-micro) ease-out ${surface}`}
      >
        <div className="flex items-center gap-3">
          <Upload className="size-4 shrink-0 text-accent-deep" aria-hidden="true" />
          <p className="text-sm font-medium text-ink">
            {isScanning ? 'Scanning photos...' : 'Drop more HEIC photos here'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={onAddPhotos} disabled={busy} className={SECONDARY_BTN}>
            <ImagePlus className="size-4 shrink-0" aria-hidden="true" />
            Add photos
          </button>
          <button type="button" onClick={onAddFolder} disabled={busy} className={SECONDARY_BTN}>
            <FolderPlus className="size-4 shrink-0" aria-hidden="true" />
            Add folder
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="drop-title"
      className={`flex flex-col items-center rounded-card px-6 py-10 text-center transition-[background-color] duration-(--dur-micro) ease-out ${surface}`}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-pill bg-accent-soft text-accent-deep">
        <Upload className="size-5" aria-hidden="true" />
      </div>
      <h2 id="drop-title" className="text-2xl text-ink">
        Drop iPhone or iPad photos here
      </h2>
      <p className="mt-2 max-w-prose text-ink-2">
        HEIC and HEIF files. Everything stays on your computer.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={onAddPhotos} disabled={busy} className={PRIMARY_BTN}>
          <ImagePlus className="size-4 shrink-0" aria-hidden="true" />
          {isScanning ? 'Scanning...' : 'Add photos'}
        </button>
        <button type="button" onClick={onAddFolder} disabled={busy} className={SECONDARY_BTN}>
          <FolderPlus className="size-4 shrink-0" aria-hidden="true" />
          Add folder
        </button>
      </div>
    </section>
  );
}
