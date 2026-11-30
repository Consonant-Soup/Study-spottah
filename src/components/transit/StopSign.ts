import L from 'leaflet';

/** Every stop uses the same recognizable octagonal STOP sign. */
export function makeStopSign(service: 'thebus' | 'rainbow', active = false): L.DivIcon {
  const footerColor = service === 'thebus' ? '#91a8eb' : '#7d9946';
  const short = service === 'thebus' ? 'BUS' : 'UH';
  const size = active ? 49 : 40;
  return L.divIcon({
    className: 'study-transit-stop',
    html: `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size+15}" viewBox="0 0 50 66" aria-hidden="true"><path d="M15 1H35L49 15V35L35 49H15L1 35V15Z" fill="#d53539" stroke="#101010" stroke-width="3"/><path d="M14 6H36L44 14V36L36 44H14L6 36V14Z" fill="none" stroke="#fff" stroke-width="1.6"/><text x="25" y="29" font-family="Arial,sans-serif" font-size="12" font-weight="900" text-anchor="middle" fill="white">STOP</text><rect x="10" y="51" width="30" height="14" fill="${footerColor}" stroke="#111" stroke-width="2"/><text x="25" y="61" font-family="Arial,sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#000">${short}</text></svg>`,
    iconSize: [size, size+15],
    iconAnchor: [size/2, size+14],
    popupAnchor: [0, -size-2],
  });
}

/** GPS vehicle positions are distinct from physical bus-stop signs. */
export function makeVehicleIcon(): L.DivIcon {
  return L.divIcon({
    className: 'study-transit-vehicle',
    html: '<div style="width:34px;height:34px;border:2px solid #000;background:#8eb3eb;color:#000;display:grid;place-items:center;font-size:12px;font-weight:900;box-shadow:2px 2px 0 #000">BUS</div>',
    iconSize: [34, 34], iconAnchor: [17, 17], popupAnchor: [0, -18],
  });
}
