import type { PluginSummary } from '@platform/contract';
import { PluginRow } from './PluginRow.tsx';
import styles from './PluginTable.module.css';

export function PluginTable({ plugins }: { plugins: PluginSummary[] }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Plugin</th>
          <th>Version</th>
          <th>Allowed to</th>
          <th aria-label="Actions" />
        </tr>
      </thead>
      <tbody>
        {plugins.map((plugin) => (
          <PluginRow key={plugin.id} plugin={plugin} />
        ))}
      </tbody>
    </table>
  );
}
