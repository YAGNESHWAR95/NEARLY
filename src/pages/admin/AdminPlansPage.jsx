import React, { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { ErrorState, SkeletonCard } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/context/ToastContext';

export const AdminPlansPage = () => {
    const { pushToast } = useToast();
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [savingCode, setSavingCode] = useState(null);

    const loadPlans = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await adminApi.getPlans();
            setPlans(res.items);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load plan configurations.');
        }
        finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadPlans();
    }, [loadPlans]);

    const updateLocalPlan = (planCode, patch) => {
        setPlans((prev) => prev.map((p) => (p.planCode === planCode ? { ...p, ...patch } : p)));
    };

    const handleSavePlan = async (plan) => {
        setSavingCode(plan.planCode);
        try {
            await adminApi.updatePlan(plan.planCode, {
                priceInr: plan.priceInr,
                maxRadiusMeters: plan.maxRadiusMeters,
                maxActiveOffers: plan.maxActiveOffers,
                maxVideosPerMonth: plan.maxVideosPerMonth,
                branchLimit: plan.branchLimit,
                active: plan.active,
            });
            pushToast({
                title: `${plan.displayName} plan updated`,
                description: 'Existing subscription snapshots remain preserved.',
                tone: 'success',
            });
        }
        catch {
            pushToast({ title: 'Could not update plan', tone: 'error' });
        }
        finally {
            setSavingCode(null);
        }
    };

    if (loading)
        return <SkeletonCard variant="row"/>;
    if (error)
        return <ErrorState message={error} onRetry={loadPlans}/>;

    return (<div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">
          Subscription &amp; reach configuration
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Configure Silver, Gold, Diamond, and Platinum eligibility radii, quotas, and pricing
          without redeploying.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {plans.map((plan) => (<div key={plan.planCode} className="surface-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-ink">{plan.displayName}</h2>
                <p className="text-xs text-ink-muted">
                  {plan.planCode} · {plan.analyticsLevel} analytics
                </p>
              </div>
              <StatusBadge tone={plan.active ? 'success' : 'neutral'} icon={plan.active ? 'success' : 'clock'} label={plan.active ? 'Active' : 'Inactive'}/>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label htmlFor={`price-${plan.planCode}`} className="block font-semibold text-ink-muted mb-1">
                  Monthly price (INR)
                </label>
                <input id={`price-${plan.planCode}`} type="number" min={0} value={plan.priceInr} onChange={(e) => updateLocalPlan(plan.planCode, { priceInr: Number(e.target.value) })} className="w-full h-9 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink tabular-nums"/>
              </div>

              <div>
                <label htmlFor={`radius-${plan.planCode}`} className="block font-semibold text-ink-muted mb-1">
                  Candidate radius (m)
                </label>
                <input id={`radius-${plan.planCode}`} type="number" min={100} step={50} value={plan.maxRadiusMeters} onChange={(e) => updateLocalPlan(plan.planCode, { maxRadiusMeters: Number(e.target.value) })} className="w-full h-9 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink tabular-nums"/>
              </div>

              <div>
                <label htmlFor={`offers-${plan.planCode}`} className="block font-semibold text-ink-muted mb-1">
                  Max active offers
                </label>
                <input id={`offers-${plan.planCode}`} type="number" min={1} value={plan.maxActiveOffers} onChange={(e) => updateLocalPlan(plan.planCode, { maxActiveOffers: Number(e.target.value) })} className="w-full h-9 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink tabular-nums"/>
              </div>

              <div>
                <label htmlFor={`videos-${plan.planCode}`} className="block font-semibold text-ink-muted mb-1">
                  Videos / month
                </label>
                <input id={`videos-${plan.planCode}`} type="number" min={1} value={plan.maxVideosPerMonth} onChange={(e) => updateLocalPlan(plan.planCode, { maxVideosPerMonth: Number(e.target.value) })} className="w-full h-9 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink tabular-nums"/>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
                <input type="checkbox" checked={plan.active} onChange={(e) => updateLocalPlan(plan.planCode, { active: e.target.checked })}/>
                <span>Available for new checkouts</span>
              </label>

              <Button size="sm" loading={savingCode === plan.planCode} onClick={() => handleSavePlan(plan)} leftIcon={<Save className="w-3.5 h-3.5" aria-hidden="true"/>}>
                Save plan
              </Button>
            </div>
          </div>))}
      </div>
    </div>);
};

