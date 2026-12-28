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
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-white">HEIC to JPG</h1>
          <p className="mt-2 text-sm text-slate-400">
            Offline Windows HEIC to JPG Converter — Setup Shell
          </p>
        </div>

        <button
          type="button"
          onClick={handleCheckHealth}
          disabled={loading}
          className="w-full cursor-pointer rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Checking...' : 'Check Backend Connection'}
        </button>

        {health && (
          <div
            role="status"
            className="mt-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
          >
            Connected — <span className="font-medium">{health.appName}</span> v{health.version} (
            {health.targetOs})
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            {error}
          </div>
        )}
      </div>
    </main>
  );
}
