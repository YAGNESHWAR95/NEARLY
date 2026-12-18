import React, { useCallback, useEffect, useState } from 'react';
import { Check, CreditCard, Info } from 'lucide-react';
import { merchantApi, subscriptionApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { ErrorState, SkeletonCard } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/context/ToastContext';
import { formatCurrencyInr } from '@/utils/format';

export const MerchantSubscriptionPage = () => {
    const { pushToast } = useToast();
    const [subscription, setSubscription] = useState(null);
    const [plans, setPlans] = useState([]);
    const [billingPeriod, setBillingPeriod] = useState('MONTHLY');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [switchingPlan, setSwitchingPlan] = useState(null);

    const loadSubscription = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [sub, planList] = await Promise.all([
                merchantApi.getSubscription(),
                subscriptionApi.getPlans(),
            ]);
            setSubscription(sub);
            setPlans(planList.items.filter((p) => p.active));
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load subscription details.');
        }
        finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadSubscription();
    }, [loadSubscription]);

    const handleCheckout = async (planCode) => {
        setSwitchingPlan(planCode);
        try {
            const res = await merchantApi.checkoutSubscription({ planCode, billingPeriod });
            setSubscription(res.subscription);
            pushToast({
                title: `Plan updated to ${planCode}`,
                description: 'Reach quotas and billing state are verified server-side.',
                tone: 'success',
            });
        }
        catch (err) {
            pushToast({
                title: 'Subscription change failed',
                description: err instanceof Error ? err.message : undefined,
                tone: 'error',
            });
        }
        finally {
            setSwitchingPlan(null);
        }
    };

    if (loading)
        return <SkeletonCard variant="row"/>;
    if (error) {
        if (error.toLowerCase().includes('create your business') || error.toLowerCase().includes('business')) {
            return (<ErrorState title="Business profile required" message={error} onRetry={() => window.location.assign('/merchant/business')}/>);
        }
        return <ErrorState message={error} onRetry={loadSubscription}/>;
    }

    return (<div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">Subscription &amp; reach plans</h1>
          <p className="text-sm text-ink-muted mt-1">
            Plans configure campaign eligibility radius, quotas, and analytics depth—never guaranteed
            views.
          </p>
        </div>

        <div className="inline-flex rounded-control border border-border bg-surface p-1 text-xs font-semibold">
          <button type="button" onClick={() => setBillingPeriod('MONTHLY')} className={`px-3 py-1.5 rounded-badge ${billingPeriod === 'MONTHLY'
            ? 'bg-[var(--nearly-midnight)] text-white'
            : 'text-ink-muted'}`}>
            Monthly
          </button>
          <button type="button" onClick={() => setBillingPeriod('YEARLY')} className={`px-3 py-1.5 rounded-badge ${billingPeriod === 'YEARLY'
            ? 'bg-[var(--nearly-midnight)] text-white'
            : 'text-ink-muted'}`}>
            Yearly
          </button>
        </div>
      </div>

      {/* Current Subscription Summary */}
      {subscription ? (<section className="surface-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Current active plan
              </span>
              <StatusBadge tone="success" icon="success" label={subscription.status}/>
            </div>
            <h2 className="text-xl font-bold text-ink">
              {subscription.configurationSnapshot.displayName} (
              {subscription.configurationSnapshot.maxRadiusMeters} m candidate radius)
            </h2>
            <p className="text-xs text-ink-muted">
              Current cycle ends {new Date(subscription.endsAt).toLocaleDateString()}. Plan limits
              are snapshotted per billing cycle.
            </p>
          </div>
          <div className="text-left md:text-right">
            <div className="text-2xl font-bold text-ink tabular-nums">
              {formatCurrencyInr(subscription.configurationSnapshot.priceInr)}
              <span className="text-xs font-normal text-ink-muted"> / month</span>
            </div>
          </div>
        </section>) : null}

      {/* Transparency notice */}
      <div className="surface-card p-4 flex items-start gap-3 bg-info-bg/50 border-[var(--color-info-border)]">
        <Info className="w-5 h-5 text-info shrink-0 mt-0.5" aria-hidden="true"/>
        <p className="text-xs text-ink leading-relaxed">
          Candidate radius defines server-side geospatial eligibility for your campaigns. Ranking
          still prioritizes relevance, freshness, moderation status, and frequency caps.
        </p>
      </div>

      {/* Plan Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {plans.map((plan) => {
            const isCurrent = subscription?.planCode === plan.planCode;
            const displayPrice = billingPeriod === 'YEARLY' ? Math.round(plan.priceInr * 10) : plan.priceInr;

            return (<div key={plan.planCode} className={`surface-card p-5 flex flex-col justify-between gap-5 ${isCurrent ? 'ring-2 ring-[var(--nearly-midnight)]' : ''}`}>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-ink">{plan.displayName}</h3>
                  {isCurrent ? <StatusBadge tone="discovery" label="Current"/> : null}
                </div>

                <div className="text-2xl font-bold text-ink tabular-nums">
                  {formatCurrencyInr(displayPrice)}
                  <span className="text-xs font-normal text-ink-muted">
                    /{billingPeriod === 'YEARLY' ? 'yr' : 'mo'}
                  </span>
                </div>

                <ul className="space-y-2 text-xs text-ink pt-2 border-t border-border">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[var(--color-teal-ink)] shrink-0" aria-hidden="true"/>
                    <span className="tabular-nums">{plan.maxRadiusMeters} m candidate radius</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[var(--color-teal-ink)] shrink-0" aria-hidden="true"/>
                    <span className="tabular-nums">Up to {plan.maxActiveOffers} active offers</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[var(--color-teal-ink)] shrink-0" aria-hidden="true"/>
                    <span className="tabular-nums">{plan.maxVideosPerMonth} videos / month</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[var(--color-teal-ink)] shrink-0" aria-hidden="true"/>
                    <span>{plan.analyticsLevel} analytics</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[var(--color-teal-ink)] shrink-0" aria-hidden="true"/>
                    <span className="tabular-nums">Up to {plan.branchLimit} branches</span>
                  </li>
                </ul>
              </div>

              <Button variant={isCurrent ? 'outline' : 'primary'} disabled={isCurrent} loading={switchingPlan === plan.planCode} onClick={() => handleCheckout(plan.planCode)}>
                {isCurrent ? 'Active plan' : `Select ${plan.displayName}`}
              </Button>
            </div>);
        })}
      </div>

      {/* Billing History */}
      {subscription && subscription.invoices.length > 0 ? (<section className="surface-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-ink flex items-center gap-2">
            <CreditCard className="w-5 h-5" aria-hidden="true"/>
            <span>Billing history</span>
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-border text-xs text-ink-muted uppercase">
                  <th className="py-2 pr-4 font-semibold">Date</th>
                  <th className="py-2 pr-4 font-semibold">Description</th>
                  <th className="py-2 pr-4 font-semibold">Status</th>
                  <th className="py-2 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border tabular-nums">
                {subscription.invoices.map((inv) => (<tr key={inv.id}>
                    <td className="py-3 pr-4 text-ink">
                      {new Date(inv.date).toLocaleDateString()}
                    </td>
                    <td className="py-3 pr-4 text-ink">{inv.description}</td>
                    <td className="py-3 pr-4">
                      <StatusBadge tone={inv.status === 'PAID' ? 'success' : 'warning'} icon={inv.status === 'PAID' ? 'success' : 'clock'} label={inv.status}/>
                    </td>
                    <td className="py-3 text-right font-semibold text-ink">
                      {formatCurrencyInr(inv.amountInr)}
                    </td>
                  </tr>))}
              </tbody>
            </table>
          </div>
        </section>) : null}
    </div>);
};

