import React, { useCallback, useEffect, useState } from 'react';
import { adminApi } from '@/api/services';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';

export const AdminAuditPage = () => {
    const [logs, setLogs] = useState([]);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadLogs = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await adminApi.getAuditLogs();
            setLogs(res.items);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load audit logs.');
        }
        finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadLogs();
    }, [loadLogs]);

    const filtered = logs.filter((l) => l.summary.toLowerCase().includes(query.toLowerCase()) ||
        l.action.toLowerCase().includes(query.toLowerCase()) ||
        l.targetType.toLowerCase().includes(query.toLowerCase()));

    if (loading)
        return <SkeletonCard variant="row"/>;
    if (error)
        return <ErrorState message={error} onRetry={loadLogs}/>;

    return (<div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">Audit logs</h1>
          <p className="text-sm text-ink-muted mt-1">
            Immutable record of verification, moderation, plan, and billing changes.
          </p>
        </div>

        <input type="search" aria-label="Filter audit logs" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter by action or target..." className="h-10 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink w-full sm:w-64"/>
      </div>

      {filtered.length === 0 ? (<EmptyState title="No matching audit events" description="Try clearing your search filter." actionLabel="Clear filter" onAction={() => setQuery('')}/>) : (<div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs text-ink-muted uppercase">
                  <th className="p-4 font-semibold">Timestamp</th>
                  <th className="p-4 font-semibold">Actor</th>
                  <th className="p-4 font-semibold">Action</th>
                  <th className="p-4 font-semibold">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((entry) => (<tr key={entry.id}>
                    <td className="p-4 text-xs text-ink-muted tabular-nums whitespace-nowrap">
                      {new Date(entry.occurredAt).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <StatusBadge tone="info" label={entry.actorRole}/>
                    </td>
                    <td className="p-4 font-mono text-xs text-ink">{entry.action}</td>
                    <td className="p-4 text-sm text-ink">{entry.summary}</td>
                  </tr>))}
              </tbody>
            </table>
          </div>
        </div>)}
    </div>);
};

