#!/usr/bin/env node
// Generates and validates Microsoft Store AppxManifest.xml for HEIC to JPG Lite (Offline).
// Usage: node scripts/msix-manifest.mjs [--out <path> | --print-version]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..');

export const STORE_IDENTITY = Object.freeze({
  name: 'hanssoe.HEICtoJPGLiteOffline',
  publisher: 'CN=9182CBEE-A349-4499-869C-8DB9AA14C620',
  publisherDisplayName: 'hanssoe',
  displayName: 'HEIC to JPG Lite (Offline)',
  description:
    '100% offline HEIC and HEIF to JPG batch photo converter. Preserves EXIF metadata, orientation, and ICC color profiles with zero uploads or tracking.',
  executable: 'heic-to-jpg.exe',
  architecture: 'x64',
  minVersion: '10.0.19041.0',
  maxVersionTested: '10.0.26100.0',
});

export const REQUIRED_MSIX_ICONS = Object.freeze([
  'StoreLogo.png',
  'Square44x44Logo.png',
  'Square71x71Logo.png',
  'Square150x150Logo.png',
  'Square310x310Logo.png',
]);

export function toMsixVersion(semver) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(String(semver).trim());
  if (!match) {
    throw new Error(`Invalid semver "${semver}": expected Major.Minor.Patch`);
  }
  const [major, minor, patch] = match.slice(1).map(Number);
  if (major < 1 || major > 65535 || minor > 65535 || patch > 65535) {
    throw new Error(
      `Invalid Store version "${semver}": Microsoft Store requires Major >= 1 and parts <= 65535`,
    );
  }
  return `${major}.${minor}.${patch}.0`;
}

export function readRepoVersions(root = ROOT) {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const tauri = JSON.parse(readFileSync(join(root, 'src-tauri/tauri.conf.json'), 'utf8'));
  const cargo = readFileSync(join(root, 'src-tauri/Cargo.toml'), 'utf8');
  const about = readFileSync(join(root, 'src/components/AboutDialog.tsx'), 'utf8');
  return {
    packageJson: pkg.version,
    tauriConf: tauri.version,
    cargoToml: /^version\s*=\s*"([^"]+)"/m.exec(cargo)?.[1] ?? '',
    aboutDialog: /Version (\d+\.\d+\.\d+)/.exec(about)?.[1] ?? '',
  };
}

export function assertSyncedVersion(root = ROOT) {
  const versions = readRepoVersions(root);
  const unique = new Set(Object.values(versions));
  if (unique.size !== 1) {
    throw new Error(`Version mismatch across repo files: ${JSON.stringify(versions)}`);
  }
  const semver = versions.packageJson;
  return { semver, msixVersion: toMsixVersion(semver) };
}

export function renderAppxManifest({ version, identity = STORE_IDENTITY }) {
  const msixVersion = toMsixVersion(version);
  return `<?xml version="1.0" encoding="utf-8"?>
<Package
  xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"
  xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
  xmlns:uap10="http://schemas.microsoft.com/appx/manifest/uap/windows10/10"
  xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
  IgnorableNamespaces="uap uap10 rescap">
  <Identity
    Name="${identity.name}"
    Publisher="${identity.publisher}"
    Version="${msixVersion}"
    ProcessorArchitecture="${identity.architecture}" />
  <Properties>
    <DisplayName>${identity.displayName}</DisplayName>
    <PublisherDisplayName>${identity.publisherDisplayName}</PublisherDisplayName>
    <Description>${identity.description}</Description>
    <Logo>Assets\\StoreLogo.png</Logo>
  </Properties>
  <Resources>
    <Resource Language="en-us" />
  </Resources>
  <Dependencies>
    <TargetDeviceFamily Name="Windows.Desktop" MinVersion="${identity.minVersion}" MaxVersionTested="${identity.maxVersionTested}" />
  </Dependencies>
  <Capabilities>
    <rescap:Capability Name="runFullTrust" />
  </Capabilities>
  <Applications>
    <Application
      Id="App"
      Executable="${identity.executable}"
      uap10:RuntimeBehavior="packagedClassicApp"
      uap10:TrustLevel="mediumIL">
      <uap:VisualElements
        DisplayName="${identity.displayName}"
        Description="${identity.description}"
        BackgroundColor="transparent"
        Square150x150Logo="Assets\\Square150x150Logo.png"
        Square44x44Logo="Assets\\Square44x44Logo.png">
        <uap:DefaultTile
          Square71x71Logo="Assets\\Square71x71Logo.png"
          Square310x310Logo="Assets\\Square310x310Logo.png" />
      </uap:VisualElements>
    </Application>
  </Applications>
</Package>
`;
}

function main(args) {
  const { semver, msixVersion } = assertSyncedVersion(ROOT);
  if (args.includes('--print-version')) {
    console.log(msixVersion);
    return 0;
  }
  const xml = renderAppxManifest({ version: semver });
  const outIdx = args.indexOf('--out');
  if (outIdx !== -1) {
    const outPath = args[outIdx + 1];
    if (!outPath) {
      console.error('Missing path after --out');
      return 2;
    }
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, xml, 'utf8');
    return 0;
  }
  process.stdout.write(xml);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
