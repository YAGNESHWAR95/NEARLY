import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  Building2,
  Compass,
  CreditCard,
  Film,
  LayoutDashboard,
  Map as MapIcon,
  MapPin,
  Moon,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Tag,
  User,
  Users,
} from 'lucide-react';
import { NearlyLogo } from '@/components/brand/NearlyLogo';
import { LocationPickerModal } from '@/components/ui/LocationPickerModal';
import { OfflineBanner } from '@/components/ui/States';
import { useAuth } from '@/context/AuthContext';
import { useLocationContext } from '@/context/LocationContext';
import { useTheme } from '@/context/ThemeContext';

const CUSTOMER_NAV = [
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/videos', label: 'Videos', icon: Film },
  { to: '/map', label: 'Map', icon: MapIcon },
  { to: '/saved', label: 'Saved', icon: Bookmark },
  { to: '/profile', label: 'Profile', icon: User },
];

const MERCHANT_NAV = [
  { to: '/merchant', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/merchant/business', label: 'Business & Branches', icon: Building2 },
  { to: '/merchant/offers', label: 'Offers', icon: Tag },
  { to: '/merchant/videos', label: 'Videos', icon: Film },
  { to: '/merchant/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/merchant/subscription', label: 'Subscription', icon: CreditCard },
];

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/verifications', label: 'Verification', icon: ShieldCheck },
  { to: '/admin/moderation', label: 'Moderation', icon: ShieldAlert },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/plans', label: 'Plans', icon: SlidersHorizontal },
  { to: '/admin/audit', label: 'Audit Logs', icon: ScrollText },
];

export const AppShell = ({ children }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { location, openPicker } = useLocationContext();
  const { user, isAuthenticated } = useAuth();
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const workspace = pathname.startsWith('/merchant')
    ? 'merchant'
    : pathname.startsWith('/admin')
      ? 'admin'
      : 'customer';

  const sideNavItems =
    workspace === 'merchant' ? MERCHANT_NAV : workspace === 'admin' ? ADMIN_NAV : CUSTOMER_NAV;

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {!isOnline ? <OfflineBanner onRetry={() => window.location.reload()} /> : null}

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <Link to="/" className="shrink-0 rounded-control focus-visible:outline-offset-4">
              <span className="sm:hidden">
                <NearlyLogo variant="symbol" size="sm" />
              </span>
              <span className="hidden sm:inline-flex">
                <NearlyLogo variant="horizontal" size="sm" />
              </span>
            </Link>

            {workspace === 'customer' ? (
              <button
                type="button"
                onClick={openPicker}
                aria-label={`Change discovery area (currently ${location.areaLabel})`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control bg-surface-muted hover:bg-border/60 text-xs sm:text-sm font-medium text-ink max-w-[190px] sm:max-w-[260px] truncate transition-colors"
              >
                <MapPin className="w-4 h-4 text-[var(--color-coral-ink)] shrink-0" aria-hidden="true" />
                <span className="truncate">{location.areaLabel}</span>
              </button>
            ) : (
              <span className="inline-flex items-center px-2.5 py-1 rounded-badge bg-[var(--nearly-midnight)] text-white text-xs font-semibold">
                {workspace === 'merchant' ? 'Merchant Portal' : 'Admin Console'}
              </span>
            )}
          </div>

          {/* Customer primary links on desktop */}
          {workspace === 'customer' ? (
            <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
              {CUSTOMER_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-control text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--color-discovery-bg)] text-[var(--color-discovery-ink)] font-semibold'
                        : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          ) : null}

          <div className="flex items-center gap-2">
            {/* Workspace portal switcher */}
            <nav
              aria-label="Portal switcher"
              className="hidden md:flex items-center p-1 rounded-control bg-surface-muted border border-border text-xs font-medium"
            >
              <button
                type="button"
                onClick={() => navigate('/discover')}
                className={`px-2.5 py-1 rounded-badge transition-colors ${
                  workspace === 'customer'
                    ? 'bg-surface text-ink shadow-sm font-semibold'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => navigate('/merchant')}
                className={`px-2.5 py-1 rounded-badge transition-colors ${
                  workspace === 'merchant'
                    ? 'bg-surface text-ink shadow-sm font-semibold'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Merchant
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className={`px-2.5 py-1 rounded-badge transition-colors ${
                  workspace === 'admin'
                    ? 'bg-surface text-ink shadow-sm font-semibold'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Admin
              </button>
            </nav>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              className="w-9 h-9 rounded-control border border-border bg-surface hover:bg-surface-muted flex items-center justify-center text-ink transition-colors"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Sun className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            {isAuthenticated && user ? (
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 h-9 px-3 rounded-control border border-border bg-surface hover:bg-surface-muted text-xs font-semibold text-ink"
              >
                <span className="w-5 h-5 rounded-full bg-[var(--nearly-midnight)] text-white flex items-center justify-center text-[11px] font-bold">
                  {user.displayName.charAt(0).toUpperCase()}
                </span>
                <span className="hidden sm:inline max-w-[110px] truncate">{user.displayName}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center justify-center h-9 px-3.5 rounded-control bg-action text-action-ink hover:bg-action-hover text-xs sm:text-sm font-semibold transition-colors"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {workspace !== 'customer' ? (
          <aside
            aria-label={`${workspace} navigation`}
            className="hidden md:flex flex-col w-60 shrink-0 border-r border-border bg-surface/60 p-4 gap-1.5"
          >
            <div className="px-3 py-2 mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              {workspace === 'merchant' ? 'Merchant Workspace' : 'Platform Admin'}
            </div>
            {sideNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={Boolean(item.end)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2.5 rounded-control text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--nearly-midnight)] text-white font-semibold'
                        : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            <div className="mt-auto pt-4 border-t border-border">
              <Link
                to="/discover"
                className="flex items-center gap-2 px-3 py-2 rounded-control text-xs font-semibold text-ink-muted hover:text-ink hover:bg-surface-muted"
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>Back to Customer App</span>
              </Link>
            </div>
          </aside>
        ) : null}

        <main id="main-content" className="flex-1 min-w-0 px-4 sm:px-6 py-6 pb-24 md:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-border px-2 py-1.5 flex items-center justify-around"
      >
        {(workspace === 'customer' ? CUSTOMER_NAV : sideNavItems.slice(0, 5)).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={Boolean(item.end)}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded-control text-[11px] font-medium min-w-[56px] ${
                  isActive ? 'text-[var(--color-coral-ink)] font-bold' : 'text-ink-muted'
                }`
              }
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="truncate max-w-[64px]">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <LocationPickerModal />
    </div>
  );
};
