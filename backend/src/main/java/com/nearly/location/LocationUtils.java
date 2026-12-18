package com.nearly.location;

import com.nearly.exception.ApiException;

public final class LocationUtils {
    private LocationUtils() {}

    public static void validateCoordinates(Double lat, Double lng) {
        if (lat == null || lng == null) return;
        if (Double.isNaN(lat) || Double.isNaN(lng) || lat < -90.0 || lat > 90.0 || lng < -180.0 || lng > 180.0) {
            throw ApiException.badRequest("INVALID_COORDINATES",
                    "Latitude must be between -90 and 90, and longitude between -180 and 180.");
        }
    }

    public static int haversineMeters(double lat1, double lng1, double lat2, double lng2) {
        final double R = 6371000.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lng2 - lng1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        return (int) Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
    }

    public static String formatApproximateDistance(Integer distanceMeters) {
        if (distanceMeters == null) return "Nearby";
        if (distanceMeters < 1000) {
            int rounded = Math.max(50, ((distanceMeters + 25) / 50) * 50);
            return "~" + rounded + " m";
        }
        return String.format("~%.1f km", distanceMeters / 1000.0);
    }

    /**
     * Rounds coordinates to ~1.1km grid cell for privacy-safe analytics aggregation.
     */
    public static String toCoarseGeoCell(Double lat, Double lng) {
        if (lat == null || lng == null) return "manual";
        return String.format("%.2f,%.2f", lat, lng);
    }
}
