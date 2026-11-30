import { NextRequest, NextResponse } from 'next/server';
import { CAMPUS_HEA_IDS } from '@/lib/transit/officialStops';
import { fetchHeaArrivals } from '@/lib/transit/arrivals';
import type { ArrivalResult } from '@/lib/transit/geo';

export const dynamic = 'force-dynamic';

/**
 * GET /api/transit/thebus?stop=983
 * Validates the HEA stop number and proxies the request from the server.
 * Never exposes the HEA AppID to client JavaScript or response messages.
 */
export async function GET(request: NextRequest) {
  const stop = request.nextUrl.searchParams.get('stop') ?? '';
  if (!CAMPUS_HEA_IDS.has(stop)) {
    return NextResponse.json({ mode: 'error', stop, arrivals: [], message: 'Unknown UH-area stop ID' } satisfies ArrivalResult, { status: 400 });
  }
  const key = process.env.THEBUS_API_KEY;
  if (!key) {
    return NextResponse.json({ mode: 'not-configured', stop, arrivals: [], message: 'TheBus API key has not been set on the server.' } satisfies ArrivalResult, { headers: { 'Cache-Control': 'no-store' } });
  }
  try {
    const arrivals = await fetchHeaArrivals(stop, key);
    return NextResponse.json({ mode: 'live', stop, arrivals, updatedAt: new Date().toISOString() } satisfies ArrivalResult, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ mode: 'error', stop, arrivals: [], message: 'TheBus data is temporarily unavailable. Check HEA for the latest information.' } satisfies ArrivalResult, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
