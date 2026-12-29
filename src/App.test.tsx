import { act, fireEvent, render, screen } from '@testing-library/react';
import type { Channel } from '@tauri-apps/api/core';
import userEvent from '@testing-library/user-event';
import { mockIPC } from '@tauri-apps/api/mocks';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import type { BatchSummary, ConversionEvent, ConvertRequest } from './lib/tauri';

describe('App', () => {
  beforeEach(() => window.localStorage.clear());

  it('renders the empty Hallmark Dose workspace', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'HEIC to JPG' })).toBeInTheDocument();
    expect(screen.getByText('Works offline')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Drop iPhone or iPad photos here' })).toBeVisible();
    expect(
      screen.getByText('HEIC and HEIF files. Everything stays on your computer.'),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Add photos' })).toHaveClass('bg-accent');
    expect(screen.getByRole('button', { name: 'Add folder' })).toBeEnabled();
    expect(screen.getByText('92%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Same folder as originals' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('adds photos, compacts drop zone, and shows skipped notice', async () => {
    const user = userEvent.setup();
    mockIPC((cmd) => {
      if (cmd === 'plugin:dialog|open') return ['C:/trip/IMG_1.HEIC'];
      if (cmd === 'scan_inputs') {
        return {
          items: [
            {
              sourcePath: 'C:/trip/IMG_1.HEIC',
              fileName: 'IMG_1.HEIC',
              sizeBytes: 1200,
              relativeDir: '',
            },
          ],
          skippedCount: 1,
        };
      }
      throw new Error(`Unexpected command: ${cmd}`);
    });

    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Add photos' }));
    expect(await screen.findByText('Drop more HEIC photos here')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add photos' })).not.toHaveClass('bg-accent');
    expect(screen.getByText('1 photo ready')).toBeInTheDocument();
    expect(screen.getByText('1 other file skipped')).toBeInTheDocument();
  });

  it('updates quality and lets user pick a custom destination folder', async () => {
    const user = userEvent.setup();
    mockIPC((cmd) => {
      if (cmd === 'plugin:dialog|open') return 'C:/Photos/Converted JPG';
      throw new Error(`Unexpected command: ${cmd}`);
    });

    render(<App />);
    fireEvent.change(screen.getByLabelText('Quality'), { target: { value: '80' } });
    expect(screen.getByText('80%')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Choose folder' }));
    const pathText = await screen.findByText('C:/Photos/Converted JPG');
    expect(pathText).toHaveClass('wrap-break-word');
  });

  it('keeps same folder when custom folder picker is cancelled and surfaces scan errors', async () => {
    const user = userEvent.setup();
    mockIPC((cmd) => {
      if (cmd === 'plugin:dialog|open') return null;
      throw new Error(`Unexpected command: ${cmd}`);
    });

    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Choose folder' }));
    expect(screen.getByRole('button', { name: 'Same folder as originals' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    mockIPC((cmd) => {
      if (cmd === 'plugin:dialog|open') return 'C:/trip';
      if (cmd === 'scan_inputs') throw new Error('Access denied');
      throw new Error(`Unexpected command: ${cmd}`);
    });
    await user.click(screen.getByRole('button', { name: 'Add folder' }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Access denied');
    expect(alert).toHaveClass('wrap-break-word', 'text-error');
  });

  it('converts photos, retries failed, cancels, reveals, removes, and clears', async () => {
    const user = userEvent.setup();
    let run = 0;
    let revealed = '';
    let cancelled = false;
    let finishDeferred: ((value: BatchSummary) => void) | undefined;
    mockIPC((cmd, args) => {
      if (cmd === 'plugin:dialog|open') return ['C:/trip'];
      if (cmd === 'scan_inputs') {
        return {
          items: [
            { sourcePath: 'C:/trip/a.HEIC', fileName: 'a.HEIC', sizeBytes: 1024, relativeDir: '' },
            { sourcePath: 'C:/trip/b.HEIC', fileName: 'b.HEIC', sizeBytes: 2048, relativeDir: '' },
          ],
          skippedCount: 0,
        };
      }
      if (cmd === 'start_conversion') {
        run += 1;
        const { request, onEvent } = args as {
          request: ConvertRequest;
          onEvent: Channel<ConversionEvent>;
        };
        if (run === 3) {
          return new Promise<BatchSummary>((resolve) => {
            finishDeferred = resolve;
          });
        }
        for (const it of request.items) {
          onEvent.onmessage({ type: 'itemStarted', id: it.id });
          if (run === 1 && it.id === '2') {
            onEvent.onmessage({ type: 'itemFailed', id: it.id, error: 'Damaged file' });
          } else {
            onEvent.onmessage({
              type: 'itemCompleted',
              id: it.id,
              outputPath: `C:/trip/${it.id}.jpg`,
              outputSizeBytes: 512,
            });
          }
        }
        return run === 1
          ? { succeeded: 1, failed: 1, cancelled: 0 }
          : { succeeded: 1, failed: 0, cancelled: 0 };
      }
      if (cmd === 'cancel_conversion') cancelled = true;
      if (cmd === 'plugin:opener|reveal_item_in_dir') {
        revealed = (args as { paths: string[] }).paths[0] ?? '';
      }
      return undefined;
    });

    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Add folder' }));
    const convertBtn = await screen.findByRole('button', { name: 'Convert' });
    expect(convertBtn).toHaveClass('bg-accent');
    await user.click(convertBtn);
    expect(await screen.findByText('Damaged file')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show a.HEIC in folder' }));
    expect(revealed).toBe('C:/trip/1.jpg');

    await user.click(screen.getByRole('button', { name: 'Retry failed' }));
    expect(await screen.findByRole('button', { name: 'Convert again' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Convert again' }));
    expect(await screen.findByRole('progressbar')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(cancelled).toBe(true);
    await act(async () => {
      finishDeferred?.({ succeeded: 0, failed: 0, cancelled: 2 });
    });

    await user.click(screen.getByRole('button', { name: 'Remove a.HEIC' }));
    expect(screen.queryByText('a.HEIC')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(
      await screen.findByRole('heading', { name: 'Drop iPhone or iPad photos here' }),
    ).toBeVisible();
  });

  it('opens offline About dialog with LGPL notices and restores focus on close', async () => {
    const user = userEvent.setup();
    render(<App />);
    const aboutBtn = screen.getByRole('button', { name: 'About' });
    await user.click(aboutBtn);
    const dialog = screen.getByRole('dialog');
    const closeBtn = screen.getByRole('button', { name: 'Close' });
    expect(closeBtn).toHaveFocus();
    expect(dialog).toHaveTextContent('your computer');
    expect(dialog).toHaveTextContent('heif.dll');
    expect(dialog).toHaveTextContent('libheif.dylib');
    expect(dialog).toHaveTextContent('libde265.dll');
    expect(dialog).toHaveTextContent('libde265.dylib');
    expect(dialog).toHaveTextContent('LGPL 3.0');
    expect(dialog).toHaveTextContent('LICENSES.md');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(aboutBtn).toHaveFocus();
    await user.click(aboutBtn);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(aboutBtn).toHaveFocus();
    await user.click(aboutBtn);
    await user.click(screen.getByRole('dialog').parentElement as HTMLElement);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
