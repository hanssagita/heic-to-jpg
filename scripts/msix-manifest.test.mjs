import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  assertSyncedVersion,
  readRepoVersions,
  renderAppxManifest,
  REQUIRED_MSIX_ICONS,
  STORE_IDENTITY,
  toMsixVersion,
} from './msix-manifest.mjs';

const ROOT = resolve(import.meta.dirname, '..');

describe('toMsixVersion', () => {
  it('converts valid semver strings to 4-part Store versions ending in 0', () => {
    expect(toMsixVersion('1.0.0')).toBe('1.0.0.0');
    expect(toMsixVersion('2.14.3')).toBe('2.14.3.0');
  });

  it('rejects Major == 0, pre-releases, malformed strings, and overflow', () => {
    for (const bad of ['0.2.0', '1.0.0-rc.1', '1.0', 'abc', '65536.0.0', '1.65536.0']) {
      expect(() => toMsixVersion(bad)).toThrow();
    }
  });
});

describe('repo version sync and icons', () => {
  it('keeps package.json, Cargo.toml, tauri.conf.json, and AboutDialog.tsx synced', () => {
    const versions = readRepoVersions(ROOT);
    expect(versions.packageJson).toBe(versions.cargoToml);
    expect(versions.packageJson).toBe(versions.tauriConf);
    expect(versions.packageJson).toBe(versions.aboutDialog);
    expect(assertSyncedVersion(ROOT).msixVersion).toBe('1.0.0.0');
  });

  it('has all required Store PNG icons in src-tauri/icons/', () => {
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
    for (const icon of REQUIRED_MSIX_ICONS) {
      const header = readFileSync(join(ROOT, 'src-tauri/icons', icon)).subarray(0, 4);
      expect(header.equals(pngMagic)).toBe(true);
    }
  });
});

describe('renderAppxManifest and CLI', () => {
  it('emits valid offline full-trust manifest matching Partner Center identity', () => {
    const xml = renderAppxManifest({ version: '1.0.0' });
    expect(xml).toContain(`Name="${STORE_IDENTITY.name}"`);
    expect(xml).toContain(`Publisher="${STORE_IDENTITY.publisher}"`);
    expect(xml).toContain('Version="1.0.0.0"');
    expect(xml).toContain('ProcessorArchitecture="x64"');
    expect(xml).toContain(`<DisplayName>${STORE_IDENTITY.displayName}</DisplayName>`);
    expect(xml).toContain(`DisplayName="${STORE_IDENTITY.displayName}"`);
    expect(xml).toContain(
      `<PublisherDisplayName>${STORE_IDENTITY.publisherDisplayName}</PublisherDisplayName>`,
    );
    expect(xml).toContain('Executable="heic-to-jpg.exe"');
    expect(xml).toContain('uap10:RuntimeBehavior="packagedClassicApp"');
    expect(xml).toContain('uap10:TrustLevel="mediumIL"');
    expect(xml).toContain(
      '<TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.19041.0" MaxVersionTested="10.0.26100.0" />',
    );
    expect(xml).toContain('<rescap:Capability Name="runFullTrust" />');
    expect(xml).not.toContain('internetClient');
    expect(xml).not.toContain('privateNetworkClientServer');
    expect(xml).not.toContain('Square310x310Logo');
    for (const icon of REQUIRED_MSIX_ICONS) {
      expect(xml).toContain(`Assets\\${icon}`);
    }
  });

  it('writes AppxManifest.xml without BOM via --out and prints version via --print-version', () => {
    const dir = mkdtempSync(join(tmpdir(), 'msix-manifest-'));
    const out = join(dir, 'AppxManifest.xml');
    try {
      const ver = spawnSync(process.execPath, ['scripts/msix-manifest.mjs', '--print-version'], {
        cwd: ROOT,
        encoding: 'utf8',
      });
      expect(ver.status).toBe(0);
      expect(ver.stdout.trim()).toBe('1.0.0.0');

      const gen = spawnSync(process.execPath, ['scripts/msix-manifest.mjs', '--out', out], {
        cwd: ROOT,
        encoding: 'utf8',
      });
      expect(gen.status).toBe(0);
      const raw = readFileSync(out);
      expect(raw[0]).not.toBe(0xef);
      expect(raw.toString('utf8')).toContain('Name="hanssoe.HEICtoJPGLiteOffline"');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
