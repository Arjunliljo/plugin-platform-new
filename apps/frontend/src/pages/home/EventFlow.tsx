import type { PluginSummary } from '@platform/contract';
import { PluginGlyph } from '../../components/PluginGlyph.tsx';
import styles from './EventFlow.module.css';

// Built from the manifests: who may publish, and who subscribes.
export function EventFlow({ plugins }: { plugins: PluginSummary[] }) {
  const senders = plugins.filter((plugin) => plugin.permissions.includes('events:publish'));
  const listeners = plugins.filter((plugin) => plugin.subscribedEvents.length > 0);
  if (senders.length === 0 || listeners.length === 0) return null;

  return (
    <section className={styles.section}>
      <h2>Events</h2>
      <p>Plugins never import each other. They only meet at the event bus.</p>
      <div className={styles.flow}>
        <ul>
          {senders.map((plugin) => (
            <li key={plugin.id}>
              <PluginGlyph plugin={plugin} /> {plugin.name}
            </li>
          ))}
        </ul>
        <span className={styles.bus}>Event bus</span>
        <ul>
          {listeners.map((plugin) => (
            <li key={plugin.id}>
              <PluginGlyph plugin={plugin} /> {plugin.name}
              <code>{plugin.subscribedEvents.join(', ')}</code>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
