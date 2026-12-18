import React, { useCallback, useEffect, useState } from 'react';
import { PauseCircle, PlayCircle, Plus, Tag } from 'lucide-react';
import { discoveryApi, merchantApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { ErrorState, SkeletonCard } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatExpiryCountdown } from '@/utils/format';

export const MerchantOffersPage = () => {
    const { user } = useAuth();
    const { pushToast } = useToast();

    const [business, setBusiness] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [discountType, setDiscountType] = useState('PERCENTAGE');
    const [discountValue, setDiscountValue] = useState('20');
    const [terms, setTerms] = useState('Valid in-store during open hours. One redemption per user.');
    const [redemptionMethod, setRedemptionMethod] = useState('QR_TOKEN');
    const [startAt, setStartAt] = useState(() => new Date().toISOString().slice(0, 16));
    const [endAt, setEndAt] = useState(() => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16));
    const [submitting, setSubmitting] = useState(false);

    const loadOffers = useCallback(async () => {
        if (!user?.businessId) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const biz = await discoveryApi.getBusiness(user.businessId);
            setBusiness(biz);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load offers.');
        }
        finally {
            setLoading(false);
        }
    }, [user?.businessId]);

    useEffect(() => {
        void loadOffers();
    }, [loadOffers]);

    const handleCreateOffer = async (e) => {
        e.preventDefault();
        if (!business)
            return;
        const startMs = new Date(startAt).getTime();
        const endMs = new Date(endAt).getTime();
        if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
            pushToast({
                title: 'Invalid offer dates',
                description: 'End date and time must be strictly after start date and time.',
                tone: 'warning',
            });
            return;
        }
        setSubmitting(true);
        try {
            await merchantApi.createOffer({
                businessId: business.id,
                branchId: business.branches[0]?.id ?? '',
                title,
                description,
                category: business.categories[0] ?? 'Restaurants & Cafes',
                discountType,
                discountValue: Number(discountValue),
                terms,
                startAt: new Date(startAt).toISOString(),
                endAt: new Date(endAt).toISOString(),
                redemptionMethod,
            });
            pushToast({ title: 'Offer created and published', tone: 'success' });
            setTitle('');
            setDescription('');
            await loadOffers();
        }
        catch (err) {
            pushToast({
                title: 'Could not create offer',
                description: err instanceof Error ? err.message : undefined,
                tone: 'error',
            });
        }
        finally {
            setSubmitting(false);
        }
    };

    const handleTogglePause = async (offer) => {
        const nextStatus = offer.status === 'PAUSED' ? 'PUBLISHED' : 'PAUSED';
        try {
            await merchantApi.updateOffer(offer.id, { status: nextStatus });
            pushToast({
                title: nextStatus === 'PAUSED' ? 'Offer paused' : 'Offer resumed',
                tone: 'info',
            });
            await loadOffers();
        }
        catch {
            pushToast({ title: 'Could not update offer status', tone: 'error' });
        }
    };

    if (loading)
        return <SkeletonCard variant="row"/>;
    if (error)
        return <ErrorState message={error} onRetry={loadOffers}/>;

    return (<div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">Offers &amp; campaigns</h1>
        <p className="text-sm text-ink-muted mt-1">
          Create honest, time-bounded offers with live preview and instant pause controls.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Creation Wizard */}
        <form onSubmit={handleCreateOffer} className="lg:col-span-7 surface-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-ink flex items-center gap-2">
            <Plus className="w-5 h-5" aria-hidden="true"/>
            <span>Create new offer</span>
          </h2>

          <div>
            <label htmlFor="offer-title" className="block text-sm font-semibold text-ink mb-1">
              Offer headline
            </label>
            <input id="offer-title" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 20% off weekday pour-over flights" className="w-full h-10 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>

          <div>
            <label htmlFor="offer-desc" className="block text-sm font-semibold text-ink mb-1">
              Description
            </label>
            <textarea id="offer-desc" required rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Explain what is included clearly without exaggerated claims..." className="w-full p-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="offer-dtype" className="block text-xs font-semibold text-ink mb-1">
                Discount type
              </label>
              <select id="offer-dtype" value={discountType} onChange={(e) => setDiscountType(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink">
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FLAT">Flat INR off</option>
                <option value="BOGO">Buy 1 Get 1</option>
                <option value="EXPERIENCE">Special Experience</option>
              </select>
            </div>
            <div>
              <label htmlFor="offer-dval" className="block text-xs font-semibold text-ink mb-1">
                Value
              </label>
              <input id="offer-dval" type="number" min={1} required value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink tabular-nums"/>
            </div>
            <div>
              <label htmlFor="offer-method" className="block text-xs font-semibold text-ink mb-1">
                Redemption method
              </label>
              <select id="offer-method" value={redemptionMethod} onChange={(e) => setRedemptionMethod(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink">
                <option value="QR_TOKEN">Single-use QR / Token</option>
                <option value="COUPON_CODE">Coupon code</option>
                <option value="MERCHANT_CONFIRMATION">Staff confirmation</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="offer-start" className="block text-xs font-semibold text-ink mb-1">
                Starts at
              </label>
              <input id="offer-start" type="datetime-local" required value={startAt} onChange={(e) => setStartAt(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
            </div>
            <div>
              <label htmlFor="offer-end" className="block text-xs font-semibold text-ink mb-1">
                Ends at
              </label>
              <input id="offer-end" type="datetime-local" required value={endAt} onChange={(e) => setEndAt(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
            </div>
          </div>

          <div>
            <label htmlFor="offer-terms" className="block text-sm font-semibold text-ink mb-1">
              Terms &amp; exclusions
            </label>
            <textarea id="offer-terms" required rows={2} value={terms} onChange={(e) => setTerms(e.target.value)} className="w-full p-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>

          <Button type="submit" size="lg" loading={submitting} disabled={!business}>
            Publish offer
          </Button>
        </form>

        {/* Live Card Preview */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="surface-card p-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Customer card preview
            </p>
            <div className="p-4 rounded-card border border-border bg-canvas space-y-2.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-badge bg-[var(--nearly-lime)] text-[var(--nearly-midnight)] text-xs font-bold tabular-nums">
                <Tag className="w-3.5 h-3.5" aria-hidden="true"/>
                <span>
                  {discountType === 'PERCENTAGE'
            ? `${discountValue}% OFF`
            : discountType === 'FLAT'
                ? `₹${discountValue} OFF`
                : discountType}
                </span>
              </span>
              <p className="text-xs font-semibold text-ink-muted">
                {business?.name ?? 'Your Business'}
              </p>
              <h3 className="text-base font-bold text-ink">
                {title || 'Your offer headline appears here'}
              </h3>
              <p className="text-sm text-ink-muted">
                {description || 'Clear description and conditions appear here.'}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Existing Campaigns */}
      <section className="surface-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-ink">
          Your offers ({business?.offers.length ?? 0})
        </h2>
        <div className="divide-y divide-border">
          {(business?.offers ?? []).map((offer) => {
            const expiry = formatExpiryCountdown(offer.endAt);
            return (<div key={offer.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-ink">{offer.title}</h3>
                    <StatusBadge tone={offer.status === 'PUBLISHED'
                    ? 'success'
                    : offer.status === 'PAUSED'
                        ? 'warning'
                        : 'danger'} icon={offer.status === 'PUBLISHED' ? 'success' : 'clock'} label={offer.status}/>
                  </div>
                  <p className="text-xs text-ink-muted">
                    {offer.discountLabel} · {expiry.label} · {offer.redeemedCount ?? 0} redemptions
                  </p>
                </div>

                {offer.status === 'PUBLISHED' || offer.status === 'PAUSED' ? (<Button variant="outline" size="sm" onClick={() => handleTogglePause(offer)} leftIcon={offer.status === 'PAUSED' ? (<PlayCircle className="w-4 h-4" aria-hidden="true"/>) : (<PauseCircle className="w-4 h-4" aria-hidden="true"/>)}>
                    {offer.status === 'PAUSED' ? 'Resume' : 'Pause'}
                  </Button>) : null}
              </div>);
        })}
        </div>
      </section>
    </div>);
};

