import type { PluginSummary } from '@platform/contract';
import { useEffect, useState, type ReactNode } from 'react';
import { fetchPlugins } from '../api/plugins.api.ts';
import { PluginsContext } from './plugins-context.ts';

// Loads the plugins once and shares them with the menu and the pages.
export function PluginsProvider({ children }: { children: ReactNode }) {
  const [plugins, setPlugins] = useState<PluginSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPlugins().then(setPlugins, (reason: Error) => setError(reason.message));
  }, []);

  function updatePlugin(changed: PluginSummary) {
    setPlugins((current) =>
      (current ?? []).map((plugin) => (plugin.id === changed.id ? changed : plugin)),
    );
  }

  function addPlugins(found: PluginSummary[]) {
    setPlugins((current) => [...(current ?? []), ...found]);
  }

  return (
    <PluginsContext value={{ plugins, error, updatePlugin, addPlugins }}>{children}</PluginsContext>
  );
}
