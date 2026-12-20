import type { PluginSummary } from '@platform/contract';
import { createContext, useContext } from 'react';

export interface PluginsState {
  // null while loading
  plugins: PluginSummary[] | null;
  error: string | null;
  updatePlugin: (plugin: PluginSummary) => void;
  addPlugins: (plugins: PluginSummary[]) => void;
}

export const PluginsContext = createContext<PluginsState | null>(null);

export function usePlugins(): PluginsState {
  const state = useContext(PluginsContext);
  if (!state) throw new Error('usePlugins only works inside PluginsProvider');
  return state;
}
