export function formatExpiryCountdown(endAtIso) {
  const end = new Date(endAtIso).getTime();
  const now = Date.now();
  const diffMs = end - now;

  if (Number.isNaN(end) || diffMs <= 0) {
    return { label: 'Expired', tone: 'danger', isExpired: true };
  }

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (hours < 1) {
    const mins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
    return { label: `Ends in ${mins}m`, tone: 'warning', isExpired: false };
  }
  if (hours < 24) {
    return { label: `Ends in ${hours}h`, tone: 'warning', isExpired: false };
  }
  if (days <= 3) {
    return { label: `${days}d left`, tone: 'warning', isExpired: false };
  }
  return {
    label: `Valid until ${new Date(end).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
    })}`,
    tone: 'neutral',
    isExpired: false,
  };
}

export function formatDistance(distanceMeters, fallbackLabel) {
  if (fallbackLabel) return fallbackLabel;
  if (distanceMeters === undefined || Number.isNaN(distanceMeters)) return 'Nearby';
  if (distanceMeters < 1000) {
    const rounded = Math.max(50, Math.round(distanceMeters / 50) * 50);
    return `~${rounded} m`;
  }
  return `~${(distanceMeters / 1000).toFixed(1)} km`;
}

export function formatCurrencyInr(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildExternalDirectionsUrl(coordinates, placeName) {
  const [lng, lat] = coordinates;
  const query = encodeURIComponent(`${lat},${lng} (${placeName})`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
