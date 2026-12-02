'use client';

import { IBooking, ITourThumbnail } from '@/utils/interface-frontend';
import { useEffect, useRef } from 'react';
import logoLight from '@/assets/images/logoLight.png';


export default function VaucherContent({ b, tour, witLogoUrl, witQrSvg, 
  // witTicketLine, 
  QRCodeURL }: { b: IBooking; tour: ITourThumbnail; witLogoUrl: string; witQrSvg: any; 
  // witTicketLine: ()=>void; 
  QRCodeURL:string }) {
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!frameRef.current) return;
    frameRef.current.srcdoc = buildVoucherHtml(b, tour, logoLight.src, witQrSvg, 
      // witTicketLine, 
    ()=>{},
      QRCodeURL);
  }, [
    b, tour, witLogoUrl, witQrSvg, 
    // witTicketLine
  ]);

  return (
    <iframe
      ref={frameRef}
      title="Booking Voucher"
      style={{ width: '100%', minHeight: '100vh', border: 'none', display: 'block' }}
    />
  );
}

const witTicketLine = (tkt: any, reserved: any) => reserved
  ? 'Complete your payment to confirm — your entry tickets then follow.'
  : tkt === 'day-before'
    ? 'We email your named venue tickets the day before your walk.'
    : tkt === 'guide'
      ? 'Your guide brings your entry tickets on the day — nothing to print or download.'
      : 'Your entry tickets arrive by email right after booking.';

