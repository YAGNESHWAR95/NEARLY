import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { adminApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/context/ToastContext';

export const AdminVerificationsPage = () => {
    const { pushToast } = useToast();
    const [items, setItems] = useState([]);
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [rejectTarget, setRejectTarget] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [processingId, setProcessingId] = useState(null);

    const loadQueue = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await adminApi.getVerifications();
            setItems(res.items);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load verifications.');
        }
        finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadQueue();
    }, [loadQueue]);

    const handleApprove = async (item) => {
        setProcessingId(item.businessId);
        try {
            await adminApi.approveBusiness(item.businessId, 'Approved by admin review');
            pushToast({ title: `${item.businessName} verified`, tone: 'success' });
            await loadQueue();
        }
        catch {
            pushToast({ title: 'Could not approve business', tone: 'error' });
        }
        finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (e) => {
        e.preventDefault();
        if (!rejectTarget)
            return;
        setProcessingId(rejectTarget.businessId);
        try {
            await adminApi.rejectBusiness(rejectTarget.businessId, rejectReason);
            pushToast({ title: `${rejectTarget.businessName} rejected`, tone: 'info' });
            setRejectTarget(null);
            setRejectReason('');
            await loadQueue();
        }
        catch {
            pushToast({ title: 'Could not reject business', tone: 'error' });
        }
        finally {
            setProcessingId(null);
        }
    };

    const visibleItems = items.filter((i) => statusFilter === 'ALL' ? true : i.status === statusFilter);

    if (loading)
        return <SkeletonCard variant="row"/>;
    if (error)
        return <ErrorState message={error} onRetry={loadQueue}/>;

    return (<div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">Business verifications</h1>
          <p className="text-sm text-ink-muted mt-1">
            Review submitted merchant identities and store locations before publishing offers.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'PENDING', 'VERIFIED', 'REJECTED'].map((st) => (<button key={st} type="button" onClick={() => setStatusFilter(st)} className={`px-3 py-1.5 rounded-control text-xs font-semibold border ${statusFilter === st
                ? 'bg-[var(--nearly-midnight)] text-white border-[var(--nearly-midnight)]'
                : 'bg-surface text-ink border-border'}`}>
              {st}
            </button>))}
        </div>
      </div>

      {visibleItems.length === 0 ? (<EmptyState title="No businesses in this queue" description="All matching business verification submissions have been processed."/>) : (<div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-xs text-ink-muted uppercase">
                  <th className="p-4 font-semibold">Business</th>
                  <th className="p-4 font-semibold">Categories</th>
                  <th className="p-4 font-semibold">Documents</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visibleItems.map((item) => (<tr key={item.businessId}>
                    <td className="p-4">
                      <div className="font-bold text-ink">{item.businessName}</div>
                      <div className="text-xs text-ink-muted">
                        {item.ownerEmail} · {item.city}
                      </div>
                    </td>
                    <td className="p-4 text-xs text-ink">{item.categories.join(', ')}</td>
                    <td className="p-4 text-xs text-ink-muted max-w-xs">{item.documentsSummary}</td>
                    <td className="p-4">
                      <StatusBadge tone={item.status === 'VERIFIED'
                    ? 'success'
                    : item.status === 'REJECTED'
                        ? 'danger'
                        : 'warning'} icon={item.status === 'VERIFIED'
                    ? 'verified'
                    : item.status === 'REJECTED'
                        ? 'danger'
                        : 'clock'} label={item.status}/>
                    </td>
                    <td className="p-4 text-right">
                      {item.status === 'PENDING' ? (<div className="inline-flex items-center gap-2">
                          <Button size="sm" variant="secondary" loading={processingId === item.businessId} onClick={() => handleApprove(item)} leftIcon={<CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true"/>}>
                            Approve
                          </Button>
                          <Button size="sm" variant="danger" onClick={() => setRejectTarget(item)} leftIcon={<XCircle className="w-3.5 h-3.5" aria-hidden="true"/>}>
                            Reject
                          </Button>
                        </div>) : (<span className="text-xs text-ink-muted">Reviewed</span>)}
                    </td>
                  </tr>))}
              </tbody>
            </table>
          </div>
        </div>)}

      <Modal open={Boolean(rejectTarget)} onClose={() => setRejectTarget(null)} title={`Reject ${rejectTarget?.businessName ?? ''}`} description="Provide a clear reason so the merchant can fix and resubmit.">
        <form onSubmit={handleReject} className="space-y-4">
          <div>
            <label htmlFor="reject-reason" className="block text-sm font-semibold text-ink mb-1.5">
              Rejection reason
            </label>
            <textarea id="reject-reason" required rows={3} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="e.g. Storefront address proof did not match branch coordinates." className="w-full p-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Confirm rejection
            </Button>
          </div>
        </form>
      </Modal>
    </div>);
};

