import type { PluginSummary } from '@platform/contract';
import { getPluginIcon } from '../plugin-host/get-plugin-icon.ts';
import styles from './PluginGlyph.module.css';

// The plugin's icon.svg, or the first letter of its name.
export function PluginGlyph({ plugin }: { plugin: PluginSummary }) {
  const icon = getPluginIcon(plugin.id);
  if (!icon) {
    return (
      <span className={styles.letter} aria-hidden="true">
        {plugin.name.charAt(0)}
      </span>
    );
  }
  return (
    <span className={styles.icon} style={{ maskImage: `url("${icon}")` }} aria-hidden="true" />
  );
}
