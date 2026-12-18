import React, { useState } from 'react';
import { Compass, MapPin, Navigation, ShieldCheck } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { PRESET_AREAS, useLocationContext } from '@/context/LocationContext';

export const LocationPickerModal = () => {
  const {
    location,
    isPickerOpen,
    closePicker,
    selectManualArea,
    requestBrowserLocation,
    permissionError,
    isRequestingGps,
  } = useLocationContext();

  const [areaSearch, setAreaSearch] = useState('');

  const filteredAreas = PRESET_AREAS.filter(
    (area) =>
      area.areaLabel.toLowerCase().includes(areaSearch.toLowerCase()) ||
      area.city.toLowerCase().includes(areaSearch.toLowerCase()),
  );

  return (
    <Modal
      open={isPickerOpen}
      onClose={closePicker}
      title="Choose your discovery area"
      description="NEARLY uses your selected neighborhood only when searching nearby offers—never continuous background tracking."
    >
      <div className="space-y-5">
        {/* Privacy rationale */}
        <div className="flex items-start gap-3 p-3.5 rounded-control bg-surface-muted border border-border">
          <ShieldCheck className="w-5 h-5 text-[var(--color-teal-ink)] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs text-ink-muted leading-relaxed">
            <span className="font-semibold text-ink">Opt-in location privacy:</span> Merchants never
            see your exact coordinates or movement history. You can switch areas manually anytime.
          </div>
        </div>

        {/* Browser geolocation options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <Button
            variant="primary"
            onClick={() => requestBrowserLocation('approximate')}
            loading={isRequestingGps}
            leftIcon={<Compass className="w-4 h-4" aria-hidden="true" />}
          >
            Use approximate area
          </Button>
          <Button
            variant="outline"
            onClick={() => requestBrowserLocation('precise')}
            loading={isRequestingGps}
            leftIcon={<Navigation className="w-4 h-4" aria-hidden="true" />}
          >
            Use current GPS once
          </Button>
        </div>

        {permissionError ? (
          <p
            role="alert"
            className="text-xs font-medium text-warning bg-warning-bg border border-[var(--color-warning-border)] rounded-control p-3"
          >
            {permissionError}
          </p>
        ) : null}

        {/* Manual area fallback */}
        <div>
          <label htmlFor="manual-area-search" className="block text-sm font-semibold text-ink mb-2">
            Or pick a neighborhood manually
          </label>
          <input
            id="manual-area-search"
            type="search"
            value={areaSearch}
            onChange={(e) => setAreaSearch(e.target.value)}
            placeholder="Search neighborhood (e.g. Indiranagar, Koramangala)..."
            className="w-full h-10 px-3.5 rounded-control bg-surface border border-[var(--color-border-strong)] text-sm text-ink placeholder:text-ink-muted"
          />

          <ul className="mt-3 space-y-1.5" role="list">
            {filteredAreas.map((area) => {
              const isSelected =
                location.mode === 'manual' && location.areaLabel === area.areaLabel;
              return (
                <li key={area.id}>
                  <button
                    type="button"
                    onClick={() => selectManualArea(area)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-control border text-left transition-colors ${
                      isSelected
                        ? 'bg-[var(--color-discovery-bg)] text-[var(--color-discovery-ink)] border-[var(--nearly-midnight)] font-semibold'
                        : 'bg-surface hover:bg-surface-muted border-border text-ink'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-sm">
                      <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{area.areaLabel}</span>
                    </span>
                    <span className="text-xs opacity-80">{area.city}</span>
                  </button>
                </li>
              );
            })}
            {filteredAreas.length === 0 ? (
              <li className="text-xs text-ink-muted py-3 text-center">
                No matching neighborhoods in preset list. Try &ldquo;Indiranagar&rdquo; or
                &ldquo;Koramangala&rdquo;.
              </li>
            ) : null}
          </ul>
        </div>
      </div>
    </Modal>
  );
};
