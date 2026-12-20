import type { PluginSummary } from '@platform/contract';
import { useEffect, useState } from 'react';
import { fetchPlugins } from './api/plugins.api.ts';

export function App() {
  // null while loading
  const [plugins, setPlugins] = useState<PluginSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPlugins().then(setPlugins, (reason: Error) => setError(reason.message));
  }, []);

  if (error) return <p role="alert">{error}</p>;
  if (!plugins) return <p>Loading…</p>;

  return (
    <main>
      <h1>Plugin platform</h1>
      <ul>
        {plugins.map((plugin) => (
          <li key={plugin.id}>
            {plugin.name} {plugin.version}: {plugin.status}
          </li>
        ))}
      </ul>
    </main>
  );
}
