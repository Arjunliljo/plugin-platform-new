import type { PluginSummary } from '@platform/contract';
import { PluginGlyph } from '../../components/PluginGlyph.tsx';
import { describeAccess } from './describe-access.ts';
import { PluginActions } from './PluginActions.tsx';
import styles from './PluginTable.module.css';

export function PluginRow({ plugin }: { plugin: PluginSummary }) {
  return (
    <tr>
      <td>
        <div className={styles.about}>
          <PluginGlyph plugin={plugin} />
          <strong>{plugin.name}</strong>
          <p>{plugin.description}</p>
          {plugin.lastError && <p className={styles.error}>Last error: {plugin.lastError}</p>}
        </div>
      </td>
      <td className={styles.version}>{plugin.version}</td>
      <td className={styles.access}>{describeAccess(plugin)}</td>
      <td className={styles.actions}>
        <PluginActions plugin={plugin} />
      </td>
    </tr>
  );
}
