import { AlertCircle, Check, FolderOpen, Image, LoaderCircle, X } from 'lucide-react';
import type { PhotoStatus, QueuePhoto } from '../hooks/converterState';

interface QueueListProps {
  items: QueuePhoto[];
  isConverting: boolean;
  onRemove: (id: string) => void;
  onReveal: (path: string) => void;
}

const STATUS_LABEL: Record<PhotoStatus, string> = {
  ready: 'Ready',
  converting: 'Converting',
  saved: 'Saved',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

const STATUS_COLOR: Record<PhotoStatus, string> = {
  ready: 'text-muted',
  converting: 'text-accent-deep',
  saved: 'text-success',
  failed: 'text-error',
  cancelled: 'text-muted',
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(1)} GB`;
}

function StatusIcon({ status }: { status: PhotoStatus }) {
  const base = 'size-4 shrink-0';
  if (status === 'saved') return <Check className={`${base} text-success`} aria-hidden="true" />;
  if (status === 'failed')
    return <AlertCircle className={`${base} text-error`} aria-hidden="true" />;
  if (status === 'converting')
    return <LoaderCircle className={`${base} animate-spin text-accent-deep`} aria-hidden="true" />;
  if (status === 'cancelled') return <X className={`${base} text-muted`} aria-hidden="true" />;
  return <Image className={`${base} text-muted`} aria-hidden="true" />;
}

const ICON_BTN =
  'inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-pill text-ink-2 transition-[background-color,color,translate] duration-(--dur-micro) ease-out hover:bg-paper-3 hover:text-ink active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60';

export function QueueList({ items, isConverting, onRemove, onReveal }: QueueListProps) {
  if (items.length === 0) return null;

  return (
    <section aria-label="Photo queue" className="rounded-card bg-paper-2">
      <ul className="max-h-64 divide-y divide-rule overflow-y-auto px-4">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-3">
            <StatusIcon status={item.status} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{item.fileName}</p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                {item.relativeDir && <span className="truncate">{item.relativeDir}</span>}
                <span className="num">{formatBytes(item.sizeBytes)}</span>
              </div>
              {item.error && (
                <p role="alert" className="mt-1 wrap-break-word text-xs text-error">
                  {item.error}
                </p>
              )}
            </div>
            <span className={`shrink-0 text-xs font-medium ${STATUS_COLOR[item.status]}`}>
              {STATUS_LABEL[item.status]}
            </span>
            {item.status === 'saved' &&
              (() => {
                const outputPath = item.outputPath;
                if (!outputPath) return null;
                return (
                  <button
                    type="button"
                    aria-label={`Show ${item.fileName} in folder`}
                    onClick={() => onReveal(outputPath)}
                    className={ICON_BTN}
                  >
                    <FolderOpen className="size-4" aria-hidden="true" />
                  </button>
                );
              })()}
            {!isConverting && (
              <button
                type="button"
                aria-label={`Remove ${item.fileName}`}
                onClick={() => onRemove(item.id)}
                className={ICON_BTN}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