function buildVoucherHtml(b: IBooking, tour: ITourThumbnail, witLogoUrl = '', witQrSvg = null, witTicketLine:any, QRCodeURL:string) {
  const navy = '#14304f';
  const yellow = '#ffc73d';
  const border = '#e4e8ef';
  const muted = '#5b6a80';
  const subtle = '#7b8798';
  const warnBg = '#fff4dd';
  const serif = 'Georgia, "Times New Roman", serif';
  const sans = 'system-ui, -apple-system, sans-serif';

  const esc = (t:any) =>
    String(t ?? '')
      .replace(/&/g, '&')
      .replace(/</g, '<')
      .replace(/>/g, '>')
      .replace(/"/g, '"');

  const reserved = b?.status === 'RESERVED';
  // const tkt = tour?.ticketing;
  const tkt = true;
  const meet = tour?.meeting || {};
  const route = tour?.route || [];
  const pol = {
    // cancelHours: tour?.cancelHours ?? 24,
    cancelHours: 24,
    policyNote:
      // tour?.policyNote ||
      'Free cancellation up to 24 hours before the tour starts. After that, the tour is non-refundable(Demo not from typescript).',
  };

  let photo = '';
  try {
    photo = meet.photo ? new URL(meet.photo, window.location.href).href : '';
  } catch {}

  const geoStops = route
    .filter((r) => Array.isArray(r.geo) && r.geo.length === 2)
    .map((r) => ({ n: r.n, name: r.name, top: !!r.top, geo: r.geo }));

  const included = (tour?.included || []).slice(0, 6);
  const gtk = (tour?.goodToKnow || []).slice(0, 3);
  // const qrHtml = typeof witQrSvg === 'function' ? witQrSvg(b?.ref || 'WIT', 118) : '';
  const qrHtml = `<img src="${QRCodeURL}" alt="QR Code" />`;
  const ticketLine =
    typeof witTicketLine === 'function'
      ? witTicketLine(tkt, reserved)
      : 'Show this voucher at the meeting point; your guide checks you in by name.';

  const cell = (l:any, val:any) =>
    `<div style="padding:9px 12px;border:1px solid ${border};border-radius:8px;background:#fff"><div style="font-size:8.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:${subtle}">${l}</div><div style="font-size:12.5px;font-weight:700;color:${navy};margin-top:2px">${val}</div></div>`;

  const h2 = (t:any) =>
    `<div style="font-size:9.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:${subtle};margin:0 0 6px">${t}</div>`;

  return `<!doctype html><html><head><meta charset="utf-8"><title>Walks in Town - Voucher ${esc(b?.ref)}</title>
${geoStops.length ? '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H" crossorigin="anonymous"><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH" crossorigin="anonymous"><\/script>' : ''}
<style>@page{size:A4;margin:11mm}*{box-sizing:border-box}body{margin:0;font-family:${sans};color:${navy};-webkit-print-color-adjust:exact;print-color-adjust:exact}
.bar{display:none}@media screen{body{background:#dfe3ea;padding:26px 12px}.sheet{width:210mm;min-height:280mm;margin:0 auto;background:#fff;box-shadow:0 10px 44px rgba(15,35,60,.25);padding:11mm}
.bar{display:flex;align-items:center;gap:12px;max-width:210mm;margin:0 auto 14px;background:${navy};color:#fff;padding:12px 16px;border-radius:10px;font-size:13px}
.bar button{margin-left:auto;background:${yellow};color:${navy};border:none;border-radius:8px;padding:9px 16px;font-weight:800;font-size:13px;cursor:pointer}}
@media print{.sheet{width:auto;padding:0}}</style></head><body>
<div class="bar">Save this voucher: press the button, then choose "Save as PDF".<button onclick="print()">Print / Save PDF</button></div>
<div class="sheet">
<div style="display:flex;align-items:center;gap:14px;background:${navy};border-radius:12px;padding:16px 20px">
${witLogoUrl ? `<img src="${esc(witLogoUrl)}" alt="Walks in Town" style="height:58px;display:block">` : ''}
<div style="flex:1">${witLogoUrl ? '' : `<div style="font-size:11px;font-weight:800;letter-spacing:.16em;color:${yellow}">WALKS IN TOWN</div>`}<div style="font-size:19px;font-weight:800;color:#fff">Booking voucher</div><div style="font-size:10px;font-weight:600;letter-spacing:.04em;color:rgba(255,255,255,.72);margin-top:2px">walksintown.com</div></div>
<div style="text-align:right"><div style="display:inline-block;background:${reserved ? '#fff' : '#e8f7ee'};color:${reserved ? navy : '#116633'};font-size:11px;font-weight:800;border-radius:999px;padding:5px 12px">${reserved ? 'RESERVED - PAY LATER' : 'CONFIRMED'}</div><div style="font-family:ui-monospace,Menlo,monospace;font-size:12px;letter-spacing:.08em;color:#fff;margin-top:6px">${esc(b?.ref)}</div></div>
</div>
<h1 style="font-family:${serif};font-size:23px;font-weight:700;line-height:1.25;margin:16px 0 4px">${esc(tour?.title || 'Your walk')}</h1>
<div style="font-size:11.5px;color:${muted};margin:0 0 12px">${esc(tour?.location || 'Florence, Italy')} · Booked via Walks in Town · walksintown.com</div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${cell('Date & time', esc(`${b?.date || ''} ${b?.timeString || ''}`.trim()))}${cell('Party', esc(b?.party || ''))}${cell('Group', esc(b?.bookingType || 'Small group'))}${cell('Duration', esc(tour?.duration || '-'))}</div>
<div style="display:grid;grid-template-columns:1.25fr .95fr;gap:16px;margin-top:14px">
<div>
${h2('Meeting point')}
${photo ? `<img src="${esc(photo)}" alt="Meeting point" style="width:100%;height:108px;object-fit:cover;border-radius:10px;display:block;margin-bottom:8px">` : ''}
<div style="font-size:13px;font-weight:800">${esc(meet.name || 'Meeting point in your confirmation email')}</div>
<div style="font-size:10.5px;line-height:1.55;color:${muted};margin-top:3px">${esc(meet.address || '')}</div>
${meet.note ? `<div style="font-size:10.5px;font-weight:700;margin-top:5px">\u23f0 ${esc(meet.note)}</div>` : ''}
${geoStops.length ? `<div style="margin-top:10px"><div id="wmap" style="height:196px;border:1px solid ${border};border-radius:10px;overflow:hidden;background:#eef1f5"></div><div style="font-size:8.5px;color:${subtle};margin-top:4px">Numbered stops in visit order - stop 1 is where you meet your guide. Map data © OpenStreetMap contributors.</div></div>` : ''}
</div>
<div>
<div style="border:1px solid ${border};border-radius:10px;padding:12px;text-align:center;background:#fff"><div style="display:inline-block">${qrHtml}</div><div style="font-family:ui-monospace,Menlo,monospace;font-size:11.5px;font-weight:700;letter-spacing:.08em;margin-top:6px">${esc(b?.ref)}</div></div>
<div style="margin-top:12px">${h2("What's included")}${included.map((x:any) => `<div style="display:flex;gap:6px;font-size:10px;line-height:1.5;color:${muted};margin-bottom:3px"><span style="color:#1a7f42;font-weight:800">\u2713</span><span>${esc(x)}</span></div>`).join('')}</div>
${route.length ? `<div style="margin-top:12px">${h2('Your route')}${route.map((r:any) => `<div style="display:flex;gap:7px;font-size:10px;line-height:1.55;color:${muted};margin-bottom:2px"><span style="font-weight:800;color:${navy}">${esc(r.n)}.</span><span>${esc(r.name)}${r.top ? ' \u2605' : ''}</span></div>`).join('')}</div>` : ''}
</div>
</div>
<div style="display:flex;gap:8px;align-items:flex-start;background:${warnBg};border-radius:10px;padding:10px 12px;margin-top:14px"><span style="font-size:12px">\ud83c\udfab</span><div style="font-size:10.5px;line-height:1.55"><b>This voucher confirms your booking - it isn't your entry ticket.</b> ${esc(ticketLine)} Show this voucher at the meeting point; your guide checks you in by name.</div></div>
${gtk.length ? `<div style="margin-top:12px">${h2('Good to know')}${gtk.map((x:any) => `<div style="display:flex;gap:6px;font-size:10px;line-height:1.5;color:${muted};margin-bottom:3px"><span>\u2022</span><span>${esc(x)}</span></div>`).join('')}</div>` : ''}
<div style="font-size:10px;color:${muted};margin-top:10px"><b style="color:${navy}">Cancellation:</b> free cancellation up to ${pol.cancelHours} hours before your walk - full automatic refund. Same-day bookings are non-refundable once confirmed.${pol.policyNote ? ' ' + esc(pol.policyNote) : ''}</div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px;border-top:2px solid ${navy};padding-top:10px">
<div><div style="font-size:8.5px;font-weight:800;letter-spacing:.07em;color:${subtle}">WHATSAPP - FASTEST</div><div style="font-size:11px;font-weight:700;margin-top:2px">+39 055 000 0000</div></div>
<div><div style="font-size:8.5px;font-weight:800;letter-spacing:.07em;color:${subtle}">EMAIL</div><div style="font-size:11px;font-weight:700;margin-top:2px">hello@walksintown.com</div></div>
<div><div style="font-size:8.5px;font-weight:800;letter-spacing:.07em;color:${subtle}">SUPPORT</div><div style="font-size:11px;font-weight:700;margin-top:2px">7 days, 8:00-20:00 CET</div></div>
</div>
<div style="font-size:8px;color:${subtle};margin-top:8px;line-height:1.6">Walks in Town S.r.l. · Florence, Italy · walksintown.com · Booking ref ${esc(b?.ref)} · Free cancellation terms and your booking conditions: walksintown.com/legal</div>
</div>
<script>
var WIT_STOPS = ${JSON.stringify(geoStops).replace(/</g, '\\u003c')};
function witPrintMap(done) {
  if (!WIT_STOPS.length || typeof L === 'undefined') return done();
  var el = document.getElementById('wmap');
  if (!el) return done();
  var map = L.map(el, { zoomControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false, keyboard: false, attributionControl: false });
  var tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, crossOrigin: true }).addTo(map);
  var pts = WIT_STOPS.map(function (s) { return [s.geo[0], s.geo[1]]; });
  L.polyline(pts, { color: '#fff', weight: 6, opacity: .9 }).addTo(map);
  L.polyline(pts, { color: '${navy}', weight: 2.5, dashArray: '1 6', lineCap: 'round' }).addTo(map);
  WIT_STOPS.forEach(function (s) {
    L.marker([s.geo[0], s.geo[1]], { icon: L.divIcon({ className: '', iconSize: [22, 22], iconAnchor: [11, 11], html: '<span style="display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:${yellow};color:${navy};font:800 11px/1 sans-serif;border:2px solid #fff">' + Number(s.n) + '</span>' }) }).addTo(map);
  });
  map.fitBounds(L.latLngBounds(pts), { padding: [26, 26] });
  var fired = false, go = function () { if (!fired) { fired = true; setTimeout(done, 350); } };
  tiles.on('load', go);
  setTimeout(go, 4500);
}
addEventListener('load', function () { witPrintMap(function () { setTimeout(function () { /*print();*/ }, 250); }); });
<\/script>
</body></html>`;
}