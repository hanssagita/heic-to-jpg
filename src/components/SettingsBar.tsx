import { FolderOpen } from 'lucide-react';
import type { ConverterSettings } from '../hooks/converterState';
import type { OutputMode } from '../lib/tauri';

interface SettingsBarProps {
  settings: ConverterSettings;
  disabled: boolean;
  onQualityChange: (quality: number) => void;
  onOutputModeChange: (mode: OutputMode) => void;
  onChooseOutputFolder: () => void;
}

const MODE_BASE =
  'inline-flex h-11 cursor-pointer items-center rounded-pill px-4 text-sm font-medium transition-[background-color,color,translate] duration-(--dur-micro) ease-out active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60';

export function SettingsBar({
  settings,
  disabled,
  onQualityChange,
  onOutputModeChange,
  onChooseOutputFolder,
}: SettingsBarProps) {
  const isCustom = settings.outputMode === 'customFolder';

  function handleSelectCustom() {
    if (!settings.customOutputDir) {
      onChooseOutputFolder();
      return;
    }
    onOutputModeChange('customFolder');
  }

  return (
    <section aria-label="Conversion settings" className="rounded-card bg-paper-2 px-5 py-4">
      <div className="flex items-center gap-4">
        <label htmlFor="jpg-quality" className="w-16 shrink-0 text-sm font-medium text-ink">
          Quality
        </label>
        <input
          id="jpg-quality"
          type="range"
          min={60}
          max={100}
          step={1}
          value={settings.quality}
          disabled={disabled}
          onChange={(e) => onQualityChange(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-accent disabled:cursor-not-allowed disabled:opacity-60"
        />
        <output htmlFor="jpg-quality" className="num w-11 shrink-0 text-right text-sm text-ink">
          {settings.quality}%
        </output>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-rule pt-4">
        <span id="save-to-label" className="w-16 shrink-0 text-sm font-medium text-ink">
          Save to
        </span>
        <div
          role="group"
          aria-labelledby="save-to-label"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={!isCustom}
            disabled={disabled}
            onClick={() => onOutputModeChange('sameFolder')}
            className={`${MODE_BASE} ${!isCustom ? 'bg-paper-3 text-ink' : 'text-ink-2 hover:bg-paper-3'}`}
          >
            Same folder as originals
          </button>
          <button
            type="button"
            aria-pressed={isCustom}
            disabled={disabled}
            onClick={handleSelectCustom}
            className={`${MODE_BASE} ${isCustom ? 'bg-paper-3 text-ink' : 'text-ink-2 hover:bg-paper-3'}`}
          >
            Choose folder
          </button>
        </div>

        {isCustom && (
          <div className="flex w-full items-center justify-between gap-3 pt-1">
            <p className="min-w-0 wrap-break-word text-sm text-ink-2">
              {settings.customOutputDir ?? 'No folder chosen yet'}
            </p>
            <button
              type="button"
              disabled={disabled}
              onClick={onChooseOutputFolder}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-pill border border-rule bg-paper px-4 text-sm font-medium text-ink transition-[background-color,translate] duration-(--dur-micro) ease-out hover:bg-paper-3 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FolderOpen className="size-4 shrink-0" aria-hidden="true" />
              Browse
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
