import { Blocks, House, Plug } from 'lucide-react';
import { ThemeToggle } from '../theme/ThemeToggle.tsx';
import styles from './Sidebar.module.css';
import { SidebarLink } from './SidebarLink.tsx';

export function Sidebar() {
  return (
    <nav className={styles.sidebar} aria-label="Main">
      <div className={styles.brand}>
        <Plug size={14} />
        <strong>Plugin platform</strong>
      </div>
      <SidebarLink to="/" label="Home" icon={<House size={16} />} />
      <SidebarLink to="/plugins" label="Manage plugins" icon={<Blocks size={16} />} />
      <ThemeToggle className={`${styles.link} ${styles.theme}`} />
    </nav>
  );
}
