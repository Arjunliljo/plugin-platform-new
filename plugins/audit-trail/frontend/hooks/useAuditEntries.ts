import type { PluginApi } from '@platform/contract';
import { useEffect, useState } from 'react';
import { fetchAuditEntries, type AuditRecord } from '../api/audit.api.ts';

export function useAuditEntries(api: PluginApi) {
  const [entries, setEntries] = useState<AuditRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAuditEntries(api).then(setEntries, (reason: Error) => setError(reason.message));
  }, [api]);

  return { entries, error };
}
