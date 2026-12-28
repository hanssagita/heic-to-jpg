import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockIPC } from '@tauri-apps/api/mocks';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('renders the app title and health check button', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'HEIC to JPG' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Check Backend Connection' })).toBeEnabled();
  });

  it('displays backend health details when IPC succeeds', async () => {
    const user = userEvent.setup();

    mockIPC((cmd) => {
      if (cmd === 'health_check') {
        return {
          appName: 'heic-to-jpg',
          version: '0.1.0',
          targetOs: 'windows',
          status: 'ok',
        };
      }
      throw new Error(`Unexpected command: ${cmd}`);
    });

    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Check Backend Connection' }));

    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent('Connected');
    expect(status).toHaveTextContent('heic-to-jpg');
    expect(status).toHaveTextContent('v0.1.0');
    expect(status).toHaveTextContent('(windows)');
    expect(status).toHaveClass('text-success'); // design.md: state colours
  });

  it('displays an error alert and re-enables the button when IPC fails', async () => {
    const user = userEvent.setup();

    mockIPC((cmd) => {
      if (cmd === 'health_check') {
        throw new Error('IPC unavailable');
      }
      throw new Error(`Unexpected command: ${cmd}`);
    });

    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Check Backend Connection' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('IPC unavailable');
    // Long file paths in an error must wrap; jsdom cannot measure layout, so check the utility.
    expect(alert).toHaveClass('wrap-break-word');
    expect(screen.getByRole('button', { name: 'Check Backend Connection' })).toBeEnabled();
  });
});
