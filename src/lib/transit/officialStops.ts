import { THEBUS_STOPS } from './data';
import type { GeoStop } from './geo';
import { roadDisplayPosition } from './roadPositions';

/**
 * Use the Oʻahu Transit Services / Honolulu open ArcGIS stop layer.
 * The 2025 UH transit guide supplies the allowed HEA stop IDs.
 * This avoids the old percentage-based, hand-drawn map coordinates.
 */
const GIS_URL = 'https://services.arcgis.com/tNJpAOha4mODLkXz/ArcGIS/rest/services/Transportation/FeatureServer/1/query';

type ArcgisFeature = {
  attributes?: {
    stopid?: string | number | null;
    stopname?: string | null;
    lat?: number | null;
    lon?: number | null;
  };
};
type ArcgisResponse = { features?: ArcgisFeature[]; error?: { message?: string } };

export const CAMPUS_HEA_IDS = new Set(THEBUS_STOPS.map((stop) => stop.stopId).filter((id): id is string => Boolean(id)));

export function parseOfficialStops(payload: ArcgisResponse): GeoStop[] {
  if (payload.error || !Array.isArray(payload.features)) {
    throw new Error('Honolulu bus-stop GIS response is unavailable');
  }
  const results = new Map<string, GeoStop>();
  for (const row of payload.features) {
    const attr = row.attributes;
    const stopId = String(attr?.stopid ?? '').trim();
    if (!CAMPUS_HEA_IDS.has(stopId) || typeof attr?.lat !== 'number' || typeof attr?.lon !== 'number') continue;
    if (!Number.isFinite(attr.lat) || !Number.isFinite(attr.lon)) continue;
    if (attr.lat < 21.28 || attr.lat > 21.32 || attr.lon < -157.84 || attr.lon > -157.80) continue;
    const known = THEBUS_STOPS.find((item) => item.stopId === stopId);
    // Draw the marker on the road instead of the sidewalk/building edge.
    const display = roadDisplayPosition(stopId, attr.lat, attr.lon);
    results.set(stopId, {
      id: `bus-${stopId}`,
      stopId,
      name: attr.stopname?.trim() || known?.name || `TheBus stop ${stopId}`,
      lat: display.lat,
      lon: display.lon,
      service: 'thebus',
      accuracy: 'official-stop',
      subtitle: known?.subtitle ?? 'Near UH Mānoa',
      routes: known?.routes,
    });
  }
  return Array.from(results.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchOfficialStops(): Promise<GeoStop[]> {
  const ids = Array.from(CAMPUS_HEA_IDS);
  const params = new URLSearchParams({
    f: 'json',
    where: `stopid IN (${ids.map((id) => `'${id}'`).join(',')})`,
    outFields: 'stopid,stopname,lat,lon',
    returnGeometry: 'false',
  });
  const res = await fetch(`${GIS_URL}?${params.toString()}`, {
    next: { revalidate: 86400 },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`Honolulu GIS HTTP ${res.status}`);
  const payload = await res.json() as ArcgisResponse;
  const stops = parseOfficialStops(payload);
  if (!stops.length) throw new Error('GIS returned no verified campus stops');
  return stops;
}
