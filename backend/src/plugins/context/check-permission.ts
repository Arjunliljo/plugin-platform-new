import { ForbiddenException } from '@nestjs/common';
import type { Permission, PluginManifest } from '@platform/contract';

export function checkPermission(manifest: PluginManifest, permission: Permission): void {
  if (!manifest.permissions.includes(permission)) {
    throw new ForbiddenException(
      `The plugin "${manifest.id}" has no permission "${permission}"`,
    );
  }
}
