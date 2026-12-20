import { Link, useParams } from 'react-router';
import { Page } from '../components/Page.tsx';
import { PluginFrame } from '../plugin-host/PluginFrame.tsx';
import { usePlugins } from '../registry/plugins-context.ts';
import { NotFoundPage } from './NotFoundPage.tsx';

export function PluginPage() {
  const { pluginId } = useParams();
  const { plugins } = usePlugins();
  if (!plugins) return null;

  const plugin = plugins.find((item) => item.id === pluginId);
  if (!plugin) return <NotFoundPage />;

  if (plugin.status !== 'enabled') {
    return (
      <Page title={plugin.name} text="This plugin is not enabled.">
        <Link to="/plugins" viewTransition>
          Enable it in Manage plugins
        </Link>
      </Page>
    );
  }
  // The key resets the error boundary when you go from one plugin to another.
  return (
    <Page key={plugin.id} title={plugin.name} text={plugin.description}>
      <PluginFrame plugin={plugin} />
    </Page>
  );
}
