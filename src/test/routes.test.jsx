import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/App';
import { AuthProvider } from '@/context/AuthContext';
import { LocationProvider } from '@/context/LocationContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';

function renderAt(route) {
  return render(
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <LocationProvider>
            <MemoryRouter initialEntries={[route]}>
              <AppRoutes />
            </MemoryRouter>
          </LocationProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>,
  );
}

describe('NEARLY Portal Routing, Theme Toggle & Role Guards', () => {
  it('renders LandingPage and toggles light/dark theme attribute', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          items: [],
          popularBusinesses: [],
          videos: [],
          page: 1,
          hasMore: false,
          appliedArea: 'Indiranagar 100ft Rd',
        }),
      }),
    );

    renderAt('/');
    expect(screen.getByText(/Find what is worth discovering/i)).toBeInTheDocument();

    const themeBtn = screen.getByRole('button', { name: /Switch to dark theme/i });
    fireEvent.click(themeBtn);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    const lightBtn = screen.getByRole('button', { name: /Switch to light theme/i });
    fireEvent.click(lightBtn);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    vi.unstubAllGlobals();
  });

  it('shows guest / sign-in guards for Merchant and Admin portals when unauthenticated', () => {
    renderAt('/merchant');
    expect(screen.getByText(/Sign in with a Merchant account/i)).toBeInTheDocument();

    renderAt('/admin');
    expect(screen.getByText(/Admin or Moderator access required/i)).toBeInTheDocument();
  });

  it('renders DiscoverPage empty state when API returns no nearby results', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          items: [],
          popularBusinesses: [],
          videos: [],
          page: 1,
          hasMore: false,
          appliedArea: 'Indiranagar 100ft Rd',
        }),
      }),
    );

    renderAt('/discover');
    expect(await screen.findByText(/No nearby offers match these filters/i)).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it('renders DiscoverPage error state without empty-filter state when backend is unreachable, then recovers on retry', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          items: [],
          popularBusinesses: [],
          videos: [],
          page: 1,
          hasMore: false,
          appliedArea: 'Indiranagar 100ft Rd',
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    renderAt('/discover');
    expect(await screen.findByRole('alert')).toHaveTextContent(/Unable to reach the NEARLY server/i);
    expect(screen.queryByText(/No nearby offers match these filters/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Try again/i }));
    expect(await screen.findByText(/No nearby offers match these filters/i)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it('shows loading skeletons without error or empty state while DiscoverPage request is pending', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));

    const { container } = renderAt('/discover');
    expect(container.querySelectorAll('.animate-pulse').length).toBe(3);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByText(/No nearby offers match these filters/i)).not.toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
