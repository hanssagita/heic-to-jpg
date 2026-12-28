import '@testing-library/jest-dom/vitest';
import { randomFillSync } from 'node:crypto';
import { clearMocks } from '@tauri-apps/api/mocks';
import { afterEach, beforeAll } from 'vitest';

beforeAll(() => {
  Object.defineProperty(window, 'crypto', {
    value: {
      getRandomValues: <T extends ArrayBufferView>(buffer: T): T => {
        randomFillSync(new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength));
        return buffer;
      },
    },
    configurable: true,
  });
});

afterEach(() => {
  clearMocks();
});
