import type { PluginManifest } from '@platform/contract';

const SUPPORTED_MANIFEST_VERSION = 1;

export function checkManifestVersion(manifest: PluginManifest): void {
  if (manifest.manifestVersion !== SUPPORTED_MANIFEST_VERSION) {
    throw new Error(
      `The manifest has version ${manifest.manifestVersion}, ` +
        `but this host supports version ${SUPPORTED_MANIFEST_VERSION}`,
    );
  }
}
