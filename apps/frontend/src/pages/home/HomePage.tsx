import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { Page } from '../../components/Page.tsx';
import { PluginGlyph } from '../../components/PluginGlyph.tsx';
import { usePlugins } from '../../registry/plugins-context.ts';
import { EventFlow } from './EventFlow.tsx';
import styles from './home.module.css';

export function HomePage() {
  const { plugins } = usePlugins();
  const enabledPlugins = plugins?.filter((plugin) => plugin.status === 'enabled') ?? [];

  return (
    <Page
      title="Home"
      text="This shell has no features of its own. Everything you can do here comes from a plugin."
    >
      {!plugins && <div aria-busy="true" />}
      {plugins && enabledPlugins.length === 0 && (
        <p>
          No plugin is enabled. Go to <Link to="/plugins">Manage plugins</Link> to start one.
        </p>
      )}
      {enabledPlugins.map((plugin) => (
        <Link key={plugin.id} to={`/plugins/${plugin.id}`} viewTransition className={styles.row}>
          <PluginGlyph plugin={plugin} />
          <strong>{plugin.name}</strong>
          <span>{plugin.description}</span>
          <ChevronRight size={15} />
        </Link>
      ))}
      <EventFlow plugins={enabledPlugins} />
    </Page>
  );
}
