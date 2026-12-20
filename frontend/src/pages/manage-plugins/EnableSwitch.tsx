import styles from './EnableSwitch.module.css';

interface Props {
  label: string;
  isOn: boolean;
  isBusy: boolean;
  onChange: () => void;
}

export function EnableSwitch({ label, isOn, isBusy, onChange }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={label}
      className={styles.switch}
      disabled={isBusy}
      onClick={onChange}
    />
  );
}
