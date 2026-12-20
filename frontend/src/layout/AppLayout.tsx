import { Outlet } from 'react-router';
import { usePlugins } from '../registry/plugins-context.ts';
import styles from './AppLayout.module.css';
import { LoadError } from './LoadError.tsx';
import { Sidebar } from './Sidebar.tsx';

export function AppLayout() {
  const { plugins, error } = usePlugins();

  return (
    <div className={styles.layout}>
      <Sidebar plugins={plugins ?? []} />
      <main>{error ? <LoadError message={error} /> : <Outlet />}</main>
    </div>
  );
}
