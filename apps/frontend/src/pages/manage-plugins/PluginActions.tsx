import type { PluginSummary } from '@platform/contract';
import { EnableSwitch } from './EnableSwitch.tsx';
import { UninstallButton } from './UninstallButton.tsx';
import { usePluginActions } from './usePluginActions.ts';

export function PluginActions({ plugin }: { plugin: PluginSummary }) {
  const { isBusy, install, enable, disable, uninstall } = usePluginActions(plugin);
  const { name, status } = plugin;
  if (status === 'available') {
    return (
      <button disabled={isBusy} onClick={install}>
        Install
      </button>
    );
  }
  // "failed" counts as on: it is enabled, it just could not start
  const isSwitchedOn = status !== 'disabled';

  return (
    <>
      {status === 'failed' && (
        <button data-variant="quiet" disabled={isBusy} onClick={enable}>
          Try again
        </button>
      )}
      {status === 'disabled' && (
        <UninstallButton pluginName={name} isBusy={isBusy} onConfirm={uninstall} />
      )}
      <EnableSwitch
        label={`Enable ${name}`}
        isOn={isSwitchedOn}
        isBusy={isBusy}
        onChange={isSwitchedOn ? disable : enable}
      />
    </>
  );
}
