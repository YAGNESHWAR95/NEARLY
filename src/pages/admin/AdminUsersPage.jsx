import React, { useCallback, useEffect, useState } from 'react';
import { ShieldBan, ShieldCheck } from 'lucide-react';
import { adminApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/context/ToastContext';

export const AdminUsersPage = () => {
    const { pushToast } = useToast();
    const [users, setUsers] = useState([]);
    const [roleFilter, setRoleFilter] = useState('ALL');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    const loadUsers = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await adminApi.getUsers();
            setUsers(res.items);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load users.');
        }
        finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadUsers();
    }, [loadUsers]);

    const toggleStatus = async (u) => {
        const nextStatus = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        setUpdatingId(u.id);
        try {
            await adminApi.updateUserStatus(u.id, nextStatus, nextStatus === 'SUSPENDED' ? 'Blocked by admin review' : 'Re-activated by admin');
            pushToast({
                title: `${u.displayName} is now ${nextStatus}`,
                tone: nextStatus === 'ACTIVE' ? 'success' : 'warning',
            });
            await loadUsers();
        }
        catch {
            pushToast({ title: 'Unable to update user status', tone: 'error' });
        }
        finally {
            setUpdatingId(null);
        }
    };

    const filtered = users.filter((u) => {
        if (roleFilter === 'ALL')
            return true;
        if (roleFilter === 'MERCHANT')
            return u.role === 'MERCHANT_OWNER' || u.role === 'MERCHANT_STAFF';
        if (roleFilter === 'ADMIN')
            return u.role === 'ADMIN' || u.role === 'MODERATOR';
        return u.role === 'CUSTOMER';
    });

    if (loading)
        return <SkeletonCard variant="row"/>;
    if (error)
        return <ErrorState message={error} onRetry={loadUsers}/>;

    return (<div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">
            Customer &amp; merchant accounts
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Inspect user roles and block or reactivate accounts with full audit logging.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'CUSTOMER', 'MERCHANT', 'ADMIN'].map((r) => (<button key={r} type="button" onClick={() => setRoleFilter(r)} className={`px-3 py-1.5 rounded-control text-xs font-semibold border ${roleFilter === r
                ? 'bg-[var(--nearly-midnight)] text-white border-[var(--nearly-midnight)]'
                : 'bg-surface text-ink border-border'}`}>
              {r}
            </button>))}
        </div>
      </div>

      {filtered.length === 0 ? (<EmptyState title="No accounts match this filter" description="Switch role filters above."/>) : (<div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs text-ink-muted uppercase">
                  <th className="p-4 font-semibold">User</th>
                  <th className="p-4 font-semibold">Role</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((u) => (<tr key={u.id}>
                    <td className="p-4">
                      <div className="font-bold text-ink">{u.displayName}</div>
                      <div className="text-xs text-ink-muted">{u.email}</div>
                    </td>
                    <td className="p-4">
                      <StatusBadge tone="info" label={u.role}/>
                    </td>
                    <td className="p-4">
                      <StatusBadge tone={u.status === 'ACTIVE' ? 'success' : 'danger'} icon={u.status === 'ACTIVE' ? 'success' : 'danger'} label={u.status}/>
                    </td>
                    <td className="p-4 text-right">
                      {u.role !== 'ADMIN' ? (<Button size="sm" variant={u.status === 'ACTIVE' ? 'danger' : 'secondary'} loading={updatingId === u.id} onClick={() => toggleStatus(u)} leftIcon={u.status === 'ACTIVE' ? (<ShieldBan className="w-3.5 h-3.5" aria-hidden="true"/>) : (<ShieldCheck className="w-3.5 h-3.5" aria-hidden="true"/>)}>
                          {u.status === 'ACTIVE' ? 'Block user' : 'Unblock user'}
                        </Button>) : (<span className="text-xs text-ink-muted">Protected</span>)}
                    </td>
                  </tr>))}
              </tbody>
            </table>
          </div>
        </div>)}
    </div>);
};

