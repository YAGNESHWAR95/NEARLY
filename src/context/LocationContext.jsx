import React, { createContext, useCallback, useContext, useState } from 'react';

export const PRESET_AREAS = [
  { id: 'indiranagar', areaLabel: 'Indiranagar 100ft Rd', city: 'Bengaluru', lat: 12.9784, lng: 77.6408 },
  { id: 'koramangala', areaLabel: 'Koramangala 4th Block', city: 'Bengaluru', lat: 12.9352, lng: 77.6245 },
  { id: 'jayanagar', areaLabel: 'Jayanagar 4th Block', city: 'Bengaluru', lat: 12.925, lng: 77.5838 },
  { id: 'mgroad', areaLabel: 'MG Road & Church St', city: 'Bengaluru', lat: 12.9756, lng: 77.6066 },
  { id: 'malleshwaram', areaLabel: 'Malleshwaram 8th Cross', city: 'Bengaluru', lat: 13.0031, lng: 77.5643 },
];

const LOCATION_STORAGE_KEY = 'nearly_selected_location';

const DEFAULT_LOCATION = {
  mode: 'manual',
  areaLabel: PRESET_AREAS[0].areaLabel,
  city: PRESET_AREAS[0].city,
  coordinates: { lat: PRESET_AREAS[0].lat, lng: PRESET_AREAS[0].lng },
};

const LocationContext = createContext(null);

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useState(() => {
    try {
      const saved = window.localStorage.getItem(LOCATION_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return DEFAULT_LOCATION;
  });

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [permissionError, setPermissionError] = useState(null);
  const [isRequestingGps, setIsRequestingGps] = useState(false);

  const persistLocation = useCallback((next) => {
    setLocation(next);
    try {
      window.localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }, []);

  const selectManualArea = useCallback(
    (area) => {
      setPermissionError(null);
      persistLocation({
        mode: 'manual',
        areaLabel: area.areaLabel,
        city: area.city,
        coordinates: { lat: area.lat, lng: area.lng },
      });
      setIsPickerOpen(false);
    },
    [persistLocation],
  );

  const requestBrowserLocation = useCallback(
    (mode) => {
      if (!('geolocation' in navigator)) {
        setPermissionError(
          'Your browser does not support device location. Pick an area manually below.',
        );
        return;
      }

      setIsRequestingGps(true);
      setPermissionError(null);

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsRequestingGps(false);
          const rawLat = pos.coords.latitude;
          const rawLng = pos.coords.longitude;
          // Approximate mode rounds coordinates (~1.1km grid) for minimal location precision
          const lat = mode === 'approximate' ? Number(rawLat.toFixed(2)) : Number(rawLat.toFixed(4));
          const lng = mode === 'approximate' ? Number(rawLng.toFixed(2)) : Number(rawLng.toFixed(4));

          persistLocation({
            mode,
            areaLabel:
              mode === 'approximate' ? 'Approximate neighborhood' : 'Current location',
            city: 'Nearby',
            coordinates: { lat, lng },
            accuracyMeters: Math.round(pos.coords.accuracy),
          });
          setIsPickerOpen(false);
        },
        (err) => {
          setIsRequestingGps(false);
          const denied = err.code === err.PERMISSION_DENIED;
          setPermissionError(
            denied
              ? 'Location permission was declined. You can continue exploring anytime by choosing a neighborhood manually.'
              : 'Could not determine your position right now. Choose an area manually below.',
          );
          if (denied) {
            persistLocation({
              ...location,
              mode: 'denied',
            });
          }
        },
        {
          enableHighAccuracy: mode === 'precise',
          timeout: 8000,
          maximumAge: 120_000,
        },
      );
    },
    [location, persistLocation],
  );

  return (
    <LocationContext.Provider
      value={{
        location,
        isPickerOpen,
        permissionError,
        isRequestingGps,
        openPicker: () => setIsPickerOpen(true),
        closePicker: () => setIsPickerOpen(false),
        selectManualArea,
        requestBrowserLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocationContext must be used inside LocationProvider');
  return ctx;
}
