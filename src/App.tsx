import { useRef, useState } from 'react';
import { AboutDialog } from './components/AboutDialog';
import { ActionBar } from './components/ActionBar';
import { DropZone } from './components/DropZone';
import { QueueList } from './components/QueueList';
import { SettingsBar } from './components/SettingsBar';
import { useConverter } from './hooks/useConverter';

export function App() {
  const converter = useConverter();
  const [aboutOpen, setAboutOpen] = useState(false);
  const aboutBtnRef = useRef<HTMLButtonElement>(null);
  const hasItems = converter.items.length > 0;
  const firstSavedPath =
    converter.items.find((it) => it.status === 'saved' && it.outputPath)?.outputPath ?? null;

  function closeAbout() {
    setAboutOpen(false);
    aboutBtnRef.current?.focus();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-rule">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <img src="/app-icon.svg" alt="" aria-hidden="true" className="size-7 shrink-0" />
            <h1 className="text-lg">HEIC to JPG</h1>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-sm text-muted">Works offline</p>
            <button
              ref={aboutBtnRef}
              type="button"
              onClick={() => setAboutOpen(true)}
              className="inline-flex h-11 cursor-pointer items-center rounded-pill px-3 text-sm font-medium text-ink-2 transition-[background-color,color,translate] duration-(--dur-micro) ease-out hover:bg-paper-2 hover:text-ink active:translate-y-px"
            >
              About
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-6 py-6">
        <DropZone
          compact={hasItems}
          isDragging={converter.isDragging}
          isScanning={converter.isScanning}
          disabled={converter.isConverting}
          onAddPhotos={() => void converter.addPhotos()}
          onAddFolder={() => void converter.addFolder()}
        />

        <SettingsBar
          settings={converter.settings}
          disabled={converter.isConverting}
          onQualityChange={converter.setQuality}
          onOutputModeChange={converter.setOutputMode}
          onChooseOutputFolder={() => void converter.chooseOutputFolder()}
        />

        <QueueList
          items={converter.items}
          isConverting={converter.isConverting}
          onRemove={converter.removeItem}
          onReveal={(path) => void converter.revealPhoto(path)}
        />

        <ActionBar
          total={converter.items.length}
          completedCount={converter.completedCount}
          savedCount={converter.savedCount}
          failedCount={converter.failedCount}
          cancelledCount={converter.cancelledCount}
          isConverting={converter.isConverting}
          isCancelling={converter.isCancelling}
          isScanning={converter.isScanning}
          summary={converter.summary}
          firstSavedPath={firstSavedPath}
          onConvert={() => void converter.convert()}
          onCancel={() => void converter.cancel()}
          onRetryFailed={() => void converter.retryFailed()}
          onClear={converter.clearQueue}
          onReveal={(path) => void converter.revealPhoto(path)}
        />

        {converter.notice && (
          <p role="status" className="text-sm text-ink-2">
            {converter.notice}
          </p>
        )}

        {converter.error && (
          <p role="alert" className="wrap-break-word text-sm text-error">
            {converter.error}
          </p>
        )}
      </main>

      <AboutDialog open={aboutOpen} onClose={closeAbout} />
    </div>
  );
}
