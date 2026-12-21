import { useRef } from 'react';
import styles from './UninstallButton.module.css';

interface Props {
  pluginName: string;
  isBusy: boolean;
  onConfirm: () => void;
}

export function UninstallButton({ pluginName, isBusy, onConfirm }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  function handleConfirm() {
    close();
    onConfirm();
  }

  return (
    <>
      <button data-variant="quiet" disabled={isBusy} onClick={() => dialog.current?.showModal()}>
        Uninstall
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-label={`Uninstall ${pluginName}`}>
        <h2>Uninstall {pluginName}?</h2>
        <p>Everything it has stored is deleted. This cannot be undone.</p>
        <footer>
          <button data-variant="quiet" onClick={close}>
            Cancel
          </button>
          <button data-variant="danger" onClick={handleConfirm}>
            Uninstall and delete
          </button>
        </footer>
      </dialog>
    </>
  );
}
