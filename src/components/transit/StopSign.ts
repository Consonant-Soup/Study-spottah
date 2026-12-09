import L from 'leaflet';

function markerImageFor(service: 'thebus' | 'rainbow') {
  return service === 'thebus'
    ? '/transit/thebus-marker.webp'
    : '/transit/rainbow-shuttle-marker.webp';
}

/**
 * Small round transit markers based on the provided project art.
 * The coloured ring matches the map legend (blue = TheBus, green = Rainbow Shuttle)
 * so the two services stay easy to tell apart at this size.
 */
export function makeStopSign(service: 'thebus' | 'rainbow', active = false): L.DivIcon {
  const size = active ? 28 : 22;
  const ring = service === 'thebus' ? '#91a8eb' : '#7d9946';
  return L.divIcon({
    className: 'study-transit-stop',
    html: `
      <div style="
        box-sizing:border-box;
        width:${size}px;
        height:${size}px;
        display:grid;
        place-items:center;
        padding:2px;
        background:#fff;
        border:2px solid ${ring};
        border-radius:50%;
        box-shadow:${active ? '0 0 0 2px #111, 0 0 0 5px ' + ring : '0 0 0 1px #111'};
        overflow:hidden;
      ">
        <img
          src="${markerImageFor(service)}"
          alt=""
          aria-hidden="true"
          style="width:100%;height:100%;object-fit:contain;display:block;"
        />
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

/** GPS vehicle positions are distinct from physical stop markers. */
export function makeVehicleIcon(): L.DivIcon {
  return L.divIcon({
    className: 'study-transit-vehicle',
    html: '<div style="width:30px;height:30px;border:2px solid #000;background:#8eb3eb;color:#000;display:grid;place-items:center;font-size:11px;font-weight:900;box-shadow:2px 2px 0 #000">BUS</div>',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16],
  });
}
