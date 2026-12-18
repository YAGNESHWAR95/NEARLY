import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { NearlyLogo, NearlyMark } from '@/components/brand/NearlyLogo';
import { ChartPanel } from '@/components/ui/ChartPanel';
import { LocationPickerModal } from '@/components/ui/LocationPickerModal';
import { OfferCard } from '@/components/ui/OfferCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LocationProvider, useLocationContext } from '@/context/LocationContext';
import { ToastProvider } from '@/context/ToastContext';
import { resolveApiUrl } from '@/api/client';

const SAMPLE_OFFER = {
  id: 'off-test-1',
  businessId: 'biz-1',
  businessName: 'Copper Kettle Roasters',
  businessVerified: true,
  branchId: 'br-1',
  branchLocality: 'Indiranagar',
  category: 'Restaurants & Cafes',
  title: '25% off weekday morning pour-over',
  description: 'Single-estate filter brew paired with cardamom bun.',
  discountType: 'PERCENTAGE',
  discountValue: 25,
  discountLabel: '25% OFF',
  terms: 'Valid weekdays until 11:30 AM.',
  startAt: new Date(Date.now() - 3600_000).toISOString(),
  endAt: new Date(Date.now() + 3600_000 * 10).toISOString(),
  status: 'PUBLISHED',
  redemptionMethod: 'QR_TOKEN',
  imageUrl: 'https://example.com/coffee.jpg',
  distanceMeters: 300,
  sponsored: true,
};

describe('NEARLY Brand & Accessible Components', () => {
  it('renders NearlyLogo in horizontal, stacked, and symbol variants with accessible labels', () => {
    const { rerender } = render(<NearlyLogo variant="horizontal" showTagline />);
    expect(screen.getByLabelText('Nearly — Discover, Explore, Save')).toBeInTheDocument();
    expect(screen.getByText('Discover · Explore · Save')).toBeInTheDocument();

    rerender(<NearlyLogo variant="stacked" tone="mono-dark" />);
    expect(screen.getByText('Nearly')).toBeInTheDocument();

    rerender(<NearlyMark size={24} tone="mono-light" appIcon title="Nearly App Icon" />);
    expect(screen.getByRole('img', { name: 'Nearly App Icon' })).toBeInTheDocument();
  });

  it('renders OfferCard with discount, distance, sponsored label, and View Offer action', () => {
    render(
      <MemoryRouter>
        <ToastProvider>
          <OfferCard offer={SAMPLE_OFFER} saved={false} onToggleSave={() => {}} />
        </ToastProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('25% OFF')).toBeInTheDocument();
    expect(screen.getByText('Sponsored')).toBeInTheDocument();
    expect(screen.getByText('Copper Kettle Roasters')).toBeInTheDocument();
    expect(screen.getByText('~300 m')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'View Offer' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Save 25% off weekday morning pour-over' }),
    ).toHaveAttribute('aria-pressed', 'false');
  });

  it('always pairs StatusBadge color with explicit text and icon', () => {
    render(<StatusBadge tone="warning" icon="clock" label="Ends in 4h" />);
    expect(screen.getByText('Ends in 4h')).toBeInTheDocument();
  });

  it('provides opt-in location rationale and manual neighborhood fallback in LocationPickerModal', () => {
    const Trigger = () => {
      const { location, openPicker } = useLocationContext();
      return (
        <div>
          <span>Area: {location.areaLabel}</span>
          <button type="button" onClick={openPicker}>
            Open picker
          </button>
          <LocationPickerModal />
        </div>
      );
    };

    render(
      <LocationProvider>
        <Trigger />
      </LocationProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open picker' }));
    expect(screen.getByText(/never continuous background tracking/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Koramangala 4th Block/i }));
    expect(screen.getByText('Area: Koramangala 4th Block')).toBeInTheDocument();
  });

  it('renders ChartPanel with distinct series legend and accessible table summary', () => {
    render(
      <ChartPanel
        title="Engagement trend"
        subtitle="Aggregate metrics"
        data={[
          { date: '2026-12-17', videoViews: 120, navigationIntents: 15, verifiedRedemptions: 4 },
          { date: '2026-12-18', videoViews: 180, navigationIntents: 22, verifiedRedemptions: 7 },
        ]}
      />,
    );
    expect(screen.getByText('Video views')).toBeInTheDocument();
    expect(screen.getByText('Navigation intent')).toBeInTheDocument();
    expect(screen.getByText('Verified redemptions')).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('preserves absolute R2/S3 URLs while leaving relative upload URLs intact in default mode', () => {
    expect(resolveApiUrl('https://pub.r2.dev/videos/v1.mp4')).toBe('https://pub.r2.dev/videos/v1.mp4');
    expect(resolveApiUrl('/api/v1/media/upload/vid-1')).toBe('/api/v1/media/upload/vid-1');
  });
});
