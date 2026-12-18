import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BadgeCheck, Bookmark, Clock, Flag, MapPin, Navigation, Star, } from 'lucide-react';
import { discoveryApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { OfferCard } from '@/components/ui/OfferCard';
import { ErrorState, SkeletonCard } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VideoCard } from '@/components/ui/VideoCard';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { buildExternalDirectionsUrl, formatCurrencyInr } from '@/utils/format';

export const BusinessDetailPage = () => {
    const { businessId } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, isSaved, toggleSave } = useAuth();
    const { pushToast } = useToast();

    const [business, setBusiness] = useState(null);
    const [selectedBranchIdx, setSelectedBranchIdx] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [reportOpen, setReportOpen] = useState(false);
    const [reportReason, setReportReason] = useState('Inaccurate business details');
    const [reportDetails, setReportDetails] = useState('');
    const [submittingReport, setSubmittingReport] = useState(false);

    const loadBusiness = useCallback(async () => {
        if (!businessId)
            return;
        setLoading(true);
        setError(null);
        try {
            const res = await discoveryApi.getBusiness(businessId);
            setBusiness(res);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load business profile.');
        }
        finally {
            setLoading(false);
        }
    }, [businessId]);

    useEffect(() => {
        void loadBusiness();
    }, [loadBusiness]);

    const handleSaveBusiness = async () => {
        if (!business)
            return;
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        try {
            const saved = await toggleSave('BUSINESS', business.id);
            pushToast({
                title: saved ? 'Business saved' : 'Removed from saved',
                tone: saved ? 'success' : 'info',
            });
        }
        catch {
            pushToast({ title: 'Unable to update saved list', tone: 'error' });
        }
    };

    const handleReportSubmit = async (e) => {
        e.preventDefault();
        if (!business)
            return;
        setSubmittingReport(true);
        try {
            await discoveryApi.submitReport({
                targetType: 'BUSINESS',
                targetId: business.id,
                reason: reportReason,
                details: reportDetails,
            });
            pushToast({
                title: 'Report submitted',
                description: 'Our trust & safety team will review this place.',
                tone: 'success',
            });
            setReportOpen(false);
            setReportDetails('');
        }
        catch {
            pushToast({ title: 'Could not submit report', tone: 'error' });
        }
        finally {
            setSubmittingReport(false);
        }
    };

    if (loading) {
        return (<div className="space-y-6">
        <SkeletonCard />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>);
    }

    if (error || !business) {
        return <ErrorState message={error ?? 'Business not found.'} onRetry={loadBusiness}/>;
    }

    const branch = business.branches[selectedBranchIdx] ?? business.branches[0];
    const saved = isSaved('BUSINESS', business.id);

    return (<div className="space-y-8">
      <nav aria-label="Breadcrumb" className="text-xs text-ink-muted">
        <Link to="/discover" className="hover:underline">
          Discover
        </Link>{' '}
        / <span className="text-ink font-medium">{business.name}</span>
      </nav>

      {/* Hero Header */}
      <section className="surface-card overflow-hidden">
        <div className="aspect-[21/9] max-h-80 bg-surface-muted overflow-hidden">
          <img src={business.coverImageUrl} alt={business.name} className="w-full h-full object-cover"/>
        </div>

        <div className="p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              {business.verificationStatus === 'VERIFIED' ? (<StatusBadge tone="success" icon="verified" label="Verified merchant"/>) : (<StatusBadge tone="warning" icon="clock" label="Pending verification"/>)}
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink tabular-nums">
                <Star className="w-4 h-4 fill-current text-[var(--nearly-coral)]" aria-hidden="true"/>
                {business.rating.toFixed(1)} ({business.reviewCount} reviews)
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2">
              <span>{business.name}</span>
              {business.verificationStatus === 'VERIFIED' ? (<BadgeCheck className="w-6 h-6 text-[var(--color-teal-ink)]" aria-hidden="true"/>) : null}
            </h1>

            <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
              {business.categories.join(' · ')}
            </p>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {business.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button variant={saved ? 'secondary' : 'outline'} onClick={handleSaveBusiness} leftIcon={<Bookmark className="w-4 h-4" aria-hidden="true"/>}>
              {saved ? 'Saved' : 'Save place'}
            </Button>
            {branch ? (<a href={buildExternalDirectionsUrl(branch.coordinates, business.name)} target="_blank" rel="noopener noreferrer">
                <Button variant="primary" leftIcon={<Navigation className="w-4 h-4" aria-hidden="true"/>}>
                  Directions
                </Button>
              </a>) : null}
            <Button variant="ghost" size="sm" onClick={() => setReportOpen(true)} leftIcon={<Flag className="w-4 h-4" aria-hidden="true"/>}>
              Report
            </Button>
          </div>
        </div>
      </section>

      {/* Branches */}
      {business.branches.length > 0 ? (<section className="surface-card p-5 space-y-4" aria-labelledby="branch-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="branch-heading" className="text-lg font-bold text-ink">
              Branch location &amp; hours
            </h2>
            {business.branches.length > 1 ? (<div className="flex flex-wrap gap-2">
                {business.branches.map((br, idx) => (<button key={br.id} type="button" onClick={() => setSelectedBranchIdx(idx)} className={`px-3 py-1.5 rounded-control text-xs font-semibold border ${idx === selectedBranchIdx
                        ? 'bg-[var(--nearly-midnight)] text-white border-[var(--nearly-midnight)]'
                        : 'bg-surface text-ink border-border'}`}>
                    {br.locality}
                  </button>))}
              </div>) : null}
          </div>

          {branch ? (<div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[var(--color-coral-ink)] shrink-0 mt-1" aria-hidden="true"/>
                <div>
                  <p className="font-semibold text-ink">{branch.name}</p>
                  <p className="text-ink-muted">{branch.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-ink-muted shrink-0 mt-1" aria-hidden="true"/>
                <div>
                  <div className="flex items-center gap-2">
                    <StatusBadge tone={branch.isOpenNow ? 'success' : 'neutral'} icon={branch.isOpenNow ? 'success' : 'clock'} label={branch.isOpenNow ? 'Open now' : 'Closed'}/>
                  </div>
                  <p className="text-ink-muted mt-1">{branch.openingHours}</p>
                </div>
              </div>
            </div>) : null}
        </section>) : null}

      {/* Active Offers */}
      <section className="space-y-4" aria-labelledby="biz-offers-heading">
        <h2 id="biz-offers-heading" className="text-xl font-bold text-ink">
          Offers at {business.name}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {business.offers.map((offer) => (<OfferCard key={offer.id} offer={offer} saved={isSaved('OFFER', offer.id)} onToggleSave={async (id) => {
                if (!isAuthenticated) {
                    navigate('/login');
                    return;
                }
                await toggleSave('OFFER', id);
            }}/>))}
        </div>
      </section>

      {/* Products & Services */}
      {business.products.length > 0 ? (<section className="space-y-4" aria-labelledby="biz-products-heading">
          <h2 id="biz-products-heading" className="text-xl font-bold text-ink">
            Products &amp; featured catalog
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {business.products.map((product) => (<div key={product.id} className="surface-card p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-bold text-ink">{product.title}</h3>
                  {product.price !== undefined ? (<span className="text-sm font-bold text-[var(--color-teal-ink)] tabular-nums shrink-0">
                      {formatCurrencyInr(product.price)}
                    </span>) : null}
                </div>
                <p className="text-sm text-ink-muted">{product.description}</p>
              </div>))}
          </div>
        </section>) : null}

      {/* Short Videos */}
      {business.videos.length > 0 ? (<section className="space-y-4" aria-labelledby="biz-videos-heading">
          <h2 id="biz-videos-heading" className="text-xl font-bold text-ink">
            Short videos from {business.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {business.videos.map((video) => (<VideoCard key={video.id} video={video} compact/>))}
          </div>
        </section>) : null}

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title={`Report ${business.name}`} description="Help keep NEARLY trustworthy. Reports are reviewed by our moderation team.">
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div>
            <label htmlFor="biz-report-reason" className="block text-sm font-semibold text-ink mb-1.5">
              Reason
            </label>
            <select id="biz-report-reason" value={reportReason} onChange={(e) => setReportReason(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink">
              <option>Inaccurate business details</option>
              <option>Permanently closed location</option>
              <option>Misleading pricing or claims</option>
              <option>Inappropriate media content</option>
            </select>
          </div>
          <div>
            <label htmlFor="biz-report-details" className="block text-sm font-semibold text-ink mb-1.5">
              Details
            </label>
            <textarea id="biz-report-details" required rows={3} value={reportDetails} onChange={(e) => setReportDetails(e.target.value)} placeholder="Briefly describe what you noticed..." className="w-full p-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={submittingReport}>
              Submit report
            </Button>
          </div>
        </form>
      </Modal>
    </div>);
};

