import type { ReactNode } from 'react';
import styles from './Page.module.css';

interface Props {
  title: string;
  text?: string;
  action?: ReactNode;
  children?: ReactNode;
}

export function Page({ title, text, action, children }: Props) {
  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
        {action}
      </header>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
