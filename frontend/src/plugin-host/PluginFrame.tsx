import type { PluginSummary } from '@platform/contract';
import { createElement, Suspense, useMemo } from 'react';
import { createPluginApi } from './create-plugin-api.ts';
import { getPluginPage } from './get-plugin-page.ts';
import { PluginErrorBoundary } from './PluginErrorBoundary.tsx';

// createElement and not JSX, because the component is only known at runtime.
export function PluginFrame({ plugin }: { plugin: PluginSummary }) {
  const api = useMemo(() => createPluginApi(plugin.id), [plugin.id]);

  return (
    <PluginErrorBoundary pluginName={plugin.name}>
      <Suspense fallback={<div aria-busy="true" />}>
        {createElement(getPluginPage(plugin), { api })}
      </Suspense>
    </PluginErrorBoundary>
  );
}
