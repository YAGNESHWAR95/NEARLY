import React, { useCallback, useEffect, useState } from 'react';
import { Check, ShieldOff, Trash2 } from 'lucide-react';
import { adminApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/context/ToastContext';

export const AdminModerationPage = () => {
    const { pushToast } = useToast();
    const [reports, setReports] = useState([]);
    const [typeFilter, setTypeFilter] = useState('ALL');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [selectedReport, setSelectedReport] = useState(null);
    const [decision, setDecision] = useState('REMOVED');
    const [reason, setReason] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const loadReports = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await adminApi.getReports();
            setReports(res.items);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load moderation reports.');
        }
        finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadReports();
    }, [loadReports]);

    const openActionModal = (report, nextDecision) => {
        setSelectedReport(report);
        setDecision(nextDecision);
        setReason('');
    };

    const handleModerate = async (e) => {
        e.preventDefault();
        if (!selectedReport)
            return;
        setSubmitting(true);
        try {
            await adminApi.moderateContent(selectedReport.targetId, { decision, reason });
            pushToast({
                title: `Content marked ${decision}`,
                description: 'Audit record created.',
                tone: 'success',
            });
            setSelectedReport(null);
            await loadReports();
        }
        catch {
            pushToast({ title: 'Moderation update failed', tone: 'error' });
        }
        finally {
            setSubmitting(false);
        }
    };

    const visibleReports = reports.filter((r) => typeFilter === 'ALL' ? true : r.targetType === typeFilter);

    if (loading)
        return <SkeletonCard variant="row"/>;
    if (error)
        return <ErrorState message={error} onRetry={loadReports}/>;

    return (<div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">
            Video, offer &amp; report moderation
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Review flagged offers, short videos, and business profiles with auditable decisions.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'OFFER', 'VIDEO', 'BUSINESS'].map((t) => (<button key={t} type="button" onClick={() => setTypeFilter(t)} className={`px-3 py-1.5 rounded-control text-xs font-semibold border ${typeFilter === t
                ? 'bg-[var(--nearly-midnight)] text-white border-[var(--nearly-midnight)]'
                : 'bg-surface text-ink border-border'}`}>
              {t}
            </button>))}
        </div>
      </div>

      {visibleReports.length === 0 ? (<EmptyState title="No reports in this category" description="There are no flagged items matching your selected filter."/>) : (<div className="space-y-3">
          {visibleReports.map((rep) => (<div key={rep.id} className="surface-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone="neutral" label={rep.targetType}/>
                  <StatusBadge tone={rep.status === 'OPEN'
                    ? 'warning'
                    : rep.status === 'REMOVED'
                        ? 'danger'
                        : 'success'} icon={rep.status === 'OPEN' ? 'warning' : 'success'} label={rep.status}/>
                  <span className="text-xs text-ink-muted tabular-nums">
                    {new Date(rep.reportedAt).toLocaleString()}
                  </span>
                </div>
                <h2 className="text-base font-bold text-ink">
                  {rep.targetTitle} — <span className="font-normal text-ink-muted">{rep.businessName}</span>
                </h2>
                <p className="text-sm text-ink">
                  <strong>Reason:</strong> {rep.reason}
                </p>
                <p className="text-xs text-ink-muted">{rep.details}</p>
              </div>

              {rep.status === 'OPEN' ? (<div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button size="sm" variant="outline" onClick={() => openActionModal(rep, 'DISMISSED')} leftIcon={<Check className="w-3.5 h-3.5" aria-hidden="true"/>}>
                    Dismiss report
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => openActionModal(rep, 'APPROVED')} leftIcon={<ShieldOff className="w-3.5 h-3.5" aria-hidden="true"/>}>
                    Keep content
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => openActionModal(rep, 'REMOVED')} leftIcon={<Trash2 className="w-3.5 h-3.5" aria-hidden="true"/>}>
                    Remove content
                  </Button>
                </div>) : null}
            </div>))}
        </div>)}

      <Modal open={Boolean(selectedReport)} onClose={() => setSelectedReport(null)} title={`Confirm decision: ${decision}`} description="Moderation decisions are logged in the immutable audit trail.">
        <form onSubmit={handleModerate} className="space-y-4">
          <div>
            <label htmlFor="mod-reason" className="block text-sm font-semibold text-ink mb-1.5">
              Moderation note
            </label>
            <textarea id="mod-reason" required rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Document the policy basis for this decision..." className="w-full p-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSelectedReport(null)}>
              Cancel
            </Button>
            <Button type="submit" variant={decision === 'REMOVED' ? 'danger' : 'primary'} loading={submitting}>
              Confirm {decision}
            </Button>
          </div>
        </form>
      </Modal>
    </div>);
};

