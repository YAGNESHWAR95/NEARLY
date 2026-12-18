import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BadgeCheck, Bookmark, CheckCircle2, Clock, Flag, MapPin, Navigation, QrCode, Share2, ShieldAlert, } from 'lucide-react';
import { ApiError } from '@/api/client';
import { customerApi, discoveryApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ErrorState, SkeletonCard } from '@/components/ui/States';
import { SponsoredLabel, StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { buildExternalDirectionsUrl, formatDistance, formatExpiryCountdown, } from '@/utils/format';

export const OfferDetailPage = () => {
    const { offerId } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, isSaved, toggleSave } = useAuth();
    const { pushToast } = useToast();

    const [offer, setOffer] = useState(null);
    const [branch, setBranch] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [redemption, setRedemption] = useState(null);
    const [redeeming, setRedeeming] = useState(false);

    const [reportOpen, setReportOpen] = useState(false);
    const [reportReason, setReportReason] = useState('Misleading discount or terms');
    const [reportDetails, setReportDetails] = useState('');

    const loadOffer = useCallback(async () => {
        if (!offerId)
            return;
        setLoading(true);
        setError(null);
        try {
            const data = await discoveryApi.getOffer(offerId);
            setOffer(data);
            if (data.branchId) {
                discoveryApi
                    .getBranch(data.branchId)
                    .then(setBranch)
                    .catch(() => { });
            }
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load offer.');
        }
        finally {
            setLoading(false);
        }
    }, [offerId]);

    useEffect(() => {
        void loadOffer();
    }, [loadOffer]);

    useEffect(() => {
        if (!isAuthenticated || !offerId)
            return;
        customerApi
            .getRedemptions()
            .then((list) => {
            const existing = list.find((r) => r.offerId === offerId);
            if (existing)
                setRedemption(existing);
        })
            .catch(() => { });
    }, [isAuthenticated, offerId]);

    const handleRedeem = async () => {
        if (!offer)
            return;
        if (!isAuthenticated) {
            pushToast({ title: 'Sign in to redeem this offer', tone: 'info' });
            navigate('/login');
            return;
        }
        setRedeeming(true);
        try {
            const idempotencyKey = `redeem-${offer.id}-${Date.now()}`;
            const res = await discoveryApi.redeemOffer(offer.id, idempotencyKey);
            setRedemption(res);
            pushToast({
                title: 'Redemption token issued',
                description: 'Show this single-use code to the store staff.',
                tone: 'success',
            });
        }
        catch (err) {
            pushToast({
                title: 'Cannot redeem offer',
                description: err instanceof ApiError ? err.message : 'This offer may be expired or already redeemed.',
                tone: 'error',
            });
        }
        finally {
            setRedeeming(false);
        }
    };

    const handleShare = async () => {
        if (!offer)
            return;
        const url = window.location.href;
        if (navigator.share) {
            await navigator.share({ title: offer.title, text: offer.description, url }).catch(() => { });
        }
        else if (navigator.clipboard) {
            await navigator.clipboard.writeText(url);
            pushToast({ title: 'Offer link copied', tone: 'info' });
        }
    };

    const handleReport = async (e) => {
        e.preventDefault();
        if (!offer)
            return;
        try {
            await discoveryApi.submitReport({
                targetType: 'OFFER',
                targetId: offer.id,
                reason: reportReason,
                details: reportDetails,
            });
            pushToast({ title: 'Offer report submitted', tone: 'success' });
            setReportOpen(false);
            setReportDetails('');
        }
        catch {
            pushToast({ title: 'Failed to submit report', tone: 'error' });
        }
    };

    if (loading)
        return <SkeletonCard />;
    if (error || !offer)
        return <ErrorState message={error ?? 'Offer not found.'} onRetry={loadOffer}/>;

    const expiry = formatExpiryCountdown(offer.endAt);
    const unavailable = expiry.isExpired || offer.status !== 'PUBLISHED';
    const saved = isSaved('OFFER', offer.id);

    return (<div className="max-w-4xl mx-auto space-y-6">
      <nav aria-label="Breadcrumb" className="text-xs text-ink-muted">
        <Link to="/discover" className="hover:underline">
          Discover
        </Link>{' '}
        /{' '}
        <Link to={`/businesses/${offer.businessId}`} className="hover:underline">
          {offer.businessName}
        </Link>{' '}
        / <span className="text-ink font-medium">{offer.title}</span>
      </nav>

      <article className="surface-card overflow-hidden">
        <div className="aspect-[16/9] max-h-96 bg-surface-muted relative">
          <img src={offer.imageUrl} alt={`${offer.businessName} — ${offer.title}`} className="w-full h-full object-cover"/>
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span className="px-3 py-1.5 rounded-badge bg-[var(--nearly-lime)] text-[var(--nearly-midnight)] text-sm font-bold tabular-nums shadow">
              {offer.discountLabel}
            </span>
            {offer.sponsored ? <SponsoredLabel /> : null}
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <Link to={`/businesses/${offer.businessId}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--color-coral-ink)] hover:underline">
                <span>{offer.businessName}</span>
                {offer.businessVerified ? (<BadgeCheck className="w-4 h-4 text-[var(--color-teal-ink)]" aria-label="Verified"/>) : null}
              </Link>
              <h1 className="text-2xl sm:text-3xl font-bold text-ink">{offer.title}</h1>
              <p className="text-base text-ink-muted">{offer.description}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={async () => {
            if (!isAuthenticated) {
                navigate('/login');
                return;
            }
            const next = await toggleSave('OFFER', offer.id);
            pushToast({ title: next ? 'Offer saved' : 'Removed from saved', tone: 'success' });
        }} leftIcon={<Bookmark className="w-4 h-4" aria-hidden="true"/>}>
                {saved ? 'Saved' : 'Save'}
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare} leftIcon={<Share2 className="w-4 h-4" aria-hidden="true"/>}>
                Share
              </Button>
            </div>
          </div>

          {/* Availability & Validity */}
          {unavailable ? (<div role="alert" className="p-4 rounded-control bg-danger-bg border border-[var(--color-danger-border)] flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-danger shrink-0 mt-0.5" aria-hidden="true"/>
              <div>
                <p className="text-sm font-bold text-danger">This offer is currently unavailable</p>
                <p className="text-xs text-ink mt-0.5">
                  Status: {expiry.isExpired ? 'Expired' : offer.status}. Redemptions are blocked once
                  an offer expires or is paused.
                </p>
              </div>
            </div>) : (<div className="flex flex-wrap items-center gap-3 text-sm">
              <StatusBadge tone={expiry.tone === 'warning' ? 'warning' : 'success'} icon="clock" label={expiry.label}/>
              <span className="inline-flex items-center gap-1 text-ink-muted tabular-nums">
                <MapPin className="w-4 h-4" aria-hidden="true"/>
                {offer.branchLocality} · {formatDistance(offer.distanceMeters, offer.distanceLabel)}
              </span>
              <span className="inline-flex items-center gap-1 text-ink-muted">
                <Clock className="w-4 h-4" aria-hidden="true"/>
                Method: {offer.redemptionMethod.replace('_', ' ')}
              </span>
            </div>)}

          {/* Terms & Conditions */}
          <div className="p-4 rounded-control bg-surface-muted border border-border space-y-1.5">
            <h2 className="text-sm font-bold text-ink">Offer terms &amp; eligibility</h2>
            <p className="text-sm text-ink-muted leading-relaxed">{offer.terms}</p>
            <p className="text-xs text-ink-muted pt-1">
              Valid window: {new Date(offer.startAt).toLocaleString()} –{' '}
              {new Date(offer.endAt).toLocaleString()}
            </p>
          </div>

          {/* Redemption Section */}
          {redemption ? (<div className="p-5 rounded-card bg-success-bg border border-[var(--color-success-border)] space-y-3">
              <div className="flex items-center gap-2 text-success font-bold text-base">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true"/>
                <span>Single-use redemption token ready</span>
              </div>
              <p className="text-sm text-ink">
                Present this token at <strong>{offer.businessName}</strong> ({offer.branchLocality}).
                Each token can be redeemed once.
              </p>
              <div className="p-4 rounded-control bg-surface border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-ink-muted uppercase tracking-wider">Token</span>
                  <div className="text-2xl font-mono font-bold text-ink tracking-wider tabular-nums">
                    {redemption.token}
                  </div>
                </div>
                <StatusBadge tone="info" icon="info" label={`Status: ${redemption.status}`}/>
              </div>
            </div>) : (<div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
              <div className="flex flex-wrap gap-3">
                <Button size="lg" disabled={unavailable} loading={redeeming} onClick={handleRedeem} leftIcon={<QrCode className="w-4 h-4" aria-hidden="true"/>}>
                  {unavailable ? 'Offer unavailable' : 'Redeem in store'}
                </Button>
                {branch ? (<a href={buildExternalDirectionsUrl(branch.coordinates, offer.businessName)} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="lg" leftIcon={<Navigation className="w-4 h-4" aria-hidden="true"/>}>
                      Get directions
                    </Button>
                  </a>) : null}
              </div>

              <button type="button" onClick={() => setReportOpen(true)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-danger">
                <Flag className="w-3.5 h-3.5" aria-hidden="true"/>
                <span>Report misleading offer</span>
              </button>
            </div>)}
        </div>
      </article>

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report this offer" description="Tell us if an offer is expired in-store, misleading, or violates guidelines.">
        <form onSubmit={handleReport} className="space-y-4">
          <div>
            <label htmlFor="offer-report-reason" className="block text-sm font-semibold text-ink mb-1.5">
              Reason
            </label>
            <select id="offer-report-reason" value={reportReason} onChange={(e) => setReportReason(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink">
              <option>Misleading discount or terms</option>
              <option>Merchant refused valid offer</option>
              <option>Already expired or out of stock</option>
              <option>Inappropriate content</option>
            </select>
          </div>
          <div>
            <label htmlFor="offer-report-details" className="block text-sm font-semibold text-ink mb-1.5">
              Additional context
            </label>
            <textarea id="offer-report-details" required rows={3} value={reportDetails} onChange={(e) => setReportDetails(e.target.value)} className="w-full p-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Submit report
            </Button>
          </div>
        </form>
      </Modal>
    </div>);
};

