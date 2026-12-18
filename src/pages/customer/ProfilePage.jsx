import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, MapPin, QrCode, Shield, Trash2, User } from 'lucide-react';
import { customerApi } from '@/api/services';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/States';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useLocationContext } from '@/context/LocationContext';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';

export const ProfilePage = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated, logout, refreshProfile } = useAuth();
    const { location, openPicker } = useLocationContext();
    const { theme, toggleTheme } = useTheme();
    const { pushToast } = useToast();

    const [displayName, setDisplayName] = useState(user?.displayName ?? '');
    const [notificationsEnabled, setNotificationsEnabled] = useState(user?.preferences?.notificationsEnabled ?? true);
    const [saving, setSaving] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [redemptions, setRedemptions] = useState([]);
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        if (!isAuthenticated)
            return;
        customerApi.getRedemptions().then(setRedemptions).catch(() => { });
        customerApi.getNotifications().then(setNotifications).catch(() => { });
    }, [isAuthenticated]);

    if (!isAuthenticated || !user) {
        return (<EmptyState title="You are browsing as a guest" description="Sign in to manage notification preferences, saved offers, or your merchant/admin workspace." actionLabel="Sign in" onAction={() => navigate('/login')} icon={<User className="w-6 h-6" aria-hidden="true"/>}/>);
    }

    const handleSavePreferences = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await customerApi.updateMe({
                displayName,
                preferences: {
                    categories: user.preferences?.categories ?? [],
                    notificationsEnabled,
                    defaultArea: location.areaLabel,
                },
            });
            await refreshProfile();
            pushToast({ title: 'Preferences updated', tone: 'success' });
        }
        catch {
            pushToast({ title: 'Could not save preferences', tone: 'error' });
        }
        finally {
            setSaving(false);
        }
    };

    const handleRequestDeletion = async () => {
        try {
            await customerApi.updateMe({ requestDeletion: true });
            await logout();
            pushToast({
                title: 'Account deletion requested',
                description: 'Your deletion request has been recorded.',
                tone: 'info',
            });
            navigate('/');
        }
        catch {
            pushToast({ title: 'Could not process deletion request', tone: 'error' });
        }
        finally {
            setDeleteDialogOpen(false);
        }
    };

    return (<div className="max-w-3xl mx-auto space-y-6">
      <div className="surface-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[var(--nearly-midnight)] text-white flex items-center justify-center text-xl font-bold">
            {user.displayName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold text-ink">{user.displayName}</h1>
            <p className="text-sm text-ink-muted">{user.email}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <StatusBadge tone="info" icon="info" label={user.role}/>
              <StatusBadge tone="success" icon="success" label={user.status}/>
            </div>
          </div>
        </div>

        <Button variant="outline" onClick={async () => {
            await logout();
            navigate('/');
        }} leftIcon={<LogOut className="w-4 h-4" aria-hidden="true"/>}>
          Sign out
        </Button>
      </div>

      {/* Role portal shortcuts */}
      {(user.role === 'MERCHANT_OWNER' || user.role === 'MERCHANT_STAFF') && (<div className="surface-card p-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-ink">Merchant Workspace</h2>
            <p className="text-xs text-ink-muted">
              Manage your business profile, branches, offers, videos, and analytics.
            </p>
          </div>
          <Link to="/merchant">
            <Button variant="secondary">Open Merchant Portal</Button>
          </Link>
        </div>)}

      {(user.role === 'ADMIN' || user.role === 'MODERATOR') && (<div className="surface-card p-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-ink">Admin Console</h2>
            <p className="text-xs text-ink-muted">
              Review merchant verifications, moderation reports, plan config, and audit logs.
            </p>
          </div>
          <Link to="/admin">
            <Button variant="secondary">Open Admin Console</Button>
          </Link>
        </div>)}

      {/* Profile & Notification Settings */}
      <form onSubmit={handleSavePreferences} className="surface-card p-6 space-y-5">
        <h2 className="text-lg font-bold text-ink">Profile &amp; discovery preferences</h2>

        <div>
          <label htmlFor="profile-name" className="block text-sm font-semibold text-ink mb-1.5">
            Display name
          </label>
          <input id="profile-name" type="text" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full h-11 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink"/>
        </div>

        <div className="flex items-center justify-between gap-4 p-3.5 rounded-control bg-surface-muted border border-border">
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 text-ink shrink-0 mt-0.5" aria-hidden="true"/>
            <div>
              <p className="text-sm font-semibold text-ink">Saved-area offer alerts</p>
              <p className="text-xs text-ink-muted">
                Receive updates only for categories and neighborhoods you opt into.
              </p>
            </div>
          </div>
          <input type="checkbox" aria-label="Enable saved-area offer alerts" checked={notificationsEnabled} onChange={(e) => setNotificationsEnabled(e.target.checked)} className="w-5 h-5"/>
        </div>

        <div className="flex items-center justify-between gap-4 p-3.5 rounded-control bg-surface-muted border border-border">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[var(--color-coral-ink)] shrink-0 mt-0.5" aria-hidden="true"/>
            <div>
              <p className="text-sm font-semibold text-ink">
                Current location mode: {location.mode}
              </p>
              <p className="text-xs text-ink-muted">Area: {location.areaLabel}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={openPicker}>
            Update
          </Button>
        </div>

        <div className="flex items-center justify-between gap-4 p-3.5 rounded-control bg-surface-muted border border-border">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-ink shrink-0 mt-0.5" aria-hidden="true"/>
            <div>
              <p className="text-sm font-semibold text-ink">Appearance</p>
              <p className="text-xs text-ink-muted">Current theme: {theme}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={toggleTheme}>
            Switch to {theme === 'light' ? 'dark' : 'light'}
          </Button>
        </div>

        <div className="flex items-center justify-between pt-2">
          <Button type="button" variant="danger" size="sm" onClick={() => setDeleteDialogOpen(true)} leftIcon={<Trash2 className="w-4 h-4" aria-hidden="true"/>}>
            Request account deletion
          </Button>
          <Button type="submit" loading={saving}>
            Save changes
          </Button>
        </div>
      </form>

      {/* Redemption History */}
      <section className="surface-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink flex items-center gap-2">
            <QrCode className="w-5 h-5" aria-hidden="true"/>
            <span>Redemption history ({redemptions.length})</span>
          </h2>
        </div>
        {redemptions.length === 0 ? (<p className="text-sm text-ink-muted">
            You have not redeemed any offers yet. Explore nearby offers to generate a single-use
            redemption token.
          </p>) : (<ul className="divide-y divide-border text-sm">
            {redemptions.map((r) => (<li key={r.redemptionId} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <Link to={`/offers/${r.offerId}`} className="font-mono font-bold text-ink hover:underline">
                    {r.token}
                  </Link>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {new Date(r.redeemedAt).toLocaleString()} · {r.method}
                  </p>
                </div>
                <StatusBadge tone={r.status === 'REDEEMED' ? 'success' : 'info'} icon={r.status === 'REDEEMED' ? 'success' : 'clock'} label={r.status}/>
              </li>))}
          </ul>)}
      </section>

      {/* Notifications */}
      <section className="surface-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-ink flex items-center gap-2">
          <Bell className="w-5 h-5" aria-hidden="true"/>
          <span>Notifications ({notifications.length})</span>
        </h2>
        {notifications.length === 0 ? (<p className="text-sm text-ink-muted">No notifications right now.</p>) : (<ul className="divide-y divide-border text-sm">
            {notifications.map((n) => (<li key={n.id} className="py-3 flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">{n.title}</p>
                  <p className="text-xs text-ink-muted mt-0.5">{n.body}</p>
                </div>
                {!n.read ? (<Button size="sm" variant="outline" onClick={async () => {
                        await customerApi.markNotificationRead(n.id);
                        setNotifications((prev) => prev.map((item) => (item.id === n.id ? { ...item, read: true } : item)));
                    }}>
                    Mark read
                  </Button>) : (<StatusBadge tone="neutral" label="Read"/>)}
              </li>))}
          </ul>)}
      </section>

      <ConfirmDialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} onConfirm={handleRequestDeletion} title="Request account deletion?" message="This starts account anonymization and signs you out across sessions. Active redemptions and audit records follow legal retention rules." confirmLabel="Request deletion" destructive/>
    </div>);
};

