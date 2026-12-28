import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockIPC } from '@tauri-apps/api/mocks';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  beforeEach(() => window.localStorage.clear());

  it('renders the empty Hallmark Dose workspace', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'HEIC to JPG' })).toBeInTheDocument();
    expect(screen.getByText('Works offline')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Drop iPhone or iPad photos here' })).toBeVisible();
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
});
