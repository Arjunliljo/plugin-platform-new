import { useState } from 'react';
import { Page } from '../../components/Page.tsx';
import styles from './AddPluginPage.module.css';
import { CommandLine } from './CommandLine.tsx';
import { PluginFiles } from './PluginFiles.tsx';
import { toPluginId } from './to-plugin-id.ts';
import { useFindPlugins } from './useFindPlugins.ts';

export function AddPluginPage() {
  const [name, setName] = useState('Tasks');
  const { find, isSearching, message } = useFindPlugins();
  const id = toPluginId(name) || 'my-plugin';

  return (
    <Page
      title="Add a plugin"
      text="A plugin is a folder in your project. Nothing in the shell or the server has to change."
    >
      <ol className={styles.steps}>
        <li>
          <h2>Give it a name</h2>
          <input
            aria-label="Name of the plugin"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </li>
        <li>
          <h2>Run this in the project folder</h2>
          <CommandLine command={`npm run new-plugin ${id}`} />
          <p>It creates a small plugin that already works. Change these files to make it yours:</p>
          <PluginFiles pluginId={id} />
        </li>
        <li>
          <h2>Find it and switch it on</h2>
          <p>The server looks for new folders. Then you install the plugin and switch it on.</p>
          <button disabled={isSearching} onClick={find}>
            Find my plugin
          </button>
          {message && <p role="alert">{message}</p>}
        </li>
      </ol>
      <p className={styles.note}>
        On a deployed server, push the new folder instead. The pipeline builds and deploys it.
      </p>
    </Page>
  );
}
