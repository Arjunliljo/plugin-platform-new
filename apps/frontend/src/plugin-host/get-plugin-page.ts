import type { PluginPage, PluginSummary } from '@platform/contract';
import { lazy } from 'react';

type ImportPage = () => Promise<{ default: PluginPage }>;

// Vite makes one bundle per plugin. It is only downloaded when the function is called.
const importers = import.meta.glob<{ default: PluginPage }>(
  '../../../../plugins/*/frontend/index.tsx',
);

// lazy() must run once per plugin, otherwise React would mount a new component on every render.
const pages = new Map<string, PluginPage>();

export function getPluginPage(plugin: PluginSummary): PluginPage {
  const existing = pages.get(plugin.id);
  if (existing) return existing;

  const page = lazy(getImporter(plugin));
  pages.set(plugin.id, page);
  return page;
}

function getImporter(plugin: PluginSummary): ImportPage {
  const file = `../../../../plugins/${plugin.id}/${plugin.frontendEntry}`;
  return (
    importers[file] ?? (() => Promise.reject(new Error(`This build does not contain ${file}`)))
  );
}
