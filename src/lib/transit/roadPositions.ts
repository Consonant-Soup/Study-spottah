/**
 * Display positions that move a few official TheBus stops onto the road.
 *
 * The Honolulu GIS gives each stop's sign/platform location, which is often on
 * the sidewalk 4–9 m from the road's centre line. With a 28 px marker that can
 * look like the stop is on top of a building. For those stops we draw the
 * marker on the curb lane (~3 m from the centre line of the road named in the
 * stop), computed from OpenStreetMap road data (© OpenStreetMap contributors).
 *
 * Safety rule: the adjusted position is used only while the official GIS
 * coordinate is still within MAX_DRIFT_METERS of the value recorded here. If the
 * city ever moves a stop, the new official location wins automatically.
 */

type RoadPosition = {
  /** Official GIS coordinate when this adjustment was computed. */
  official: [number, number];
  /** Same stop, moved onto the road. */
  road: [number, number];
};

const MAX_DRIFT_METERS = 15;

const ROAD_POSITIONS: Record<string, RoadPosition> = {
  '298': { official: [21.29914, -157.82136], road: [21.299113, -157.821362] }, // Metcalf Street
  '413': { official: [21.298674, -157.821231], road: [21.298673, -157.821206] }, // University Avenue
  '414': { official: [21.296531, -157.821292], road: [21.29653, -157.821275] }, // University Avenue
  '809': { official: [21.301122, -157.821101], road: [21.301112, -157.821077] }, // University Avenue
  '983': { official: [21.297892, -157.820754], road: [21.297892, -157.820815] }, // Sinclair Circle
  '3674': { official: [21.296412, -157.815572], road: [21.29638, -157.81558] }, // Dole Street
  '4330': { official: [21.296821, -157.819715], road: [21.296795, -157.819716] }, // Dole Street
  '4547': { official: [21.301364, -157.820096], road: [21.301385, -157.820072] }, // Maile Way
  '4548': { official: [21.301331, -157.815506], road: [21.301341, -157.815506] }, // Maile Way
  '4549': { official: [21.298932, -157.814624], road: [21.298931, -157.814613] }, // East-West Road
  '4861': { official: [21.296677, -157.818297], road: [21.296699, -157.818296] }, // Dole Street
};

/** Rough distance in metres; accurate enough for points a few metres apart. */
function metersBetween(a: [number, number], b: [number, number]): number {
  const metersPerDegLat = 110_574;
  const metersPerDegLon = 111_320 * Math.cos((a[0] * Math.PI) / 180);
  return Math.hypot((a[0] - b[0]) * metersPerDegLat, (a[1] - b[1]) * metersPerDegLon);
}

/** Returns where to draw a TheBus stop: on the road if we have a fresh adjustment, else the official spot. */
export function roadDisplayPosition(stopId: string, lat: number, lon: number): { lat: number; lon: number } {
  const entry = ROAD_POSITIONS[stopId];
  if (!entry || metersBetween(entry.official, [lat, lon]) > MAX_DRIFT_METERS) return { lat, lon };
  return { lat: entry.road[0], lon: entry.road[1] };
}
