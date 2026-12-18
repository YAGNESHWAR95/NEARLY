import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Film, MapPin, Search, ShieldCheck, Sparkles, Store, Tag, } from 'lucide-react';
import { NearlyLogo } from '@/components/brand/NearlyLogo';
import { Button } from '@/components/ui/Button';
import { OfferCard } from '@/components/ui/OfferCard';
import { SkeletonCard } from '@/components/ui/States';
import { discoveryApi } from '@/api/services';
import { useLocationContext } from '@/context/LocationContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const HIGHLIGHTS = [
    {
        icon: Film,
        title: 'Short-video local stories',
        body: 'See real places in 15–30 seconds—from neighborhood roasteries and boutiques to museums and workshops.',
    },
    {
        icon: Tag,
        title: 'Transparent, time-bounded offers',
        body: 'Clear terms, verified expiry dates, and single-use redemptions without misleading countdown tricks.',
    },
    {
        icon: ShieldCheck,
        title: 'Opt-in location privacy',
        body: 'Choose precise GPS once, approximate neighborhood, or manual area search. Zero background tracking.',
    },
];

export const LandingPage = () => {
    const navigate = useNavigate();
    const { location, openPicker } = useLocationContext();
    const { isAuthenticated, isSaved, toggleSave } = useAuth();
    const { pushToast } = useToast();
    const [query, setQuery] = useState('');
    const [featuredOffers, setFeaturedOffers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        discoveryApi
            .getNearby({
            lat: location.coordinates?.lat,
            lng: location.coordinates?.lng,
            area: location.areaLabel,
            page: 1,
        })
            .then((res) => {
            if (!cancelled)
                setFeaturedOffers(res.items.slice(0, 3));
        })
            .catch(() => {
            if (!cancelled)
                setFeaturedOffers([]);
        })
            .finally(() => {
            if (!cancelled)
                setLoading(false);
        });
        return () => {
            cancelled = true;
        };
    }, [location.areaLabel, location.coordinates?.lat, location.coordinates?.lng]);

    const handleSearch = (e) => {
        e.preventDefault();
        const qs = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
        navigate(`/discover${qs}`);
    };

    const handleToggleSave = async (offerId) => {
        if (!isAuthenticated) {
            pushToast({ title: 'Sign in to save offers', tone: 'info' });
            navigate('/login');
            return;
        }
        try {
            const saved = await toggleSave('OFFER', offerId);
            pushToast({
                title: saved ? 'Offer saved' : 'Removed from saved',
                tone: saved ? 'success' : 'info',
            });
        }
        catch {
            pushToast({ title: 'Could not update saved state', tone: 'error' });
        }
    };

    return (<div className="space-y-14">
      {/* Hero section */}
      <section className="surface-card p-6 sm:p-10 md:p-12 overflow-hidden relative">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-badge bg-[var(--color-discovery-bg)] text-[var(--color-discovery-ink)] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true"/>
            <span>Discover · Explore · Save</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.1]">
            Find what is worth discovering,{' '}
            <span className="text-[var(--color-coral-ink)]">nearby.</span>
          </h1>

          <p className="text-base sm:text-lg text-ink-muted max-w-2xl">
            Watch short local videos, uncover verified neighborhood offers, and explore cafes,
            shops, services, and cultural spots around you—without digging through saved social
            posts.
          </p>

          {/* Search & Location Bar */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 pt-2" role="search" aria-label="Search nearby places and offers">
            <button type="button" onClick={openPicker} className="h-12 px-4 rounded-control border border-[var(--color-border-strong)] bg-surface-muted/70 hover:bg-surface-muted flex items-center gap-2 text-sm font-medium text-ink shrink-0">
              <MapPin className="w-4 h-4 text-[var(--color-coral-ink)] shrink-0" aria-hidden="true"/>
              <span className="truncate max-w-[180px]">{location.areaLabel}</span>
            </button>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true"/>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search shops, offers, or experiences" placeholder="Search coffee, bookstores, pottery, spa, art walk..." className="w-full h-12 pl-10 pr-4 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink placeholder:text-ink-muted"/>
            </div>

            <Button type="submit" size="lg" className="h-12 px-6">
              Explore nearby
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-sm">
            <Link to="/videos" className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-[var(--color-coral-ink)]">
              <Film className="w-4 h-4" aria-hidden="true"/>
              <span>Watch short videos</span>
            </Link>
            <Link to="/map" className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-[var(--color-coral-ink)]">
              <Compass className="w-4 h-4" aria-hidden="true"/>
              <span>Open neighborhood map</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section aria-labelledby="pillars-heading" className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="pillars-heading" className="text-2xl font-bold text-ink">
              Local discovery designed for real neighborhoods
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              Built for restaurants, independent retail, wellness studios, attractions, and events.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (<div key={item.title} className="surface-card p-6 space-y-3">
                <div className="w-10 h-10 rounded-control bg-[var(--nearly-midnight)] text-white flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true"/>
                </div>
                <h3 className="text-base font-bold text-ink">{item.title}</h3>
                <p className="text-sm text-ink-muted leading-relaxed">{item.body}</p>
              </div>);
        })}
        </div>
      </section>

      {/* Live Featured Offers Preview */}
      <section aria-labelledby="featured-heading" className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="featured-heading" className="text-2xl font-bold text-ink">
              Around {location.areaLabel}
            </h2>
            <p className="text-sm text-ink-muted mt-0.5">
              Active verified offers sorted by relevance and proximity.
            </p>
          </div>
          <Link to="/discover" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-coral-ink)] hover:underline">
            <span>See all</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true"/>
          </Link>
        </div>

        {loading ? (<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>) : (<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredOffers.map((offer) => (<OfferCard key={offer.id} offer={offer} saved={isSaved('OFFER', offer.id)} onToggleSave={handleToggleSave}/>))}
          </div>)}
      </section>

      {/* Merchant Callout */}
      <section className="rounded-card bg-[var(--nearly-midnight)] text-white p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-3 max-w-xl">
          <NearlyLogo variant="horizontal" tone="mono-light" size="sm"/>
          <h2 className="text-2xl font-bold text-white">
            Own a local shop, cafe, studio, or venue?
          </h2>
          <p className="text-sm text-white/80 leading-relaxed">
            Publish short discovery videos, launch time-limited neighborhood offers, and measure
            verified redemptions—with transparent Silver, Gold, Diamond, and Platinum reach plans.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/register?role=MERCHANT_OWNER">
            <Button variant="primary" size="lg" leftIcon={<Store className="w-4 h-4" aria-hidden="true"/>}>
              Register your business
            </Button>
          </Link>
          <Link to="/merchant">
            <Button variant="outline" size="lg" className="!bg-transparent !text-white !border-white/40 hover:!bg-white/10">
              Open Merchant Portal
            </Button>
          </Link>
        </div>
      </section>
    </div>);
};

