import { NextResponse } from 'next/server';
import { fetchOfficialStops } from '@/lib/transit/officialStops';
import type { StopResult } from '@/lib/transit/geo';

export const revalidate = 86400;

/** Returns verified TheBus stop locations; no hand-placed bus coordinates. */
export async function GET() {
  try {
    const stops = await fetchOfficialStops();
    return NextResponse.json({ source: 'Honolulu OTS GIS', stops, updatedAt: new Date().toISOString() } satisfies StopResult);
  } catch {
    return NextResponse.json({ source: 'unavailable', stops: [], message: 'Honolulu stop map unavailable. Try again later or use the official TheBus stop map.' } satisfies StopResult, { status: 503 });
  }
}
