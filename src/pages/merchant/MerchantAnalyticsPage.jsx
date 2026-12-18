import React, { useCallback, useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { discoveryApi, merchantApi } from '@/api/services';
import { ChartPanel } from '@/components/ui/ChartPanel';
import { ErrorState, SkeletonCard } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';

export const MerchantAnalyticsPage = () => {
    const { user } = useAuth();
    const [analytics, setAnalytics] = useState(null);
    const [branches, setBranches] = useState([]);
    const [branchId, setBranchId] = useState('');
    const [fromDate, setFromDate] = useState(() => new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
    const [toDate, setToDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadAnalytics = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await merchantApi.getAnalytics({
                from: fromDate,
                to: toDate,
                branchId: branchId || undefined,
            });
            setAnalytics(res);
            if (user?.businessId && branches.length === 0) {
                const biz = await discoveryApi.getBusiness(user.businessId);
                setBranches(biz.branches);
            }
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load analytics.');
        }
        finally {
            setLoading(false);
        }
    }, [branchId, branches.length, fromDate, toDate, user?.businessId]);

    useEffect(() => {
        void loadAnalytics();
    }, [loadAnalytics]);

    if (loading)
        return <SkeletonCard variant="row"/>;
    if (error)
        return <ErrorState message={error} onRetry={loadAnalytics}/>;

    return (<div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">Engagement analytics</h1>
          <p className="text-sm text-ink-muted mt-1">
            Understand video reach, profile visits, navigation intent, and verified redemptions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div>
            <label htmlFor="ana-from" className="block text-[11px] font-semibold text-ink-muted">
              From
            </label>
            <input id="ana-from" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="h-9 px-2.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-xs text-ink"/>
          </div>
          <div>
            <label htmlFor="ana-to" className="block text-[11px] font-semibold text-ink-muted">
              To
            </label>
            <input id="ana-to" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="h-9 px-2.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-xs text-ink"/>
          </div>
          <div>
            <label htmlFor="ana-branch" className="block text-[11px] font-semibold text-ink-muted">
              Branch
            </label>
            <select id="ana-branch" value={branchId} onChange={(e) => setBranchId(e.target.value)} className="h-9 px-2.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-xs text-ink">
              <option value="">All branches</option>
              {branches.map((b) => (<option key={b.id} value={b.id}>
                  {b.name}
                </option>))}
            </select>
          </div>
        </div>
      </div>

      {/* Privacy assurance */}
      <div className="surface-card p-4 flex items-start gap-3 bg-surface-muted/60">
        <ShieldCheck className="w-5 h-5 text-[var(--color-teal-ink)] shrink-0 mt-0.5" aria-hidden="true"/>
        <p className="text-xs text-ink-muted leading-relaxed">
          <strong className="text-ink">Aggregate privacy guarantee:</strong> NEARLY reports
          aggregated funnel counts only. Individual customer coordinates, identities, and movement
          histories are never exposed to merchants.
        </p>
      </div>

      {analytics?.series ? (<ChartPanel title="Funnel performance by day" subtitle="Navigation intent counts directions taps; verified redemptions require single-use token verification." data={analytics.series}/>) : null}

      <section className="surface-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-ink">Campaign breakdown</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border text-xs text-ink-muted uppercase">
                <th className="py-2.5 pr-4 font-semibold">Offer campaign</th>
                <th className="py-2.5 pr-4 font-semibold">Status</th>
                <th className="py-2.5 pr-4 font-semibold text-right">Views</th>
                <th className="py-2.5 pr-4 font-semibold text-right">Directions</th>
                <th className="py-2.5 font-semibold text-right">Redemptions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border tabular-nums">
              {(analytics?.campaignPerformance ?? []).map((row) => (<tr key={row.offerId}>
                  <td className="py-3 pr-4 font-semibold text-ink">{row.title}</td>
                  <td className="py-3 pr-4">
                    <StatusBadge tone={row.status === 'PUBLISHED' ? 'success' : 'warning'} icon={row.status === 'PUBLISHED' ? 'success' : 'clock'} label={row.status}/>
                  </td>
                  <td className="py-3 pr-4 text-right text-ink">{row.views.toLocaleString()}</td>
                  <td className="py-3 pr-4 text-right text-ink">
                    {row.navigationIntents.toLocaleString()}
                  </td>
                  <td className="py-3 text-right font-bold text-[var(--color-teal-ink)]">
                    {row.redemptions.toLocaleString()}
                  </td>
                </tr>))}
            </tbody>
          </table>
        </div>
      </section>
    </div>);
};

