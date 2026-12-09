/**
 * Small helpers for validating latitude/longitude values that come from users
 * (URL query strings, form posts). Shared by pages and server actions.
 */

export type LatLng = { lat: number; lng: number };

/** True when both values are real numbers inside the valid world ranges. */
export function isValidLatLng(lat: unknown, lng: unknown): boolean {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  );
}

/**
 * Reads `?lat=..&lng=..` style values. Returns null for anything missing or
 * invalid so callers can simply fall back to "no location picked yet".
 */
export function parseLatLng(rawLat: unknown, rawLng: unknown): LatLng | null {
  const first = (value: unknown) => (Array.isArray(value) ? value[0] : value);
  const latText = first(rawLat);
  const lngText = first(rawLng);
  if (typeof latText !== 'string' || typeof lngText !== 'string') return null;
  if (!latText.trim() || !lngText.trim()) return null;

  const lat = Number(latText);
  const lng = Number(lngText);
  return isValidLatLng(lat, lng) ? { lat, lng } : null;
}
