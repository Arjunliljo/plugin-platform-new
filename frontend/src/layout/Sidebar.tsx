import type { PluginSummary } from '@platform/contract';
import { Blocks, House, Plug } from 'lucide-react';
import { PluginGlyph } from '../components/PluginGlyph.tsx';
import { ThemeToggle } from '../theme/ThemeToggle.tsx';
import styles from './Sidebar.module.css';
import { SidebarLink } from './SidebarLink.tsx';

export function Sidebar({ plugins }: { plugins: PluginSummary[] }) {
  // Only a plugin that is switched on gets a menu entry.
  const enabledPlugins = plugins.filter((plugin) => plugin.status === 'enabled');

  return (
    <nav className={styles.sidebar} aria-label="Main">
      <div className={styles.brand}>
        <Plug size={14} />
        <strong>Plugin platform</strong>
      </div>
      <SidebarLink to="/" label="Home" icon={<House size={16} />} />
      <SidebarLink to="/plugins" label="Manage plugins" icon={<Blocks size={16} />} />
      <div className={styles.group}>
        <h2>Plugins</h2>
      </div>
      {enabledPlugins.map((plugin) => (
        <SidebarLink
          key={plugin.id}
          to={`/plugins/${plugin.id}`}
          label={plugin.name}
          icon={<PluginGlyph plugin={plugin} />}
        />
      ))}
      <ThemeToggle className={`${styles.link} ${styles.theme}`} />
    </nav>
  );
}
