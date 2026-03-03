import type { HistoryEntry } from "./PostsSection";

function formatValue(val: unknown): string {
  if (Array.isArray(val)) return val.join(", ");
  return String(val);
}

export default function HistoryPanel({ entries }: { entries: HistoryEntry[] }) {
  if (entries.length === 0) return <p className="text-sm text-base-content/50 p-2">No history.</p>;

  return (
    <table className="table table-xs">
      <thead>
        <tr>
          <th>Time</th>
          <th>Operation</th>
          <th>Changes</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((e) => (
          <tr key={e.id}>
            <td className="whitespace-nowrap">{new Date(e.timestamp).toLocaleString()}</td>
            <td>
              <span
                className={`badge badge-sm ${
                  e.operation === "create"
                    ? "badge-success"
                    : e.operation === "update"
                      ? "badge-warning"
                      : "badge-error"
                }`}
              >
                {e.operation}
              </span>
            </td>
            <td>
              {Object.entries(e.changes).map(([field, { before, after }]) => (
                <div key={field} className="text-xs max-w-md">
                  <span className="font-semibold">{field}: </span>
                  {before !== undefined && (
                    <div className="text-error line-through line-clamp-3">{formatValue(before)}</div>
                  )}
                  {after !== undefined && (
                    <div className="text-success line-clamp-3">{formatValue(after)}</div>
                  )}
                </div>
              ))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
