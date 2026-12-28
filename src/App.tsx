import { useState } from 'react';
import { checkBackendHealth, type HealthStatus } from './lib/tauri';

export function App() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleCheckHealth() {
    setLoading(true);
    setError(null);

    try {
      const result = await checkBackendHealth();
      setHealth(result);
    } catch (err) {
      setHealth(null);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-rule">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-6">
          <h1 className="text-lg">HEIC to JPG</h1>
          <p className="text-sm text-muted">Works offline</p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        <section aria-labelledby="engine-title" className="rounded-card bg-paper-2 p-10">
          <h2 id="engine-title" className="text-2xl">
            Conversion is not ready yet
          </h2>
          <p className="mt-3 max-w-prose text-ink-2">
            This version is the app shell. Check that the window can reach the converter engine.
          </p>

          <button
            type="button"
            onClick={handleCheckHealth}
            disabled={loading}
            className="mt-6 inline-flex h-11 cursor-pointer items-center rounded-pill bg-accent px-6 font-medium text-accent-ink transition-[background-color,translate] duration-(--dur-micro) ease-out hover:bg-accent-deep active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Checking...' : 'Check Backend Connection'}
          </button>

          {health && (
            <p role="status" className="mt-4 text-success">
              Connected to <span className="font-medium">{health.appName}</span> v{health.version} (
              {health.targetOs})
            </p>
          )}

          {error && (
            <p role="alert" className="mt-4 wrap-break-word text-error">
              {error}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
