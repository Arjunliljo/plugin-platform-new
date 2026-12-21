import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import styles from './AddPluginPage.module.css';

export function CommandLine({ command }: { command: string }) {
  const [copied, setCopied] = useState('');

  async function handleCopy() {
    await navigator.clipboard.writeText(command);
    setCopied(command);
  }

  return (
    <div className={styles.command}>
      <code>{command}</code>
      <button data-variant="quiet" onClick={handleCopy}>
        {copied === command ? <Check size={14} /> : <Copy size={14} />}
        {copied === command ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}
