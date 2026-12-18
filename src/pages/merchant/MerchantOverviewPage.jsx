import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Building2, Eye, Film, Navigation, Plus, QrCode, Radio, Users, } from 'lucide-react';
import { realtimeClient } from '@/api/realtime';
import { discoveryApi, merchantApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { ChartPanel } from '@/components/ui/ChartPanel';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';

export const MerchantOverviewPage = () => {
    const { user, isAuthenticated } = useAuth();
    const [business, setBusiness] = useState(null);
    const [analytics, setAnalytics] = useState(null);
    const [subscription, setSubscription] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastRealtimeAt, setLastRealtimeAt] = useState(null);

    const isMerchantRole = user?.role === 'MERCHANT_OWNER' || user?.role === 'MERCHANT_STAFF';

    const loadOverview = useCallback(async () => {
        if (!isAuthenticated || !isMerchantRole) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const [anaRes, subRes] = await Promise.all([
                merchantApi.getAnalytics({}),
                merchantApi.getSubscription(),
            ]);
            setAnalytics(anaRes);
            setSubscription(subRes);
            const bizId = user?.businessId || anaRes.businessId;
            if (bizId) {
                const biz = await discoveryApi.getBusiness(bizId);
                setBusiness(biz);
            }
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load merchant overview.');
        }
        finally {
            setLoading(false);
        }
    }, [isAuthenticated, isMerchantRole, user?.businessId]);

    useEffect(() => {
        void loadOverview();
    }, [loadOverview]);

    useEffect(() => {
        if (!isAuthenticated || !isMerchantRole)
            return;
        const unsubEvents = realtimeClient.subscribe((evt) => {
            if (evt.eventType === 'redemption.created' ||
                evt.eventType === 'analytics.summary.updated' ||
                evt.eventType === 'offer.published' ||
                evt.eventType === 'offer.paused') {
                setLastRealtimeAt(new Date(evt.occurredAt).toLocaleTimeString());
                void loadOverview();
            }
        });
        const unsubReconnect = realtimeClient.onReconnect(() => {
            void loadOverview();
        });
        return () => {
            unsubEvents();
            unsubReconnect();
        };
    }, [isAuthenticated, isMerchantRole, loadOverview]);

    if (!isAuthenticated || !isMerchantRole) {
        return (<EmptyState title="Sign in with a Merchant account" description="Access your business profile, branches, video uploads, offers, subscription plan, and live engagement analytics." actionLabel="Sign in" onAction={() => window.location.assign('/login')} icon={<Building2 className="w-6 h-6" aria-hidden="true"/>}/>);
    }

    if (loading) {
        return (<div className="space-y-4">
        <SkeletonCard variant="row"/>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonCard variant="row"/>
          <SkeletonCard variant="row"/>
          <SkeletonCard variant="row"/>
          <SkeletonCard variant="row"/>
        </div>
      </div>);
    }

    if (error)
        return <ErrorState message={error} onRetry={loadOverview}/>;

    const metrics = [
        {
            label: 'Video views',
            value: analytics?.totals.videoViews ?? 0,
            helper: 'Distinct short-video plays',
            icon: Eye,
        },
        {
            label: 'Profile visits',
            value: analytics?.totals.profileVisits ?? 0,
            helper: 'Business page opens',
            icon: Users,
        },
        {
            label: 'Navigation intent',
            value: analytics?.totals.navigationIntents ?? 0,
            helper: 'Directions taps (not verified visits)',
            icon: Navigation,
        },
        {
            label: 'Verified redemptions',
            value: analytics?.totals.verifiedRedemptions ?? 0,
            helper: 'Single-use confirmed tokens',
            icon: QrCode,
        },
    ];

    return (<div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-ink">
              {business?.name ?? 'Merchant Overview'}
            </h1>
            {business?.verificationStatus === 'VERIFIED' ? (<StatusBadge tone="success" icon="verified" label="Verified"/>) : (<StatusBadge tone="warning" icon="clock" label="Verification pending"/>)}
            {subscription ? (<StatusBadge tone="info" icon="info" label={`${subscription.planCode} plan`}/>) : null}
          </div>
          <p className="text-sm text-ink-muted mt-1 flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-[var(--color-teal-ink)]" aria-hidden="true"/>
            <span>
              {lastRealtimeAt
            ? `Live update received at ${lastRealtimeAt}`
            : 'Connected for live campaign and redemption updates'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/merchant/videos">
            <Button variant="outline" leftIcon={<Film className="w-4 h-4" aria-hidden="true"/>}>
              Upload video
            </Button>
          </Link>
          <Link to="/merchant/offers">
            <Button variant="primary" leftIcon={<Plus className="w-4 h-4" aria-hidden="true"/>}>
              Create offer
            </Button>
          </Link>
        </div>
      </div>

      {/* Distinct Funnel Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => {
            const Icon = m.icon;
            return (<div key={m.label} className="surface-card p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                <span>{m.label}</span>
                <Icon className="w-4 h-4 text-ink" aria-hidden="true"/>
              </div>
              <div className="text-3xl font-bold text-ink tabular-nums">
                {m.value.toLocaleString()}
              </div>
              <p className="text-xs text-ink-muted">{m.helper}</p>
            </div>);
        })}
      </div>

      {analytics?.series ? (<ChartPanel title="7-day engagement trend" subtitle="Aggregate metrics only—no individual customer coordinates are recorded." data={analytics.series}/>) : null}

      {/* Quick status cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="surface-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Active offers ({business?.offers.length ?? 0})</h2>
            <Link to="/merchant/offers" className="text-xs font-semibold text-[var(--color-coral-ink)] hover:underline">
              Manage offers
            </Link>
          </div>
          <ul className="divide-y divide-border text-sm">
            {(business?.offers ?? []).slice(0, 4).map((offer) => (<li key={offer.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-ink truncate">{offer.title}</p>
                  <p className="text-xs text-ink-muted">{offer.discountLabel}</p>
                </div>
                <StatusBadge tone={offer.status === 'PUBLISHED' ? 'success' : 'warning'} icon={offer.status === 'PUBLISHED' ? 'success' : 'clock'} label={offer.status}/>
              </li>))}
          </ul>
        </div>

        <div className="surface-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Subscription &amp; reach</h2>
            <Link to="/merchant/subscription" className="text-xs font-semibold text-[var(--color-coral-ink)] hover:underline">
              View plan
            </Link>
          </div>
          {subscription ? (<div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Current tier</span>
                <span className="font-bold text-ink inline-flex items-center gap-1">
                  <BadgeCheck className="w-4 h-4 text-[var(--color-teal-ink)]" aria-hidden="true"/>
                  {subscription.configurationSnapshot.displayName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Eligible candidate radius</span>
                <span className="font-semibold text-ink tabular-nums">
                  {subscription.configurationSnapshot.maxRadiusMeters} m
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Active offer quota</span>
                <span className="font-semibold text-ink tabular-nums">
                  {business?.offers.filter((o) => o.status === 'PUBLISHED').length ?? 0} /{' '}
                  {subscription.configurationSnapshot.maxActiveOffers}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Status</span>
                <StatusBadge tone="success" icon="success" label={subscription.status}/>
              </div>
            </div>) : null}
        </div>
      </div>
    </div>);
};

