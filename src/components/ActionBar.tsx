import { FolderOpen, RotateCcw } from 'lucide-react';
import type { BatchSummary } from '../lib/tauri';

interface ActionBarProps {
  total: number;
  completedCount: number;
  savedCount: number;
  failedCount: number;
  cancelledCount: number;
  isConverting: boolean;
  isCancelling: boolean;
  isScanning: boolean;
  summary: BatchSummary | null;
  firstSavedPath: string | null;
  onConvert: () => void;
  onCancel: () => void;
  onRetryFailed: () => void;
  onClear: () => void;
  onReveal: (path: string) => void;
}

const PRIMARY_BTN =
  'inline-flex h-11 cursor-pointer items-center gap-2 rounded-pill bg-accent px-6 font-medium text-accent-ink transition-[background-color,translate] duration-(--dur-micro) ease-out hover:bg-accent-deep active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60';

const SECONDARY_BTN =
  'inline-flex h-11 cursor-pointer items-center gap-2 rounded-pill border border-rule bg-paper px-5 font-medium text-ink transition-[background-color,translate] duration-(--dur-micro) ease-out hover:bg-paper-3 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60';

function summaryText(summary: BatchSummary): string {
  const parts = [`${summary.succeeded} photo${summary.succeeded === 1 ? '' : 's'} saved as JPG`];
  if (summary.failed > 0) parts.push(`${summary.failed} failed`);
  if (summary.cancelled > 0) parts.push(`${summary.cancelled} cancelled`);
  return parts.join(', ');
}

export function ActionBar(props: ActionBarProps) {
  if (props.total === 0) return null;
  const ratio = Math.min(1, props.completedCount / props.total);
  const hasRetry = props.failedCount > 0 || props.cancelledCount > 0;
  const retryLabel = props.failedCount > 0 ? 'Retry failed' : 'Retry cancelled';
  const statusLine = props.isConverting
    ? `Converting ${props.completedCount} of ${props.total} photo${props.total === 1 ? '' : 's'}`
    : props.summary
      ? summaryText(props.summary)
      : `${props.total} photo${props.total === 1 ? '' : 's'} ready`;

  const { firstSavedPath } = props;
  return (
    <section aria-label="Conversion actions" className="flex flex-col gap-3 pt-1">
      {props.isConverting && (
        <div
          role="progressbar"
          aria-label="Conversion progress"
          aria-valuenow={props.completedCount}
          aria-valuemin={0}
          aria-valuemax={props.total}
          className="h-2 w-full overflow-hidden rounded-pill bg-paper-3"
        >
          <div
            className="h-full w-full origin-left rounded-pill bg-accent transition-transform duration-(--dur-short) ease-out"
            style={{ transform: `scaleX(${ratio})` }}
          />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="num text-sm font-medium text-ink-2">
          {statusLine}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {props.isConverting ? (
            <button
              type="button"
              disabled={props.isCancelling}
              onClick={props.onCancel}
              className={SECONDARY_BTN}
            >
              {props.isCancelling ? 'Cancelling...' : 'Cancel'}
            </button>
          ) : (
            <>
              {firstSavedPath && (
                <button
                  type="button"
                  onClick={() => props.onReveal(firstSavedPath)}
                  className={SECONDARY_BTN}
                >
                  <FolderOpen className="size-4 shrink-0" aria-hidden="true" />
                  Show in folder
                </button>
              )}
              <button
                type="button"
                disabled={props.isScanning}
                onClick={props.onClear}
                className={SECONDARY_BTN}
              >
                Clear
              </button>
              {hasRetry && (
                <button
                  type="button"
                  disabled={props.isScanning}
                  onClick={props.onRetryFailed}
                  className={SECONDARY_BTN}
                >
                  <RotateCcw className="size-4 shrink-0" aria-hidden="true" />
                  {retryLabel}
                </button>
              )}
              <button
                type="button"
                disabled={props.isScanning}
                onClick={props.onConvert}
                className={PRIMARY_BTN}
              >
                {props.savedCount === props.total ? 'Convert again' : 'Convert'}
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
