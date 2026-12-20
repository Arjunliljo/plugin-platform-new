import type { PluginManifest } from '@platform/contract';
import { z } from 'zod';

export const manifestSchema: z.ZodType<PluginManifest> = z.object({
  manifestVersion: z.number().int(),
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  name: z.string().min(1),
  description: z.string(),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  backendEntry: z.string().min(1),
  frontendEntry: z.string().min(1),
  permissions: z.array(z.enum(['storage:read', 'storage:write', 'events:publish'])),
  subscribedEvents: z.array(z.string()),
});
