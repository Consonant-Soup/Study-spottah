import L from 'leaflet';

function markerImageFor(service: 'thebus' | 'rainbow') {
  return service === 'thebus'
    ? '/transit/thebus-marker.webp'
    : '/transit/rainbow-shuttle-marker.webp';
}

/** Custom transit markers based on the provided project art. */
export function makeStopSign(service: 'thebus' | 'rainbow', active = false): L.DivIcon {
  const size = active ? 34 : 28;
  const ring = service === 'thebus' ? '#91a8eb' : '#7d9946';
  return L.divIcon({
    className: 'study-transit-stop',
    html: `
      <div style="
        width:${size}px;
        height:${size}px;
        display:grid;
        place-items:center;
        background:#fff;
        border:2px solid #111;
        box-shadow:${active ? '0 0 0 3px ' + ring + ', 2px 2px 0 #111' : '2px 2px 0 #111'};
        overflow:hidden;
      ">
        <img
          src="${markerImageFor(service)}"
          alt=""
          aria-hidden="true"
          style="width:${service === 'thebus' ? Math.round(size * 0.9) : Math.round(size * 0.98)}px;height:auto;display:block;"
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
