import type { AuditRecord } from '../api/audit.api.ts';
import styles from '../audit-trail.module.css';

interface Props {
  entries: AuditRecord[];
}

export function AuditTable({ entries }: Props) {
  if (entries.length === 0) return <p>Nothing recorded yet. Create a note to see an event.</p>;

  return (
    <div className={styles.scroll}>
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Details</th>
            <th>Event</th>
            <th>From</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(({ id, data }) => (
            <tr key={id}>
              <td>
                <time dateTime={data.occurredAt}>{formatTime(data.occurredAt)}</time>
              </td>
              <td className={styles.message}>{data.message}</td>
              <td>
                <code>{data.eventName}</code>
              </td>
              <td>{data.source}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function formatTime(isoDate: string): string {
  return new Date(isoDate).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
