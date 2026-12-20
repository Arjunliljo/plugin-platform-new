import type { Permission, PluginManifest } from '@platform/contract';
import { AppError } from '../../common/errors/app-error.ts';

export function checkPermission(manifest: PluginManifest, permission: Permission): void {
  if (!manifest.permissions.includes(permission)) {
    throw new AppError(
      403,
      'PERMISSION_DENIED',
      `The plugin "${manifest.id}" has no permission "${permission}"`,
    );
  }
}
