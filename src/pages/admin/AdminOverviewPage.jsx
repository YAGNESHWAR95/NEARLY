import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ScrollText, ShieldAlert, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { adminApi } from '@/api/services';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';

export const AdminOverviewPage = () => {
    const { user, isAuthenticated } = useAuth();
    const isAdminRole = user?.role === 'ADMIN' || user?.role === 'MODERATOR';

    const [verifications, setVerifications] = useState([]);
    const [reports, setReports] = useState([]);
    const [plans, setPlans] = useState([]);
    const [auditLogs, setAuditLogs] = useState([]);
    const [platformStats, setPlatformStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadAdminOverview = useCallback(async () => {
        if (!isAuthenticated || !isAdminRole) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const [verRes, repRes, planRes, audRes, anaRes] = await Promise.all([
                adminApi.getVerifications(),
                adminApi.getReports(),
                adminApi.getPlans(),
                adminApi.getAuditLogs(),
                adminApi.getAnalytics().catch(() => null),
            ]);
            setVerifications(verRes.items);
            setReports(repRes.items);
            setPlans(planRes.items);
            setAuditLogs(audRes.items);
            setPlatformStats(anaRes);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load admin console.');
        }
        finally {
            setLoading(false);
        }
    }, [isAdminRole, isAuthenticated]);

    useEffect(() => {
        void loadAdminOverview();
    }, [loadAdminOverview]);

    if (!isAuthenticated || !isAdminRole) {
        return (<EmptyState title="Admin or Moderator access required" description="Sign in with an Admin or Moderator account to review business verifications, reports, subscription plans, and audit logs." actionLabel="Sign in" onAction={() => window.location.assign('/login')} icon={<ShieldCheck className="w-6 h-6" aria-hidden="true"/>}/>);
    }

    if (loading) {
        return (<div className="space-y-4">
        <SkeletonCard variant="row"/>
        <SkeletonCard variant="row"/>
      </div>);
    }

    if (error)
        return <ErrorState message={error} onRetry={loadAdminOverview}/>;

    const pendingVerifications = verifications.filter((v) => v.status === 'PENDING').length;
    const openReports = reports.filter((r) => r.status === 'OPEN').length;

    return (<div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">Platform governance &amp; health</h1>
        <p className="text-sm text-ink-muted mt-1">
          Verify businesses, moderate reported content, manage reach plans, and inspect audit logs.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/admin/verifications" className="surface-card p-5 space-y-2 hover:shadow-elevated">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>Pending verifications</span>
            <ShieldCheck className="w-4 h-4 text-ink" aria-hidden="true"/>
          </div>
          <div className="text-3xl font-bold text-ink tabular-nums">{pendingVerifications}</div>
          <StatusBadge tone={pendingVerifications > 0 ? 'warning' : 'success'} icon={pendingVerifications > 0 ? 'clock' : 'success'} label={pendingVerifications > 0 ? 'Needs review' : 'Queue clear'}/>
        </Link>

        <Link to="/admin/moderation" className="surface-card p-5 space-y-2 hover:shadow-elevated">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>Open moderation reports</span>
            <ShieldAlert className="w-4 h-4 text-ink" aria-hidden="true"/>
          </div>
          <div className="text-3xl font-bold text-ink tabular-nums">{openReports}</div>
          <StatusBadge tone={openReports > 0 ? 'danger' : 'success'} icon={openReports > 0 ? 'warning' : 'success'} label={openReports > 0 ? 'Action required' : 'All resolved'}/>
        </Link>

        <Link to="/admin/plans" className="surface-card p-5 space-y-2 hover:shadow-elevated">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>Configured plan tiers</span>
            <SlidersHorizontal className="w-4 h-4 text-ink" aria-hidden="true"/>
          </div>
          <div className="text-3xl font-bold text-ink tabular-nums">{plans.length}</div>
          <p className="text-xs text-ink-muted">Silver, Gold, Diamond, Platinum</p>
        </Link>

        <Link to="/admin/audit" className="surface-card p-5 space-y-2 hover:shadow-elevated">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>Recent audit events</span>
            <ScrollText className="w-4 h-4 text-ink" aria-hidden="true"/>
          </div>
          <div className="text-3xl font-bold text-ink tabular-nums">{auditLogs.length}</div>
          <p className="text-xs text-ink-muted">Immutable admin trail</p>
        </Link>
      </div>

      {/* Platform Metrics */}
      {platformStats ? (<section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Platform statistics">
          <div className="surface-card p-4">
            <p className="text-xs text-ink-muted font-semibold">Total users</p>
            <p className="text-2xl font-bold text-ink tabular-nums mt-1">
              {platformStats.totalUsers}
            </p>
            <p className="text-xs text-ink-muted mt-0.5">
              {platformStats.activeCustomers} active customers
            </p>
          </div>
          <div className="surface-card p-4">
            <p className="text-xs text-ink-muted font-semibold">Registered merchants</p>
            <p className="text-2xl font-bold text-ink tabular-nums mt-1">
              {platformStats.registeredMerchants}
            </p>
            <p className="text-xs text-ink-muted mt-0.5">
              {platformStats.approvedBusinesses} verified businesses
            </p>
          </div>
          <div className="surface-card p-4">
            <p className="text-xs text-ink-muted font-semibold">Active offers</p>
            <p className="text-2xl font-bold text-ink tabular-nums mt-1">
              {platformStats.activeOffers}
            </p>
            <p className="text-xs text-ink-muted mt-0.5">Live in discovery</p>
          </div>
          <div className="surface-card p-4">
            <p className="text-xs text-ink-muted font-semibold">Published videos</p>
            <p className="text-2xl font-bold text-ink tabular-nums mt-1">
              {platformStats.publishedVideos}
            </p>
            <p className="text-xs text-ink-muted mt-0.5">Ready in video feed</p>
          </div>
        </section>) : null}

      {/* Recent Audit Snapshot */}
      <section className="surface-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">Latest administrative actions</h2>
          <Link to="/admin/audit" className="text-xs font-semibold text-[var(--color-coral-ink)] hover:underline">
            View full log
          </Link>
        </div>
        <div className="divide-y divide-border text-sm">
          {auditLogs.slice(0, 5).map((entry) => (<div key={entry.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-ink">{entry.summary}</p>
                <p className="text-xs text-ink-muted">
                  {entry.action} · {entry.targetType} ({entry.targetId})
                </p>
              </div>
              <span className="text-xs text-ink-muted tabular-nums shrink-0">
                {new Date(entry.occurredAt).toLocaleString()}
              </span>
            </div>))}
        </div>
      </section>
    </div>);
};

