import type { PluginSummary } from '@platform/contract';
import { useState } from 'react';
import { toast } from 'sonner';
import {
  disablePlugin,
  enablePlugin,
  installPlugin,
  uninstallPlugin,
} from '../../api/plugins.api.ts';
import { usePlugins } from '../../registry/plugins-context.ts';

export function usePluginActions({ id, name }: PluginSummary) {
  const { updatePlugin } = usePlugins();
  const [isBusy, setIsBusy] = useState(false);

  async function run(action: (id: string) => Promise<PluginSummary>, done: string): Promise<void> {
    setIsBusy(true);
    try {
      const changed = await action(id);
      updatePlugin(changed);
      if (changed.status === 'failed') toast.error(`${name} could not start`);
      else toast.success(`${name} is ${done}`);
    } catch (reason) {
      toast.error((reason as Error).message);
    }
    setIsBusy(false);
  }

  return {
    isBusy,
    install: () => run(installPlugin, 'installed'),
    enable: () => run(enablePlugin, 'on'),
    disable: () => run(disablePlugin, 'off'),
    uninstall: () => run(uninstallPlugin, 'uninstalled'),
  };
}
