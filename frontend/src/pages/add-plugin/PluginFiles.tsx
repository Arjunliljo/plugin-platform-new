import styles from './AddPluginPage.module.css';

const FILES = [
  { path: 'manifest.json', text: 'Name, version, permissions, and the events it listens to' },
  { path: 'backend/index.ts', text: 'Its API routes and event handlers' },
  { path: 'frontend/index.tsx', text: 'Its page' },
];

export function PluginFiles({ pluginId }: { pluginId: string }) {
  return (
    <table className={styles.files}>
      <tbody>
        {FILES.map(({ path, text }) => (
          <tr key={path}>
            <td>
              <code>
                plugins/{pluginId}/{path}
              </code>
            </td>
            <td>{text}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
