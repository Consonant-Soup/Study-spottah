import type { BusArrival } from './geo';

/**
 * HEA Arrivals JSON as documented in the uploaded arrivalsJSON.pdf.
 * AppID is used exclusively by the server route; the upstream API is HTTP.
 * Never serialize the key or provider request URL to a browser response.
 */
const ENDPOINT = 'http://api.thebus.org/arrivalsJSON/';

type RawArrival = {
  id?: string | number;
  route?: string;
  headsign?: string;
  direction?: string;
  vehicle?: string;
  stopTime?: string;
  date?: string;
  estimated?: string | number;
  latitude?: string | number;
  longitude?: string | number;
  canceled?: string | number;
};
type RawResponse = {
  stop?: string;
  timestamp?: string;
  arrivals?: RawArrival[] | RawArrival;
  errorMessage?: string;
};

/** Honolulu does not observe daylight saving time (UTC-10 year-round). */
export function parseArrivalTime(dateText?: string, timeText?: string): number | null {
  const date = dateText?.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const time = timeText?.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!date || !time) return null;
  const month = Number(date[1]);
  const day = Number(date[2]);
  const year = Number(date[3]);
  const hour = Number(time[1]);
  const minute = Number(time[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour < 1 || hour > 12 || minute > 59) return null;
  const hour24 = (hour % 12) + (time[3].toUpperCase() === 'PM' ? 12 : 0);
  const millis = Date.UTC(year, month - 1, day, hour24 + 10, minute);
  const check = new Date(millis - 10 * 3600000);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  return millis;
}

export function parseHeaResponse(payload: RawResponse, now = new Date()): BusArrival[] {
  if (payload.errorMessage) throw new Error('TheBus HEA returned a provider error');
  if (payload.arrivals == null) throw new Error('TheBus HEA response contained no arrivals field');
  const arrivals = Array.isArray(payload.arrivals) ? payload.arrivals : [payload.arrivals];
  return arrivals.flatMap((raw) => {
    if (String(raw.canceled ?? '0') === '1') return [];
    const at = parseArrivalTime(raw.date, raw.stopTime);
    if (at === null || !raw.route) return [];
    const minutes = Math.ceil((at - now.getTime()) / 60000);
    if (minutes < -2 || minutes > 360) return [];
    const latitude = Number(raw.latitude);
    const longitude = Number(raw.longitude);
    const isEstimated = String(raw.estimated) === '1';
    const validGps = isEstimated && Number.isFinite(latitude) && Number.isFinite(longitude) &&
      latitude > 21.2 && latitude < 21.8 && longitude > -158.3 && longitude < -157.5;
    return [{
      id: String(raw.id ?? `${raw.route}-${raw.stopTime}`),
      route: String(raw.route).trim(),
      headsign: String(raw.headsign ?? 'Destination not provided'),
      direction: String(raw.direction ?? 'Direction unavailable'),
      minutes: Math.max(0, minutes),
      stopTime: String(raw.stopTime ?? ''),
      date: String(raw.date ?? ''),
      status: isEstimated ? 'gps-estimate' as const : 'scheduled' as const,
      vehicle: String(raw.vehicle ?? ''),
      ...(validGps ? { vehiclePosition: { lat: latitude, lon: longitude } } : {}),
    }];
  }).sort((a, b) => a.minutes - b.minutes);
}

export async function fetchHeaArrivals(stopId: string, appId: string): Promise<BusArrival[]> {
  const url = new URL(ENDPOINT);
  url.searchParams.set('key', appId);
  url.searchParams.set('stop', stopId);
  const response = await fetch(url.toString(), { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`TheBus HEA HTTP ${response.status}`);
  return parseHeaResponse(await response.json() as RawResponse);
}
