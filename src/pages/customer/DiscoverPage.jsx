import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Film, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import { discoveryApi } from '@/api/services';
import { BusinessCard } from '@/components/ui/BusinessCard';
import { Button } from '@/components/ui/Button';
import { OfferCard } from '@/components/ui/OfferCard';
import { EmptyState, ErrorState, PermissionDeniedBanner, SkeletonCard, } from '@/components/ui/States';
import { VideoCard } from '@/components/ui/VideoCard';
import { useAuth } from '@/context/AuthContext';
import { useLocationContext } from '@/context/LocationContext';
import { useToast } from '@/context/ToastContext';

const CATEGORIES = [
    'All',
    'Restaurants & Cafes',
    'Retail & Fashion',
    'Local Experiences',
    'Services & Wellness',
    'Tourist Attractions',
    'Events',
];

const RADIUS_OPTIONS = [
    { label: '500 m', value: 500 },
    { label: '1 km', value: 1000 },
    { label: '3 km', value: 3000 },
    { label: '10 km', value: 10000 },
];

export const DiscoverPage = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { location, openPicker } = useLocationContext();
    const { isAuthenticated, isSaved, toggleSave } = useAuth();
    const { pushToast } = useToast();

    const [query, setQuery] = useState(searchParams.get('q') ?? '');
    const [category, setCategory] = useState(searchParams.get('category') || 'All');
    const [radius, setRadius] = useState(3000);
    const [expiringSoonOnly, setExpiringSoonOnly] = useState(false);
    const [openNowOnly, setOpenNowOnly] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    const [offers, setOffers] = useState([]);
    const [businesses, setBusinesses] = useState([]);
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchDiscovery = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const catParam = category === 'All' ? undefined : category;
            if (query.trim()) {
                const res = await discoveryApi.search({
                    q: query.trim(),
                    area: location.areaLabel,
                    category: catParam,
                    openNow: openNowOnly || undefined,
                    expiringSoon: expiringSoonOnly || undefined,
                });
                const nearby = await discoveryApi.getNearby({
                    lat: location.coordinates?.lat,
                    lng: location.coordinates?.lng,
                    area: location.areaLabel,
                    category: catParam,
                    radius,
                });
                setOffers(res.offers);
                setBusinesses(res.businesses);
                setVideos(nearby.videos);
            }
            else {
                const res = await discoveryApi.getNearby({
                    lat: location.coordinates?.lat,
                    lng: location.coordinates?.lng,
                    area: location.areaLabel,
                    category: catParam,
                    radius,
                    page: 1,
                });
                setOffers(res.items);
                setBusinesses(res.popularBusinesses);
                setVideos(res.videos);
            }
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load nearby discovery feed.');
        }
        finally {
            setLoading(false);
        }
    }, [category, expiringSoonOnly, location.areaLabel, location.coordinates?.lat, location.coordinates?.lng, openNowOnly, query, radius]);

    useEffect(() => {
        void fetchDiscovery();
    }, [fetchDiscovery]);

    const filteredOffers = useMemo(() => {
        return offers.filter((offer) => {
            if (expiringSoonOnly) {
                const hoursLeft = (new Date(offer.endAt).getTime() - Date.now()) / (1000 * 60 * 60);
                if (hoursLeft <= 0 || hoursLeft > 48)
                    return false;
            }
            return true;
        });
    }, [expiringSoonOnly, offers]);

    const trendingOffers = useMemo(() => filteredOffers.filter((o) => o.isTrending).slice(0, 3), [filteredOffers]);

    const handleToggleSave = async (targetType, id) => {
        if (!isAuthenticated) {
            pushToast({ title: 'Sign in to save items', tone: 'info' });
            navigate('/login');
            return;
        }
        try {
            const saved = await toggleSave(targetType, id);
            pushToast({
                title: saved ? 'Saved to your list' : 'Removed from saved',
                tone: saved ? 'success' : 'info',
            });
        }
        catch {
            pushToast({ title: 'Could not update saved state', tone: 'error' });
        }
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const next = new URLSearchParams(searchParams);
        if (query.trim())
            next.set('q', query.trim());
        else
            next.delete('q');
        setSearchParams(next);
    };

    const resetFilters = () => {
        setQuery('');
        setCategory('All');
        setRadius(3000);
        setExpiringSoonOnly(false);
        setOpenNowOnly(false);
        setSearchParams({});
    };

    return (<div className="space-y-8">
      {location.mode === 'denied' ? (<PermissionDeniedBanner areaLabel={location.areaLabel} onChooseManual={openPicker}/>) : null}

      {/* Header & Search */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-coral-ink)]">
              Nearby Discovery
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink mt-0.5">
              Exploring {location.areaLabel}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={openPicker} leftIcon={<MapPin className="w-4 h-4" aria-hidden="true"/>}>
              Switch area
            </Button>
            <Link to="/map">
              <Button variant="secondary" size="sm">
                Map view
              </Button>
            </Link>
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5" role="search">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true"/>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search nearby businesses, products, and offers" placeholder="Search cafes, pottery, salons, museums, offers..." className="w-full h-11 pl-10 pr-10 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink placeholder:text-ink-muted"/>
            {query ? (<button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink">
                <X className="w-4 h-4" aria-hidden="true"/>
              </button>) : null}
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters} leftIcon={<SlidersHorizontal className="w-4 h-4" aria-hidden="true"/>}>
              Filters
            </Button>
            <Button type="submit">Search</Button>
          </div>
        </form>

        {/* Category chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Discovery categories">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (<button key={cat} type="button" role="tab" aria-selected={active} onClick={() => setCategory(cat)} className={`px-3.5 py-1.5 rounded-control text-xs sm:text-sm font-medium whitespace-nowrap border transition-colors ${active
                    ? 'bg-[var(--nearly-midnight)] text-white border-[var(--nearly-midnight)] font-semibold'
                    : 'bg-surface text-ink border-border hover:bg-surface-muted'}`}>
                {cat}
              </button>);
        })}
        </div>

        {/* Expandable filter bar */}
        {showFilters ? (<div className="surface-card p-4 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label htmlFor="radius-select" className="text-xs font-semibold text-ink-muted">
                Distance:
              </label>
              <select id="radius-select" value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="h-9 px-2.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-xs font-medium text-ink">
                {RADIUS_OPTIONS.map((opt) => (<option key={opt.value} value={opt.value}>
                    Within {opt.label}
                  </option>))}
              </select>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
              <input type="checkbox" checked={expiringSoonOnly} onChange={(e) => setExpiringSoonOnly(e.target.checked)} className="rounded border-border"/>
              <span>Ending within 48h</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
              <input type="checkbox" checked={openNowOnly} onChange={(e) => setOpenNowOnly(e.target.checked)} className="rounded border-border"/>
              <span>Open now</span>
            </label>

            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Reset all
            </Button>
          </div>) : null}
      </section>

      {error ? <ErrorState message={error} onRetry={fetchDiscovery}/> : null}

      {loading ? (<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>) : filteredOffers.length === 0 && businesses.length === 0 ? (<EmptyState title="No nearby offers match these filters" description="Try widening your radius, switching categories, or picking another neighborhood." actionLabel="Reset filters" onAction={resetFilters}/>) : (<>
          {/* Trending Offers */}
          {trendingOffers.length > 0 && !query ? (<section aria-labelledby="trending-heading" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 id="trending-heading" className="text-xl font-bold text-ink">
                  Trending offers near you
                </h2>
                <span className="text-xs text-ink-muted tabular-nums">
                  {trendingOffers.length} highlights
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {trendingOffers.map((offer) => (<OfferCard key={offer.id} offer={offer} saved={isSaved('OFFER', offer.id)} onToggleSave={(id) => handleToggleSave('OFFER', id)}/>))}
              </div>
            </section>) : null}

          {/* Short-Video Discovery Strip */}
          {videos.length > 0 ? (<section aria-labelledby="videos-strip-heading" className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 id="videos-strip-heading" className="text-xl font-bold text-ink flex items-center gap-2">
                    <Film className="w-5 h-5 text-[var(--color-coral-ink)]" aria-hidden="true"/>
                    <span>Short-video discovery</span>
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Muted previews—tap play or open the full video feed.
                  </p>
                </div>
                <Link to="/videos" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-coral-ink)] hover:underline">
                  <span>Full feed</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true"/>
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {videos.slice(0, 4).map((video) => (<VideoCard key={video.id} video={video} compact saved={isSaved('VIDEO', video.id)} onToggleSave={(id) => handleToggleSave('VIDEO', id)}/>))}
              </div>
            </section>) : null}

          {/* All Nearby Offers */}
          <section aria-labelledby="all-offers-heading" className="space-y-4">
            <h2 id="all-offers-heading" className="text-xl font-bold text-ink">
              {query ? `Matching offers (${filteredOffers.length})` : 'Offers and discounts nearby'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredOffers.map((offer) => (<OfferCard key={offer.id} offer={offer} saved={isSaved('OFFER', offer.id)} onToggleSave={(id) => handleToggleSave('OFFER', id)}/>))}
            </div>
          </section>

          {/* Popular Businesses */}
          {businesses.length > 0 ? (<section aria-labelledby="popular-businesses-heading" className="space-y-4">
              <h2 id="popular-businesses-heading" className="text-xl font-bold text-ink">
                Popular places nearby
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {businesses.map((biz) => (<BusinessCard key={biz.id} business={biz}/>))}
              </div>
            </section>) : null}
        </>)}
    </div>);
};

