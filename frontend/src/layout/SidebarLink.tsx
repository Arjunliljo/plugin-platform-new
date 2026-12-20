import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import styles from './Sidebar.module.css';

interface Props {
  to: string;
  label: string;
  icon: ReactNode;
}

export function SidebarLink({ to, label, icon }: Props) {
  return (
    <NavLink to={to} end viewTransition className={styles.link}>
      {icon}
      {label}
    </NavLink>
  );
}
