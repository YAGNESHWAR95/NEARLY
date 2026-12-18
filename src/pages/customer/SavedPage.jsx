import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2 } from 'lucide-react';
import { customerApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { formatExpiryCountdown } from '@/utils/format';

export const SavedPage = () => {
    const { isAuthenticated, savedItems, refreshProfile } = useAuth();
    const { pushToast } = useToast();
    const [filterType, setFilterType] = useState('ALL');
    const [removingId, setRemovingId] = useState(null);

    const filtered = useMemo(() => savedItems.filter((item) => (filterType === 'ALL' ? true : item.targetType === filterType)), [filterType, savedItems]);

    const handleRemove = async (savedId) => {
        setRemovingId(savedId);
        try {
            await customerApi.removeSaved(savedId);
            await refreshProfile();
            pushToast({ title: 'Removed from saved', tone: 'info' });
        }
        catch {
            pushToast({ title: 'Unable to remove saved item', tone: 'error' });
        }
        finally {
            setRemovingId(null);
        }
    };

    if (!isAuthenticated) {
        return (<EmptyState title="Sign in to view your saved places and offers" description="Bookmark neighborhood offers, shops, and videos so you can find them again before they expire." actionLabel="Sign in" onAction={() => {
                window.location.assign('/login');
            }} icon={<Bookmark className="w-6 h-6" aria-hidden="true"/>}/>);
    }

    return (<div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">Saved places &amp; offers</h1>
        <p className="text-sm text-ink-muted mt-1">
          Keep track of offers before expiry and revisit local businesses you follow.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['ALL', 'OFFER', 'BUSINESS', 'VIDEO'].map((t) => (<button key={t} type="button" onClick={() => setFilterType(t)} className={`px-3.5 py-1.5 rounded-control text-xs font-semibold border ${filterType === t
                ? 'bg-[var(--nearly-midnight)] text-white border-[var(--nearly-midnight)]'
                : 'bg-surface text-ink border-border hover:bg-surface-muted'}`}>
            {t === 'ALL' ? `All (${savedItems.length})` : `${t.charAt(0)}${t.slice(1).toLowerCase()}s`}
          </button>))}
      </div>

      {filtered.length === 0 ? (<EmptyState title="Nothing saved here yet" description="Tap the bookmark icon on any offer, video, or business to save it for later." icon={<Bookmark className="w-6 h-6" aria-hidden="true"/>}/>) : (<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
                const expiry = item.expiryAt ? formatExpiryCountdown(item.expiryAt) : null;
                const targetHref = item.targetType === 'OFFER'
                    ? `/offers/${item.targetId}`
                    : `/businesses/${item.businessId}`;

                return (<div key={item.savedId} className="surface-card p-4 flex gap-4 items-center">
                <img src={item.imageUrl} alt={item.title} className="w-20 h-20 rounded-control object-cover shrink-0 bg-surface-muted"/>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge tone="neutral" label={item.targetType}/>
                    {expiry ? (<StatusBadge tone={expiry.isExpired ? 'danger' : expiry.tone === 'warning' ? 'warning' : 'success'} icon="clock" label={expiry.label}/>) : null}
                  </div>
                  <Link to={targetHref} className="block text-base font-bold text-ink hover:underline truncate">
                    {item.title}
                  </Link>
                  <p className="text-xs text-ink-muted truncate">
                    {item.subtitle}
                    {item.distanceLabel ? ` · ${item.distanceLabel}` : ''}
                  </p>
                </div>

                <Button variant="ghost" size="sm" loading={removingId === item.savedId} aria-label={`Remove ${item.title} from saved`} onClick={() => handleRemove(item.savedId)}>
                  <Trash2 className="w-4 h-4 text-danger" aria-hidden="true"/>
                </Button>
              </div>);
            })}
        </div>)}
    </div>);
};

