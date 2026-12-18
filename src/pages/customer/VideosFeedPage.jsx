import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Film } from 'lucide-react';
import { discoveryApi } from '@/api/services';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/States';
import { VideoCard } from '@/components/ui/VideoCard';
import { useAuth } from '@/context/AuthContext';
import { useLocationContext } from '@/context/LocationContext';
import { useToast } from '@/context/ToastContext';

const VIDEO_CATEGORIES = [
    'All',
    'Restaurants & Cafes',
    'Retail & Fashion',
    'Local Experiences',
    'Services & Wellness',
    'Tourist Attractions',
];

export const VideosFeedPage = () => {
    const navigate = useNavigate();
    const { location } = useLocationContext();
    const { isAuthenticated, isSaved, toggleSave } = useAuth();
    const { pushToast } = useToast();

    const [category, setCategory] = useState('All');
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadVideos = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await discoveryApi.getVideosFeed({
                category: category === 'All' ? undefined : category,
                area: location.areaLabel,
            });
            setVideos(res.items);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load short videos.');
        }
        finally {
            setLoading(false);
        }
    }, [category, location.areaLabel]);

    useEffect(() => {
        void loadVideos();
    }, [loadVideos]);

    const handleToggleSave = async (videoId) => {
        if (!isAuthenticated) {
            pushToast({ title: 'Sign in to save videos', tone: 'info' });
            navigate('/login');
            return;
        }
        try {
            const saved = await toggleSave('VIDEO', videoId);
            pushToast({
                title: saved ? 'Video saved' : 'Removed from saved',
                tone: saved ? 'success' : 'info',
            });
        }
        catch {
            pushToast({ title: 'Could not update saved state', tone: 'error' });
        }
    };

    return (<div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-coral-ink)]">
            Short-Video Discovery
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink mt-0.5">
            Local stories around {location.areaLabel}
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Sound starts muted by default. Open linked offers or visit the business directly.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Video categories">
        {VIDEO_CATEGORIES.map((cat) => (<button key={cat} type="button" role="tab" aria-selected={category === cat} onClick={() => setCategory(cat)} className={`px-3.5 py-1.5 rounded-control text-xs sm:text-sm font-medium whitespace-nowrap border transition-colors ${category === cat
                ? 'bg-[var(--nearly-midnight)] text-white border-[var(--nearly-midnight)] font-semibold'
                : 'bg-surface text-ink border-border hover:bg-surface-muted'}`}>
            {cat}
          </button>))}
      </div>

      {error ? <ErrorState message={error} onRetry={loadVideos}/> : null}

      {loading ? (<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonCard variant="video"/>
          <SkeletonCard variant="video"/>
          <SkeletonCard variant="video"/>
        </div>) : videos.length === 0 ? (<EmptyState title="No videos in this category yet" description="Switch categories or explore another neighborhood to watch local merchant stories." actionLabel="Show all videos" onAction={() => setCategory('All')} icon={<Film className="w-6 h-6" aria-hidden="true"/>}/>) : (<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (<VideoCard key={video.id} video={video} saved={isSaved('VIDEO', video.id)} onToggleSave={handleToggleSave}/>))}
        </div>)}
    </div>);
};

