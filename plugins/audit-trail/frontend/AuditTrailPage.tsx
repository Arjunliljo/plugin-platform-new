import type { PluginPageProps } from '@platform/contract';
import { AuditTable } from './components/AuditTable.tsx';
import { useAuditEntries } from './hooks/useAuditEntries.ts';

export function AuditTrailPage({ api }: PluginPageProps) {
  const { entries, error } = useAuditEntries(api);

  return (
    <>
      {error && <p role="alert">{error}</p>}
      {entries ? <AuditTable entries={entries} /> : !error && <div aria-busy="true" />}
    </>
  );
}
