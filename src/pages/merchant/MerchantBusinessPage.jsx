import React, { useCallback, useEffect, useState } from 'react';
import { Building2, MapPin, PackagePlus, Plus } from 'lucide-react';
import { discoveryApi, merchantApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { ErrorState, SkeletonCard } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatCurrencyInr } from '@/utils/format';

export const MerchantBusinessPage = () => {
    const { user, refreshProfile } = useAuth();
    const { pushToast } = useToast();

    const [business, setBusiness] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Business form state
    const [bizName, setBizName] = useState('');
    const [bizDesc, setBizDesc] = useState('');
    const [bizCategory, setBizCategory] = useState('Restaurants & Cafes');
    const [savingBiz, setSavingBiz] = useState(false);

    // Branch form state
    const [branchName, setBranchName] = useState('');
    const [branchAddress, setBranchAddress] = useState('');
    const [branchLocality, setBranchLocality] = useState('');
    const [branchCity, setBranchCity] = useState('Bengaluru');
    const [branchLat, setBranchLat] = useState('12.9784');
    const [branchLng, setBranchLng] = useState('77.6408');
    const [branchHours, setBranchHours] = useState('08:30 AM - 10:00 PM');
    const [addingBranch, setAddingBranch] = useState(false);

    // Product form state
    const [prodTitle, setProdTitle] = useState('');
    const [prodDesc, setProdDesc] = useState('');
    const [prodPrice, setProdPrice] = useState('');
    const [addingProd, setAddingProd] = useState(false);

    const loadBusiness = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const bizId = user?.businessId;
            if (!bizId) {
                setBusiness(null);
                setLoading(false);
                return;
            }
            const res = await discoveryApi.getBusiness(bizId);
            setBusiness(res);
            setBizName(res.name);
            setBizDesc(res.description);
            if (res.categories[0])
                setBizCategory(res.categories[0]);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load business profile.');
        }
        finally {
            setLoading(false);
        }
    }, [user?.businessId]);

    useEffect(() => {
        void loadBusiness();
    }, [loadBusiness]);

    const handleSaveBusiness = async (e) => {
        e.preventDefault();
        setSavingBiz(true);
        try {
            if (business) {
                const updated = await merchantApi.updateBusiness(business.id, {
                    name: bizName,
                    description: bizDesc,
                    categories: [bizCategory],
                });
                setBusiness(updated);
                pushToast({ title: 'Business profile updated', tone: 'success' });
            }
            else {
                const created = await merchantApi.createBusiness({
                    name: bizName,
                    description: bizDesc,
                    categories: [bizCategory],
                });
                setBusiness(created);
                await refreshProfile();
                pushToast({
                    title: 'Business created',
                    description: 'Submitted for verification review.',
                    tone: 'success',
                });
            }
        }
        catch (err) {
            pushToast({
                title: 'Unable to save business',
                description: err instanceof Error ? err.message : undefined,
                tone: 'error',
            });
        }
        finally {
            setSavingBiz(false);
        }
    };

    const handleAddBranch = async (e) => {
        e.preventDefault();
        if (!business)
            return;
        const lat = Number(branchLat);
        const lng = Number(branchLng);
        if (Number.isNaN(lat) || Number.isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            pushToast({ title: 'Enter valid latitude and longitude coordinates', tone: 'warning' });
            return;
        }
        setAddingBranch(true);
        try {
            await merchantApi.createBranch(business.id, {
                name: branchName,
                address: branchAddress,
                locality: branchLocality,
                city: branchCity,
                coordinates: [lng, lat], // GeoJSON [longitude, latitude]
                openingHours: branchHours,
            });
            pushToast({ title: 'Branch added', tone: 'success' });
            setBranchName('');
            setBranchAddress('');
            setBranchLocality('');
            await loadBusiness();
        }
        catch (err) {
            pushToast({
                title: 'Unable to add branch',
                description: err instanceof Error ? err.message : undefined,
                tone: 'error',
            });
        }
        finally {
            setAddingBranch(false);
        }
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        if (!business)
            return;
        setAddingProd(true);
        try {
            await merchantApi.createProduct({
                businessId: business.id,
                branchIds: business.branches.map((b) => b.id),
                title: prodTitle,
                description: prodDesc,
                price: prodPrice ? Number(prodPrice) : undefined,
                currency: 'INR',
            });
            pushToast({ title: 'Product/service added to catalog', tone: 'success' });
            setProdTitle('');
            setProdDesc('');
            setProdPrice('');
            await loadBusiness();
        }
        catch (err) {
            pushToast({
                title: 'Unable to add product',
                description: err instanceof Error ? err.message : undefined,
                tone: 'error',
            });
        }
        finally {
            setAddingProd(false);
        }
    };

    if (loading)
        return <SkeletonCard variant="row"/>;
    if (error)
        return <ErrorState message={error} onRetry={loadBusiness}/>;

    return (<div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">
          Business profile, branches &amp; catalog
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Keep your verified details, branch map coordinates, and product catalog accurate.
        </p>
      </div>

      {/* Business Profile Form */}
      <form onSubmit={handleSaveBusiness} className="surface-card p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-ink flex items-center gap-2">
            <Building2 className="w-5 h-5" aria-hidden="true"/>
            <span>{business ? 'Business profile' : 'Register your business'}</span>
          </h2>
          {business ? (<StatusBadge tone={business.verificationStatus === 'VERIFIED' ? 'success' : 'warning'} icon={business.verificationStatus === 'VERIFIED' ? 'verified' : 'clock'} label={business.verificationStatus}/>) : null}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="biz-name" className="block text-sm font-semibold text-ink mb-1.5">
              Business name
            </label>
            <input id="biz-name" type="text" required value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="e.g. Copper Kettle Roasters" className="w-full h-11 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>

          <div>
            <label htmlFor="biz-cat" className="block text-sm font-semibold text-ink mb-1.5">
              Primary category
            </label>
            <select id="biz-cat" value={bizCategory} onChange={(e) => setBizCategory(e.target.value)} className="w-full h-11 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink">
              <option>Restaurants &amp; Cafes</option>
              <option>Retail &amp; Fashion</option>
              <option>Local Experiences</option>
              <option>Services &amp; Wellness</option>
              <option>Tourist Attractions</option>
              <option>Events</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="biz-desc" className="block text-sm font-semibold text-ink mb-1.5">
            About your business
          </label>
          <textarea id="biz-desc" required rows={3} value={bizDesc} onChange={(e) => setBizDesc(e.target.value)} placeholder="Describe what customers can experience or buy at your store..." className="w-full p-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
        </div>

        <div className="flex justify-end">
          <Button type="submit" loading={savingBiz}>
            {business ? 'Save profile' : 'Create business'}
          </Button>
        </div>
      </form>

      {/* Branches */}
      {business ? (<section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 surface-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-ink flex items-center gap-2">
              <MapPin className="w-5 h-5" aria-hidden="true"/>
              <span>Branches ({business.branches.length})</span>
            </h2>
            <ul className="divide-y divide-border">
              {business.branches.map((br) => (<li key={br.id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-ink">{br.name}</p>
                    <p className="text-xs text-ink-muted">{br.address}</p>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {br.locality}, {br.city} · {br.openingHours}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-ink-muted tabular-nums shrink-0">
                    [{br.coordinates[1].toFixed(4)}, {br.coordinates[0].toFixed(4)}]
                  </span>
                </li>))}
            </ul>
          </div>

          <form onSubmit={handleAddBranch} className="lg:col-span-5 surface-card p-6 space-y-3.5">
            <h3 className="text-base font-bold text-ink flex items-center gap-1.5">
              <Plus className="w-4 h-4" aria-hidden="true"/>
              <span>Add branch location</span>
            </h3>
            <div>
              <label htmlFor="br-name" className="block text-xs font-semibold text-ink mb-1">
                Branch name
              </label>
              <input id="br-name" type="text" required value={branchName} onChange={(e) => setBranchName(e.target.value)} placeholder="Indiranagar Flagship" className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
            </div>
            <div>
              <label htmlFor="br-addr" className="block text-xs font-semibold text-ink mb-1">
                Street address
              </label>
              <input id="br-addr" type="text" required value={branchAddress} onChange={(e) => setBranchAddress(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="br-loc" className="block text-xs font-semibold text-ink mb-1">
                  Locality
                </label>
                <input id="br-loc" type="text" required value={branchLocality} onChange={(e) => setBranchLocality(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
              </div>
              <div>
                <label htmlFor="br-city" className="block text-xs font-semibold text-ink mb-1">
                  City
                </label>
                <input id="br-city" type="text" required value={branchCity} onChange={(e) => setBranchCity(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="br-lat" className="block text-xs font-semibold text-ink mb-1">
                  Latitude
                </label>
                <input id="br-lat" type="text" required value={branchLat} onChange={(e) => setBranchLat(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink tabular-nums"/>
              </div>
              <div>
                <label htmlFor="br-lng" className="block text-xs font-semibold text-ink mb-1">
                  Longitude
                </label>
                <input id="br-lng" type="text" required value={branchLng} onChange={(e) => setBranchLng(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink tabular-nums"/>
              </div>
            </div>
            <div>
              <label htmlFor="br-hours" className="block text-xs font-semibold text-ink mb-1">
                Opening hours
              </label>
              <input id="br-hours" type="text" required value={branchHours} onChange={(e) => setBranchHours(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
            </div>
            <Button type="submit" loading={addingBranch} className="w-full">
              Add branch
            </Button>
          </form>
        </section>) : null}

      {/* Products & Services */}
      {business ? (<section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 surface-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-ink">
              Products &amp; services ({business.products.length})
            </h2>
            <ul className="divide-y divide-border">
              {business.products.map((prod) => (<li key={prod.id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-ink">{prod.title}</p>
                    <p className="text-xs text-ink-muted">{prod.description}</p>
                  </div>
                  {prod.price !== undefined ? (<span className="text-sm font-bold text-ink tabular-nums shrink-0">
                      {formatCurrencyInr(prod.price)}
                    </span>) : null}
                </li>))}
            </ul>
          </div>

          <form onSubmit={handleAddProduct} className="lg:col-span-5 surface-card p-6 space-y-3.5">
            <h3 className="text-base font-bold text-ink flex items-center gap-1.5">
              <PackagePlus className="w-4 h-4" aria-hidden="true"/>
              <span>Add product or service</span>
            </h3>
            <div>
              <label htmlFor="prod-title" className="block text-xs font-semibold text-ink mb-1">
                Item name
              </label>
              <input id="prod-title" type="text" required value={prodTitle} onChange={(e) => setProdTitle(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
            </div>
            <div>
              <label htmlFor="prod-desc" className="block text-xs font-semibold text-ink mb-1">
                Description
              </label>
              <textarea id="prod-desc" required rows={2} value={prodDesc} onChange={(e) => setProdDesc(e.target.value)} className="w-full p-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
            </div>
            <div>
              <label htmlFor="prod-price" className="block text-xs font-semibold text-ink mb-1">
                Price (INR, optional)
              </label>
              <input id="prod-price" type="number" min={0} value={prodPrice} onChange={(e) => setProdPrice(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink tabular-nums"/>
            </div>
            <Button type="submit" loading={addingProd} className="w-full">
              Add to catalog
            </Button>
          </form>
        </section>) : null}
    </div>);
};

