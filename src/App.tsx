import { DropZone } from './components/DropZone';
import { SettingsBar } from './components/SettingsBar';
import { useConverter } from './hooks/useConverter';

export function App() {
  const converter = useConverter();
  const hasItems = converter.items.length > 0;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-rule">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-6">
          <h1 className="text-lg">HEIC to JPG</h1>
          <p className="text-sm text-muted">Works offline</p>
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

        {hasItems && (
          <p role="status" className="num text-sm font-medium text-ink">
            {converter.items.length} photo{converter.items.length === 1 ? '' : 's'} ready
          </p>
        )}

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
    </div>
  );
}
