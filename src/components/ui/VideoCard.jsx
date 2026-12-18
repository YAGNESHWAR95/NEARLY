import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Bookmark,
  ExternalLink,
  MapPin,
  Pause,
  Play,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SponsoredLabel } from './StatusBadge';
import { useToast } from '@/context/ToastContext';

export const VideoCard = ({
  video,
  saved = false,
  onToggleSave,
  compact = false,
}) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const { pushToast } = useToast();

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/businesses/${video.businessId}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: video.businessName, text: video.caption, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        pushToast({ title: 'Link copied', description: url, tone: 'info' });
      }
    } catch {
      // User cancelled share sheet
    }
  };

  return (
    <article className="surface-card overflow-hidden flex flex-col">
      <div
        className={`relative ${compact ? 'aspect-[9/13]' : 'aspect-[9/15] max-h-[560px]'} bg-[var(--nearly-midnight)] overflow-hidden`}
      >
        {video.videoUrl ? (
          <video
            ref={videoRef}
            src={video.videoUrl}
            poster={video.posterUrl}
            muted={isMuted}
            playsInline
            loop
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src={video.posterUrl}
            alt={video.caption}
            className="w-full h-full object-cover"
          />
        )}

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="px-2 py-1 rounded-badge bg-[var(--color-scrim)] text-white text-xs font-medium tabular-nums">
              {video.durationSeconds}s
            </span>
            {video.sponsored ? <SponsoredLabel /> : null}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              className="w-9 h-9 rounded-full bg-[var(--color-scrim)] text-white flex items-center justify-center hover:opacity-90"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              className="w-9 h-9 rounded-full bg-[var(--color-scrim)] text-white flex items-center justify-center hover:opacity-90"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Contrast-safe solid scrim footer */}
        <div className="absolute inset-x-0 bottom-0 p-3.5 bg-[var(--color-scrim)] text-white">
          <div className="flex items-center justify-between gap-2 text-xs text-white/85">
            <span className="font-semibold inline-flex items-center gap-1 truncate">
              <span className="truncate">{video.businessName}</span>
              {video.businessVerified ? (
                <BadgeCheck className="w-3.5 h-3.5 text-[#5ED3BF] shrink-0" aria-label="Verified" />
              ) : null}
            </span>
            {video.distanceLabel ? (
              <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
                <MapPin className="w-3 h-3" aria-hidden="true" />
                {video.distanceLabel}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm font-medium text-white line-clamp-2">{video.caption}</p>

          {video.linkedOfferId && video.linkedOfferTitle ? (
            <Link
              to={`/offers/${video.linkedOfferId}`}
              className="mt-2 flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-badge bg-[var(--nearly-lime)] text-[var(--nearly-midnight)] text-xs font-bold hover:opacity-95"
            >
              <span className="truncate">{video.linkedOfferTitle}</span>
              <span className="shrink-0 tabular-nums">{video.linkedOfferDiscount}</span>
            </Link>
          ) : null}
        </div>
      </div>

      {/* Action bar outside media so controls are always clear */}
      <div className="p-3 bg-surface flex items-center justify-between gap-2 border-t border-border">
        <div className="flex items-center gap-1">
          {onToggleSave ? (
            <button
              type="button"
              onClick={() => onToggleSave(video.id)}
              aria-pressed={saved}
              aria-label={saved ? 'Unsave video' : 'Save video'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-control text-xs font-semibold text-ink hover:bg-surface-muted"
            >
              <Bookmark
                className={`w-4 h-4 ${saved ? 'fill-[var(--nearly-coral)] text-[var(--color-coral-ink)]' : ''}`}
                aria-hidden="true"
              />
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleShare}
            aria-label={`Share ${video.businessName} video`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-control text-xs font-semibold text-ink hover:bg-surface-muted"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
            <span>Share</span>
          </button>
        </div>

        <Link
          to={`/businesses/${video.businessId}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-coral-ink)] hover:underline"
        >
          <span>Visit Business</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
};
