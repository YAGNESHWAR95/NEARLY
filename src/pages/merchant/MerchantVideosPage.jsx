import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Film, UploadCloud } from 'lucide-react';
import { discoveryApi, merchantApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { ErrorState, SkeletonCard } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const ALLOWED_MIME = ['video/mp4', 'video/webm', 'video/quicktime'];
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_DURATION_SECONDS = 60;

const VIDEO_STATUS_TONE = {
    READY: { tone: 'success', icon: 'success' },
    PROCESSING: { tone: 'info', icon: 'clock' },
    PENDING_REVIEW: { tone: 'warning', icon: 'clock' },
    FAILED: { tone: 'danger', icon: 'danger' },
    REJECTED: { tone: 'danger', icon: 'danger' },
};

export const MerchantVideosPage = () => {
    const { user } = useAuth();
    const { pushToast } = useToast();

    const [business, setBusiness] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [selectedFile, setSelectedFile] = useState(null);
    const [durationSeconds, setDurationSeconds] = useState(20);
    const [caption, setCaption] = useState('');
    const [hashtags, setHashtags] = useState('#nearby #local');
    const [linkedOfferId, setLinkedOfferId] = useState('');
    const [uploadProgress, setUploadProgress] = useState(null);
    const [publishing, setPublishing] = useState(false);

    const loadVideos = useCallback(async () => {
        if (!user?.businessId) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const biz = await discoveryApi.getBusiness(user.businessId);
            setBusiness(biz);
            if (biz.offers[0])
                setLinkedOfferId(biz.offers[0].id);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to load merchant videos.');
        }
        finally {
            setLoading(false);
        }
    }, [user?.businessId]);

    useEffect(() => {
        void loadVideos();
    }, [loadVideos]);

    const handleFileChange = (file) => {
        if (!file)
            return;
        if (!ALLOWED_MIME.includes(file.type)) {
            pushToast({
                title: 'Unsupported video format',
                description: 'Please upload MP4, WebM, or MOV video files.',
                tone: 'error',
            });
            return;
        }
        if (file.size > MAX_VIDEO_BYTES) {
            pushToast({
                title: 'File exceeds 50 MB limit',
                description: 'Compress your clip below 50 MB before uploading.',
                tone: 'error',
            });
            return;
        }
        setSelectedFile(file);
    };

    const handleUploadAndPublish = async (e) => {
        e.preventDefault();
        if (!business)
            return;
        if (durationSeconds > MAX_DURATION_SECONDS || durationSeconds < 3) {
            pushToast({
                title: 'Invalid video duration',
                description: 'Short discovery videos must be between 3 and 60 seconds.',
                tone: 'warning',
            });
            return;
        }

        setPublishing(true);
        setUploadProgress(20);
        try {
            const intent = await merchantApi.requestVideoUploadIntent({
                businessId: business.id,
                branchId: business.branches[0]?.id ?? '',
                fileName: selectedFile?.name ?? 'promo-clip.mp4',
                mimeType: selectedFile?.type || 'video/mp4',
                fileSizeBytes: selectedFile?.size ?? 4_200_000,
                durationSeconds,
            });
            setUploadProgress(70);

            // Direct-to-object-storage PUT when an upload URL is returned
            if (selectedFile &&
                (intent.uploadUrl.startsWith('http') || intent.uploadUrl.startsWith('/api/v1/'))) {
                await merchantApi.uploadVideoBinary(intent.uploadUrl, selectedFile);
            }
            setUploadProgress(95);

            await merchantApi.publishVideo(intent.videoId, {
                caption,
                hashtags: hashtags
                    .split(/\s+/)
                    .map((t) => t.trim())
                    .filter(Boolean),
                linkedOfferId: linkedOfferId || undefined,
            });

            setUploadProgress(100);
            pushToast({
                title: 'Video submitted for processing',
                description: 'Transcoding & moderation status will update automatically.',
                tone: 'success',
            });
            setSelectedFile(null);
            setCaption('');
            await loadVideos();
        }
        catch (err) {
            pushToast({
                title: 'Video upload failed',
                description: err instanceof Error ? err.message : undefined,
                tone: 'error',
            });
        }
        finally {
            setPublishing(false);
            window.setTimeout(() => setUploadProgress(null), 1000);
        }
    };

    if (loading)
        return <SkeletonCard variant="row"/>;
    if (error)
        return <ErrorState message={error} onRetry={loadVideos}/>;

    return (<div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">Short videos &amp; media</h1>
        <p className="text-sm text-ink-muted mt-1">
          Upload 3–60s vertical clips via signed direct storage URLs and link them to active offers.
        </p>
      </div>

      <form onSubmit={handleUploadAndPublish} className="surface-card p-6 space-y-5">
        <h2 className="text-lg font-bold text-ink flex items-center gap-2">
          <UploadCloud className="w-5 h-5" aria-hidden="true"/>
          <span>Upload promotional video</span>
        </h2>

        <label htmlFor="video-file-input" className="block border-2 border-dashed border-[var(--color-border-strong)] rounded-card p-6 text-center cursor-pointer hover:bg-surface-muted/60 transition-colors">
          <input id="video-file-input" type="file" accept="video/mp4,video/webm,video/quicktime" className="sr-only" onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}/>
          <Film className="w-8 h-8 mx-auto text-ink-muted mb-2" aria-hidden="true"/>
          {selectedFile ? (<div className="space-y-1">
              <p className="text-sm font-bold text-ink inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--color-teal-ink)]" aria-hidden="true"/>
                {selectedFile.name}
              </p>
              <p className="text-xs text-ink-muted tabular-nums">
                {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB · {selectedFile.type}
              </p>
            </div>) : (<div className="space-y-1">
              <p className="text-sm font-semibold text-ink">
                Click to select MP4, WebM, or MOV video
              </p>
              <p className="text-xs text-ink-muted">Maximum 50 MB · 3–60 seconds</p>
            </div>)}
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vid-caption" className="block text-sm font-semibold text-ink mb-1">
              Caption
            </label>
            <input id="vid-caption" type="text" required value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Show customers what makes this stop worth visiting..." className="w-full h-10 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>

          <div>
            <label htmlFor="vid-offer" className="block text-sm font-semibold text-ink mb-1">
              Link an active offer (optional)
            </label>
            <select id="vid-offer" value={linkedOfferId} onChange={(e) => setLinkedOfferId(e.target.value)} className="w-full h-10 px-3 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink">
              <option value="">No linked offer</option>
              {(business?.offers ?? []).map((o) => (<option key={o.id} value={o.id}>
                  {o.title} ({o.discountLabel})
                </option>))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vid-tags" className="block text-xs font-semibold text-ink mb-1">
              Hashtags
            </label>
            <input id="vid-tags" type="text" value={hashtags} onChange={(e) => setHashtags(e.target.value)} className="w-full h-10 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
          </div>
          <div>
            <label htmlFor="vid-dur" className="block text-xs font-semibold text-ink mb-1">
              Duration (seconds)
            </label>
            <input id="vid-dur" type="number" min={3} max={60} value={durationSeconds} onChange={(e) => setDurationSeconds(Number(e.target.value))} className="w-full h-10 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink tabular-nums"/>
          </div>
        </div>

        {uploadProgress !== null ? (<div className="space-y-1.5" role="progressbar" aria-valuenow={uploadProgress} aria-valuemin={0} aria-valuemax={100}>
            <div className="flex justify-between text-xs font-semibold text-ink">
              <span>Uploading &amp; queueing transcode...</span>
              <span className="tabular-nums">{uploadProgress}%</span>
            </div>
            <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
              <div className="h-full bg-[var(--nearly-teal)] transition-all duration-200" style={{ width: `${uploadProgress}%` }}/>
            </div>
          </div>) : null}

        <Button type="submit" size="lg" loading={publishing} disabled={!business}>
          Publish short video
        </Button>
      </form>

      {/* Video library */}
      <section className="surface-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-ink">
          Uploaded videos ({business?.videos.length ?? 0})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(business?.videos ?? []).map((video) => {
            const st = VIDEO_STATUS_TONE[video.moderationStatus];
            return (<div key={video.id} className="p-4 rounded-card border border-border flex gap-4">
                <img src={video.posterUrl} alt={video.caption} className="w-20 h-28 object-cover rounded-control bg-surface-muted shrink-0"/>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <StatusBadge tone={st.tone} icon={st.icon} label={video.moderationStatus}/>
                  <p className="text-sm font-bold text-ink line-clamp-2">{video.caption}</p>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {video.durationSeconds}s · {video.viewCount} views · {video.saveCount} saves
                  </p>
                </div>
              </div>);
        })}
        </div>
      </section>
    </div>);
};

