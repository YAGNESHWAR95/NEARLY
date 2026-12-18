import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, List, Map as MapIcon, MapPin, Navigation } from 'lucide-react';
import { discoveryApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { BusinessCard } from '@/components/ui/BusinessCard';
import { SponsoredLabel, StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/States';
import { useLocationContext } from '@/context/LocationContext';
import { buildExternalDirectionsUrl, formatDistance } from '@/utils/format';

const CATEGORIES = [
    'All',
    'Restaurants & Cafes',
    'Retail & Fashion',
    'Local Experiences',
    'Services & Wellness',
    'Tourist Attractions',
];

export const MapExplorerPage = () => {
    const { location, openPicker } = useLocationContext();
    const [viewMode, setViewMode] = useState('split');
    const [category, setCategory] = useState('All');
    const [radius, setRadius] = useState(3000);
    const [businesses, setBusinesses] = useState([]);
    const [offers, setOffers] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadMapData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await discoveryApi.getNearby({
                lat: location.coordinates?.lat,
                lng: location.coordinates?.lng,
                area: location.areaLabel,
                category: category === 'All' ? undefined : category,
                radius,
            });
            setBusinesses(res.popularBusinesses);
            setOffers(res.items);
            if (res.popularBusinesses.length > 0) {
                setSelectedId((prev) => prev && res.popularBusinesses.some((b) => b.id === prev)
                    ? prev
                    : res.popularBusinesses[0].id);
            }
            else {
                setSelectedId(null);
            }
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load map businesses.');
        }
        finally {
            setLoading(false);
        }
    }, [category, location.areaLabel, location.coordinates?.lat, location.coordinates?.lng, radius]);

    useEffect(() => {
        void loadMapData();
    }, [loadMapData]);

    const pinItems = useMemo(() => {
        if (businesses.length === 0)
            return [];
        const coords = businesses.map((b) => b.branches[0]?.coordinates ?? [77.6408, 12.9784]);
        const lngs = coords.map((c) => c[0]);
        const lats = coords.map((c) => c[1]);
        const minLng = Math.min(...lngs);
        const maxLng = Math.max(...lngs);
        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);
        const spanLng = Math.max(0.015, maxLng - minLng);
        const spanLat = Math.max(0.015, maxLat - minLat);

        return businesses.map((biz, idx) => {
            const [lng, lat] = coords[idx];
            const leftPct = 14 + ((lng - minLng) / spanLng) * 72;
            const topPct = 16 + (1 - (lat - minLat) / spanLat) * 66;
            const hasSponsored = offers.some((o) => o.businessId === biz.id && o.sponsored);
            return { biz, leftPct, topPct, hasSponsored };
        });
    }, [businesses, offers]);

    const selectedBiz = useMemo(() => businesses.find((b) => b.id === selectedId) ?? businesses[0] ?? null, [businesses, selectedId]);

    return (<div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">
            Nearby map · {location.areaLabel}
          </h1>
          <p className="text-sm text-ink-muted">
            Select any pin to preview offers, opening hours, and directions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={openPicker}>
            Change area
          </Button>
          <div className="inline-flex rounded-control border border-border bg-surface p-1">
            <button type="button" onClick={() => setViewMode('split')} aria-pressed={viewMode === 'split'} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-badge text-xs font-semibold ${viewMode === 'split'
            ? 'bg-[var(--nearly-midnight)] text-white'
            : 'text-ink-muted hover:text-ink'}`}>
              <MapIcon className="w-3.5 h-3.5" aria-hidden="true"/>
              <span>Map</span>
            </button>
            <button type="button" onClick={() => setViewMode('list')} aria-pressed={viewMode === 'list'} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-badge text-xs font-semibold ${viewMode === 'list'
            ? 'bg-[var(--nearly-midnight)] text-white'
            : 'text-ink-muted hover:text-ink'}`}>
              <List className="w-3.5 h-3.5" aria-hidden="true"/>
              <span>List</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category & distance controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (<button key={cat} type="button" onClick={() => setCategory(cat)} className={`px-3 py-1.5 rounded-control text-xs font-medium border whitespace-nowrap ${category === cat
                ? 'bg-[var(--nearly-midnight)] text-white border-[var(--nearly-midnight)] font-semibold'
                : 'bg-surface text-ink border-border hover:bg-surface-muted'}`}>
              {cat}
            </button>))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="map-radius" className="text-xs font-semibold text-ink-muted">
            Radius
          </label>
          <select id="map-radius" value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="h-9 px-2.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-xs font-medium text-ink">
            <option value={500}>500 m</option>
            <option value={1000}>1 km</option>
            <option value={3000}>3 km</option>
            <option value={10000}>10 km</option>
          </select>
        </div>
      </div>

      {error ? <ErrorState message={error} onRetry={loadMapData}/> : null}

      {loading ? (<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <SkeletonCard />
          <SkeletonCard />
        </div>) : businesses.length === 0 ? (<EmptyState title="No places found in this radius" description="Expand your distance filter or pick another neighborhood." actionLabel="Switch area" onAction={openPicker}/>) : viewMode === 'list' ? (<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {businesses.map((biz) => (<BusinessCard key={biz.id} business={biz}/>))}
        </div>) : (<div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Calm neutral interactive map canvas */}
          <div className="lg:col-span-7 surface-card overflow-hidden">
            <div className="relative h-[420px] sm:h-[500px] bg-surface-muted" role="region" aria-label={`Neighborhood map of ${location.areaLabel}`}>
              {/* Subtle architectural street grid lines */}
              <svg className="absolute inset-0 w-full h-full opacity-45 pointer-events-none" aria-hidden="true">
                <defs>
                  <pattern id="nearly-grid" width="48" height="48" patternUnits="userSpaceOnUse">
                    <path d="M 48 0 L 0 0 0 48" fill="none" stroke="var(--color-border-strong)" strokeWidth="0.6"/>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#nearly-grid)"/>
                <path d="M 0 180 Q 220 140 500 220 T 900 180" fill="none" stroke="var(--color-border-strong)" strokeWidth="3" strokeDasharray="6 6"/>
              </svg>

              {/* Area center anchor */}
              <div className="absolute top-3 left-3 z-10 px-3 py-1.5 rounded-control bg-surface/95 border border-border text-xs font-semibold text-ink shadow-sm">
                Center: {location.areaLabel}
              </div>

              {/* Business Pins */}
              {pinItems.map(({ biz, leftPct, topPct, hasSponsored }) => {
                const isSelected = selectedBiz?.id === biz.id;
                return (<button key={biz.id} type="button" onClick={() => setSelectedId(biz.id)} style={{ left: `${leftPct}%`, top: `${topPct}%` }} aria-label={`${biz.name}${hasSponsored ? ' (Sponsored)' : ''}, ${formatDistance(biz.branches[0]?.distanceMeters, biz.branches[0]?.distanceLabel)}`} aria-pressed={isSelected} className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-control border text-xs font-bold shadow-card transition-transform ${isSelected
                        ? 'bg-[var(--nearly-coral)] text-[var(--nearly-midnight)] border-[var(--nearly-midnight)] scale-110 z-30'
                        : hasSponsored
                            ? 'bg-[var(--nearly-lime)] text-[var(--nearly-midnight)] border-[var(--nearly-midnight)]'
                            : 'bg-surface text-ink border-[var(--color-border-strong)] hover:bg-surface-muted'}`}>
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true"/>
                    <span className="max-w-[110px] truncate">{biz.name}</span>
                    {hasSponsored ? (<span className="text-[10px] uppercase tracking-wide px-1 rounded bg-surface/80">
                        Ad
                      </span>) : null}
                  </button>);
            })}

              {/* Legend */}
              <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center gap-3 px-3 py-2 rounded-control bg-surface/95 border border-border text-[11px] text-ink">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--nearly-coral)] border border-[var(--nearly-midnight)]"/>
                  Selected place
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--nearly-lime)] border border-[var(--nearly-midnight)]"/>
                  Sponsored pin (Ad)
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-surface border border-[var(--color-border-strong)]"/>
                  Nearby business
                </span>
              </div>
            </div>
          </div>

          {/* Selected Business Preview + Quick List */}
          <div className="lg:col-span-5 space-y-4">
            {selectedBiz ? (<div className="surface-card p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-lg font-bold text-ink">{selectedBiz.name}</h2>
                      {selectedBiz.verificationStatus === 'VERIFIED' ? (<BadgeCheck className="w-4 h-4 text-[var(--color-teal-ink)]" aria-label="Verified business"/>) : null}
                    </div>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {selectedBiz.categories.join(' · ')}
                    </p>
                  </div>
                  {offers.some((o) => o.businessId === selectedBiz.id && o.sponsored) ? (<SponsoredLabel />) : null}
                </div>

                {selectedBiz.coverImageUrl ? (<img src={selectedBiz.coverImageUrl} alt={selectedBiz.name} className="w-full h-40 object-cover rounded-control bg-surface-muted"/>) : (<div className="w-full h-32 rounded-control bg-surface-muted border border-border flex items-center justify-center text-xs font-semibold text-ink-muted">
                    {selectedBiz.name}
                  </div>)}

                <p className="text-sm text-ink-muted">{selectedBiz.description}</p>

                {selectedBiz.branches[0] ? (<div className="p-3 rounded-control bg-surface-muted text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink">
                        {selectedBiz.branches[0].locality}
                      </span>
                      <StatusBadge tone={selectedBiz.branches[0].isOpenNow ? 'success' : 'neutral'} icon={selectedBiz.branches[0].isOpenNow ? 'success' : 'clock'} label={selectedBiz.branches[0].isOpenNow ? 'Open now' : 'Closed'}/>
                    </div>
                    <p className="text-ink-muted">{selectedBiz.branches[0].address}</p>
                    <p className="text-ink-muted">{selectedBiz.branches[0].openingHours}</p>
                  </div>) : null}

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Link to={`/businesses/${selectedBiz.id}`} className="flex-1">
                    <Button variant="primary" className="w-full">
                      View Business &amp; Offers
                    </Button>
                  </Link>
                  {selectedBiz.branches[0] ? (<a href={buildExternalDirectionsUrl(selectedBiz.branches[0].coordinates, selectedBiz.name)} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" leftIcon={<Navigation className="w-4 h-4" aria-hidden="true"/>}>
                        Directions
                      </Button>
                    </a>) : null}
                </div>
              </div>) : null}

            <div className="surface-card p-4 space-y-2">
              <h3 className="text-sm font-bold text-ink">All nearby places ({businesses.length})</h3>
              <ul className="divide-y divide-border" role="list">
                {businesses.map((biz) => {
                const active = biz.id === selectedBiz?.id;
                return (<li key={biz.id}>
                      <button type="button" onClick={() => setSelectedId(biz.id)} className={`w-full py-2.5 px-2 text-left flex items-center justify-between gap-2 rounded-badge ${active ? 'bg-surface-muted font-semibold' : 'hover:bg-surface-muted/60'}`}>
                        <span className="text-sm text-ink truncate">{biz.name}</span>
                        <span className="text-xs text-ink-muted tabular-nums shrink-0">
                          {formatDistance(biz.branches[0]?.distanceMeters, biz.branches[0]?.distanceLabel)}
                        </span>
                      </button>
                    </li>);
            })}
              </ul>
            </div>
          </div>
        </div>)}
    </div>);
};

