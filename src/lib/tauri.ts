import { invoke } from '@tauri-apps/api/core';

export interface HealthStatus {
  appName: string;
  version: string;
  targetOs: string;
  status: string;
}

export async function checkBackendHealth(): Promise<HealthStatus> {
  try {
    return await invoke<HealthStatus>('health_check');
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Backend health check failed: ${message}`, { cause: err });
  }
}
