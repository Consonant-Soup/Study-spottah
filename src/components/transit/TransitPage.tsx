'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, BusFront, Clock3, ExternalLink, MapPin, RefreshCw, Search, ShieldCheck, TrainFront } from 'lucide-react';
import type { ArrivalResult, GeoStop, StopResult } from '@/lib/transit/geo';
import { RAINBOW_SHUTTLE_STOPS, RAINBOW_SOURCE } from '@/lib/transit/shuttle';
import { SOURCES, THEBUS_STOPS } from '@/lib/transit/data';
import styles from './Transit.module.css';

/** Leaflet depends on browser APIs and must not render during SSR. */
const TransitMap = dynamic(() => import('./TransitMap'), {
  ssr: false,
  loading: () => <div className={styles.mapLoading}>Loading interactive campus map…</div>,
});

type Filter = 'all' | 'thebus' | 'rainbow';

/** Separating stop data from arrivals makes upstream failures easy to isolate. */
export default function TransitPage() {
  const [busStops, setBusStops] = useState<GeoStop[]>([]);
  const [stopsStatus, setStopsStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [service, setService] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [arrivals, setArrivals] = useState<ArrivalResult | null>(null);
  const [loadingArrivals, setLoadingArrivals] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch('/api/transit/stops', { signal: controller.signal });
        if (!response.ok) throw new Error('Stops service unavailable');
        const json = await response.json() as StopResult;
        if (!controller.signal.aborted) { setBusStops(json.stops); setStopsStatus('ready'); }
      } catch {
        if (!controller.signal.aborted) setStopsStatus('error');
      }
    };
    void load();
    return () => controller.abort();
  }, []);

  // If the GIS is offline, official HEA IDs remain selectable without fake map locations.
  const fallbackBusStops: GeoStop[] = useMemo(() => busStops.length ? [] : THEBUS_STOPS.map((stop) => ({
    id: stop.id, stopId: stop.stopId, name: stop.name, subtitle: stop.subtitle,
    lat: Number.NaN, lon: Number.NaN, service: 'thebus' as const,
    accuracy: 'official-stop' as const, routes: stop.routes,
  })), [busStops.length]);
  const allStops = useMemo(() => [...busStops, ...fallbackBusStops, ...RAINBOW_SHUTTLE_STOPS], [busStops, fallbackBusStops]);
  const selected = allStops.find((stop) => stop.id === selectedId) ?? null;
  const visibleStops = allStops.filter((stop) => (service === 'all' || stop.service === service) &&
    `${stop.name} ${stop.stopId ?? ''} ${stop.subtitle ?? ''}`.toLowerCase().includes(query.toLowerCase().trim()));
  // Display only coordinates supplied by GIS, plus marked approximate UH landmarks.
  const mapStops = [...busStops, ...RAINBOW_SHUTTLE_STOPS].filter((stop) => service === 'all' || service === stop.service);

  const refresh = useCallback(() => setRefreshCount((count) => count + 1), []);

  useEffect(() => {
    // Only TheBus stops have live arrivals. The arrivals UI and map markers are
    // gated on `selected?.service === 'thebus'`, so leaving stale state untouched
    // here avoids a synchronous setState (cascading render) inside the effect.
    if (selected?.service !== 'thebus' || !selected.stopId) {
      return;
    }
    const controller = new AbortController();
    const stopId = selected.stopId;
    const load = async () => {
      setLoadingArrivals(true);
      try {
        const response = await fetch(`/api/transit/thebus?stop=${encodeURIComponent(stopId)}`, { cache: 'no-store', signal: controller.signal });
        const result = await response.json() as ArrivalResult;
        if (!controller.signal.aborted) setArrivals(result);
      } catch {
        if (!controller.signal.aborted) setArrivals({ mode: 'error', stop: stopId, arrivals: [], message: 'Could not reach the arrivals service.' });
      } finally {
        if (!controller.signal.aborted) setLoadingArrivals(false);
      }
    };
    void load();
    const interval = setInterval(() => { void load(); }, 60000);
    return () => { controller.abort(); clearInterval(interval); };
  }, [selected?.stopId, selected?.service, refreshCount]);

  const chooseStop = (id: string) => setSelectedId(id);
  const noGpsCount = arrivals?.arrivals.filter((item) => item.status === 'scheduled').length ?? 0;

  return <main className={styles.page}>
    <div className={styles.ribbon}><span>STUDY SPOTTAH / TRANSIT</span><span>UH MĀNOA · HONOLULU</span></div>
    <div className={styles.content}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}><MapPin size={15}/> THE WAY TO CLASS, MADE EASY</span>
          <h1>Catch your ride<span>.</span></h1>
          <p>Real campus bus stops, upcoming TheBus arrivals, and the Rainbow Shuttle loop — all in one place. Less wandering, more studying.</p>
          <div className={styles.heroActions}><a href="#campus-map">Explore the map <ArrowUpRight size={16}/></a><a href="#stop-list">Find a stop <Search size={16}/></a></div>
        </div>
        <div className={styles.heroGraphic}><div className={styles.heroTicket}><BusFront size={32}/><b>YOU GOT<br/>PLACES TO BE.</b><span>GO BOWS! ✦</span></div></div>
      </header>
      <div className={styles.quickFacts}>
        <span><ShieldCheck size={19}/> <strong>Official TheBus stop coordinates</strong></span>
        <span><Clock3 size={19}/> <strong>GPS ETA or scheduled — labeled</strong></span>
        <span><TrainFront size={19}/> <strong>Rainbow Shuttle stops, no fake times</strong></span>
      </div>
      <section className={styles.sectionTop} id="campus-map">
        <div><span className={styles.micro}>01 / CAMPUS TRANSIT</span><h2>Your campus, your stops.</h2><p>Zoom, pan, and tap a red STOP sign to select a location. Blue tags are TheBus; green tags are UH Rainbow Shuttle.</p></div>
        <span className={styles.dataBadge}>{stopsStatus === 'ready' ? 'GIS STOP DATA' : 'BUS MAP DATA PENDING'}</span>
      </section>
      <div className={styles.transitGrid}>
        <div className={styles.mapPanel}>
          <div className={styles.mapTop}><strong><MapPin size={17}/> Interactive map</strong><small>OpenStreetMap + Honolulu GIS</small></div>
          <div className={styles.mapFrame}>
            <TransitMap stops={mapStops} selectedId={selectedId} onSelect={chooseStop} showShuttle={service !== 'thebus'} vehicleArrivals={selected?.service === 'thebus' ? arrivals?.arrivals ?? [] : []}/>
          </div>
          <div className={styles.mapLegend}><span><i className={styles.busChip}/> TheBus stop</span><span><i className={styles.shuttleChip}/> Rainbow stop</span><span><i className={styles.vehicleChip}/> GPS bus position (when provided)</span></div>
          <p className={styles.mapWarning}>Bus stop pins use published OTS coordinates. Shuttle stop pins and the dashed connection are approximate campus landmarks, <strong>not the exact boarding signs or driven road route</strong>.</p>
          {stopsStatus === 'error' && <p className={styles.warning}>Honolulu&apos;s bus-stop coordinate service is unavailable. Shuttle landmarks remain visible, and you can still select an official HEA bus-stop ID from the directory below to get arrivals.</p>}
        </div>
        <aside className={styles.aside}>
          <div className={styles.arrivalPanel}>
            <div className={styles.panelTop}><div><span className={styles.micro}>02 / AT YOUR STOP</span><h2>{selected?.service === 'thebus' ? 'Next TheBus arrivals' : selected?.service === 'rainbow' ? 'Rainbow Shuttle' : 'Pick a stop'}</h2></div><button className={styles.refresh} type="button" onClick={refresh} aria-label="Refresh arrivals" title="Refresh arrivals"><RefreshCw size={18}/></button></div>
            {!selected && <div className={styles.emptyState}><div>🛑</div><strong>Choose a stop sign!</strong><span>Tap a map marker or select a stop below to get started.</span></div>}
            {selected?.service === 'rainbow' && <div className={styles.rainbowInfo}>
              <span className={styles.greenPill}>RAINBOW SHUTTLE</span>
              <h3>{selected.name}</h3><p>{selected.subtitle}</p>
              <p>The campus shuttle stops here. This version lists locations only — no unverified arrival times.</p>
              <p className={styles.smallNotice}>Marker shows the nearby building, not an exact signed boarding point.</p>
              <a href={RAINBOW_SOURCE} target="_blank" rel="noreferrer">UH shuttle route &amp; stop information <ExternalLink size={14}/></a>
            </div>}
            {selected?.service === 'thebus' && <div className={styles.arrivalsContent}>
              <div className={styles.stopTitle}><strong>{selected.name}</strong><span>HEA stop #{selected.stopId}</span></div>
              {loadingArrivals && <div className={styles.loading}>Checking TheBus HEA…</div>}
              {!loadingArrivals && arrivals?.mode === 'not-configured' && <div className={styles.warning}>HEA AppID is not configured on the server. See the included setup instructions.</div>}
              {!loadingArrivals && arrivals?.mode === 'error' && <div className={styles.warning}>{arrivals.message}</div>}
              {!loadingArrivals && arrivals?.mode === 'live' && <>
                <div className={styles.feedLabel}>THEBUS HEA · REQUESTED LIVE <small>Refreshes every 60 seconds</small></div>
                {arrivals.arrivals.length === 0 ? <div className={styles.emptyArrivals}>No upcoming HEA arrivals reported for this stop right now.</div> : arrivals.arrivals.slice(0, 7).map((entry) => <div className={styles.arrival} key={entry.id}>
                  <div className={styles.routeNumber}>{entry.route}</div>
                  <div className={styles.trip}><strong>{entry.headsign}</strong><small>{entry.direction}</small><small className={entry.status === 'gps-estimate' ? styles.gpsStatus : styles.scheduleStatus}>{entry.status === 'gps-estimate' ? '● GPS estimate' : '◌ Scheduled (no GPS)'}</small></div>
                  <div className={styles.eta}><strong>{entry.minutes === 0 ? 'Due' : `${entry.minutes}m`}</strong><small>{entry.stopTime}</small></div>
                </div>)}
                <p className={styles.providerNote}>{noGpsCount ? `${noGpsCount} scheduled trip(s) without GPS confirmation. ` : ''}GPS markers appear only when HEA supplies valid vehicle coordinates. Data can be delayed.</p>
                <small className={styles.updated}>Updated {arrivals.updatedAt ? new Date(arrivals.updatedAt).toLocaleTimeString('en-US', { timeZone: 'Pacific/Honolulu', hour: 'numeric', minute: '2-digit' }) : 'recently'} HST</small>
              </>}
              <a className={styles.externalLink} href={SOURCES.theBusHea} target="_blank" rel="noreferrer">Check official HEA <ExternalLink size={14}/></a>
            </div>}
          </div>
          <div className={styles.tipBox}><strong>STUDENT TIP ✦</strong><p>Need to get to campus or head back to town? Select a stop on the correct side of the street, then check its route destination and direction before boarding.</p></div>
        </aside>
      </div>
      <section className={styles.directory} id="stop-list">
        <div className={styles.sectionTop}><div><span className={styles.micro}>03 / YOUR BOARDING SPOT</span><h2>Find your stop.</h2><p>Search by stop name or TheBus HEA number. Bus arrivals work even when the coordinate map is temporarily unavailable.</p></div><span className={styles.dataBadge}>{visibleStops.length} SHOWN</span></div>
        <div className={styles.controls}><div className={styles.searchBox}><Search size={18}/><input aria-label="Search stops" placeholder="Search a stop, e.g. 983 or Frear" value={query} onChange={(event) => setQuery(event.target.value)}/></div>
          <div className={styles.filters} role="group" aria-label="Transit filter">{([['all','All stops'],['thebus','TheBus'],['rainbow','Rainbow Shuttle']] as const).map(([value,label]) => <button key={value} type="button" onClick={() => setService(value)} className={service === value ? styles.activeFilter : ''} aria-pressed={service === value}>{label}</button>)}</div>
        </div>
        <div className={styles.stopGrid}>{visibleStops.map((stop) => <button key={stop.id} className={`${styles.stopRow} ${selectedId === stop.id ? styles.selectedStop : ''}`} type="button" onClick={() => { setSelectedId(stop.id); document.getElementById('campus-map')?.scrollIntoView({ behavior: 'smooth' }); }}>
          <span className={`${styles.squareStop} ${stop.service === 'rainbow' ? styles.greenSquare : ''}`}>STOP</span>
          <span className={styles.stopRowDetails}><strong>{stop.name}</strong><small>{stop.service === 'thebus' ? `TheBus HEA #${stop.stopId} · ${stop.routes?.join(' / ') || 'See arrival routes'}` : `Rainbow Shuttle · ${stop.subtitle}`}</small></span>
          <ArrowUpRight size={18}/>
        </button>)}</div>
        {!visibleStops.length && <p className={styles.emptyDirectory}>No stops found for that search. {stopsStatus === 'error' ? 'The bus location feed is unavailable.' : 'Try another name or service.'}</p>}
      </section>
      <footer className={styles.footerNote}><span>Made for the Mānoa grind. 🌈</span><div><a href={RAINBOW_SOURCE} target="_blank" rel="noreferrer">UH Rainbow Shuttle</a><a href={SOURCES.officialBusMap} target="_blank" rel="noreferrer">UH bus-stop guide</a><a href="https://services.arcgis.com/tNJpAOha4mODLkXz/ArcGIS/rest/services/Transportation/FeatureServer/1" target="_blank" rel="noreferrer">Honolulu OTS GIS</a></div></footer>
    </div>
  </main>;
}
