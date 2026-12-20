import { Page } from '../../components/Page.tsx';
import { usePlugins } from '../../registry/plugins-context.ts';
import { PluginTable } from './PluginTable.tsx';

export function ManagePluginsPage() {
  const { plugins } = usePlugins();

  return (
    <Page
      title="Manage plugins"
      text="A plugin that is off has no menu entry, no API, and hears no events."
    >
      {plugins === null && <div aria-busy="true" />}
      {plugins?.length === 0 && <p>The server found no plugins.</p>}
      {plugins && plugins.length > 0 && <PluginTable plugins={plugins} />}
    </Page>
  );
}
