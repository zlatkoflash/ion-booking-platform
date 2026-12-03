"use client";

/* Walks in Town — booking voucher (in-app sheet + A4 PDF).
   The voucher is the booking CONFIRMATION, never the entry ticket (owner,
   Aug 19): entry tickets are emailed by Walks in Town — instantly on instant
   walks, the day before on day-before venues (ticketing flag). Sheet z 92 on
   the overlay ladder. "Download PDF" opens a print-ready A4 voucher in a new
   tab (browser print → Save as PDF); production renders this SAME layout
   server-side as the email-attached PDF + wallet pass with a real QR — this
   file is the design source of truth. Contact details are placeholders
   pending real numbers (see NeedHelp). */

import { WIT_DATA } from "@/utils/template-demo-data";
import { Icon } from "../icons";
import { WIT_MAP } from "@/utils/template-map";
import { useEffect, useState } from "react";
import { WIT_TRACK } from "@/utils/template-analytics";
import { Badge, Button } from "../shared";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setVoucherPopup } from "@/redux/booking/bookingSlice";
import { IBooking, ITourThumbnail } from "@/utils/interface-frontend";
import { EBookingStatus } from "@/utils/interface-database";
import QRCode from "qrcode";
import { Link, useRouter } from "@/translations-engine/routing";

const witCssVal = (n: any, fb: any) => {
  const x = getComputedStyle(document.documentElement)
    .getPropertyValue(n)
    .trim();
  return x || fb;
};
// const witCssVal = (_n: any, fb: any) => fb;

/* The platform logo lockup (logoLight = white wordmark for navy surfaces) — the same
   asset the app header/footer render. Resolved to an absolute URL so it survives
   document.write into the PDF tab; bundled builds inline it as a data URI. */
const witLogoUrl = (() => {
  try {
    const el = document.querySelector('#wit-resources [data-res="logoLight"]');
    // const s = (el && el.getAttribute('src')) || (window.__resources || {}).logoLight;
    const s = "";
    return s ? new URL(s, location.href).href : "";
  } catch (e) {
    return "";
  }
})();

function witQrSvg(seed: any, size: any) {
  const N = 25,
    pad = 2;
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const rnd = () => {
    h ^= h << 13;
    h >>>= 0;
    h ^= h >>> 17;
    h ^= h << 5;
    h >>>= 0;
    return h / 4294967296;
  };
  const inFinder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x > N - 8 && y < 7) || (x < 7 && y > N - 8);
  const cells = [];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++)
      if (!inFinder(x, y) && rnd() > 0.52)
        cells.push(`M${x + pad} ${y + pad}h1v1h-1z`);
  const finder = (fx: any, fy: any) =>
    `M${fx} ${fy}h7v7h-7z M${fx + 1} ${fy + 1}h5v5h-5z M${fx + 2} ${fy + 2}h3v3h-3z`;
  const T = N + pad * 2,
    ink = witCssVal("--wit-navy-800", "#14304f");
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${T} ${T}" role="img" data-svg-booking-code="true" aria-label="Booking code" style="display:block"><rect width="${T}" height="${T}" fill="#fff"></rect><path d="${cells.join(" ")}" fill="${ink}"></path><path d="${finder(pad, pad)} ${finder(N - 7 + pad, pad)} ${finder(pad, N - 7 + pad)}" fill="${ink}" fill-rule="evenodd"></path></svg>`;
}

const witTicketLine = (tkt: any, reserved: any) =>
  reserved
    ? "Complete your payment to confirm — your entry tickets then follow."
    : tkt === "day-before"
      ? "We email your named venue tickets the day before your walk."
      : tkt === "guide"
        ? "Your guide brings your entry tickets on the day — nothing to print or download."
        : "Your entry tickets arrive by email right after booking.";

function VoucherRow({
  icon,
  label,
  value,
  sub,
  thumb,
}: {
  icon: string;
  label: string;
  value: string;
  sub?: string | null;
  thumb?: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
        padding: "10px 0",
        borderTop: "1px solid rgba(255,255,255,.13)",
      }}
    >
      <Icon
        name={icon}
        size={16}
        color="var(--wit-yellow-400)"
        style={{ flex: "none", marginTop: 1 }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: ".05em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,.6)",
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: "#fff",
            marginTop: 1,
            lineHeight: 1.35,
          }}
        >
          {value}
        </div>
        {sub && (
          <div
            style={{
              fontSize: 12,
              color: "rgba(255,255,255,.68)",
              marginTop: 2,
              lineHeight: 1.45,
            }}
          >
            <span dangerouslySetInnerHTML={{ __html: sub }} />
          </div>
        )}
      </div>
      {thumb && (
        <img
          src={thumb}
          alt=""
          style={{
            width: 52,
            height: 52,
            borderRadius: "var(--radius-md)",
            objectFit: "cover",
            flex: "none",
            border: "1px solid rgba(255,255,255,.2)",
          }}
        />
      )}
    </div>
  );
}

/* A4 voucher — opens in a new tab, auto-offers the browser print dialog
   (Save as PDF). Self-contained: token colors resolved to literals, QR + map
   embedded as SVG strings, photo only when remotely hosted. */
function openVoucherPdf(b: IBooking, tour: any) {
  const D = WIT_DATA;
  const navy = witCssVal("--wit-navy-800", "#14304f"),
    yellow = witCssVal("--wit-yellow-500", "#ffc73d"),
    border = witCssVal("--color-border", "#e4e8ef"),
    muted = witCssVal("--color-text-muted", "#5b6a80"),
    subtle = witCssVal("--color-text-subtle", "#7b8798"),
    warnBg = witCssVal("--wit-warning-bg", "#fff4dd"),
    serif = witCssVal("--font-serif", 'Georgia, "Times New Roman", serif'),
    sans = witCssVal("--font-sans", "system-ui, -apple-system, sans-serif");
  const fontLinks = Array.from(
    document.querySelectorAll(
      'link[href*="fonts.googleapis"], link[href*="fonts.gstatic"]',
    ),
  )
    .map((l) => l.outerHTML)
    .join("");
  const esc = (t: any) =>
    String(t || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;");
  const reserved = b.status === EBookingStatus.RESERVED;
  const tkt = tour && tour.ticketing;
  const meet = (tour && tour.meeting) || {};
  const route = (tour && tour.route) || [];
  // const pol = (D.policyFor && tour) ? D.policyFor(tour) : { cancelHours: 24 };
  const pol = {
    cancelHours: 24,
    policyNote:
      "Free cancellation up to 24 hours before the tour starts. After that, the tour is non-refundable(Demo not from typescript).",
  };
  let photo = "";
  try {
    photo = meet.photo ? new URL(meet.photo, location.href).href : "";
  } catch (e) {}
  const geoStops = route
    .filter((r: any) => r.geo && r.geo.length === 2)
    .map((r: any) => ({ n: r.n, name: r.name, top: !!r.top, geo: r.geo }));
  const mapSvg =
    WIT_MAP && route.some((r: any) => r.geo)
      ? WIT_MAP.svg(route, { w: 640, h: 250, pad: 52, photo })
      : "";
  const included = ((tour && tour.included) || []).slice(0, 6);
  const gtk = ((tour && tour.goodToKnow) || []).slice(0, 3);
  const cell = (l: string, val: any) =>
    `<div style="padding:9px 12px;border:1px solid ${border};border-radius:8px;background:#fff"><div style="font-size:8.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:${subtle}">${l}</div><div style="font-size:12.5px;font-weight:700;color:${navy};margin-top:2px">${val}</div></div>`;
  const h2 = (t: string) =>
    `<div style="font-size:9.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:${subtle};margin:0 0 6px">${t}</div>`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Walks in Town — Voucher ${esc(b.ref)}</title>${fontLinks}
${geoStops.length ? '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H" crossorigin="anonymous"><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH" crossorigin="anonymous"><\/script>' : ""}
<style>@page{size:A4;margin:11mm}*{box-sizing:border-box}body{margin:0;font-family:${sans};color:${navy};-webkit-print-color-adjust:exact;print-color-adjust:exact}
.bar{display:none}@media screen{body{background:#dfe3ea;padding:26px 12px}.sheet{width:210mm;min-height:280mm;margin:0 auto;background:#fff;box-shadow:0 10px 44px rgba(15,35,60,.25);padding:11mm}
.bar{display:flex;align-items:center;gap:12px;max-width:210mm;margin:0 auto 14px;background:${navy};color:#fff;padding:12px 16px;border-radius:10px;font-size:13px}
.bar button{margin-left:auto;background:${yellow};color:${navy};border:none;border-radius:8px;padding:9px 16px;font-weight:800;font-size:13px;cursor:pointer}}
@media print{.sheet{width:auto;padding:0}}</style></head><body>
<div class="bar">Save this voucher: press the button, then choose \u201cSave as PDF\u201d.<button onclick="print()">Print / Save PDF</button></div>
<div class="sheet">
<div style="display:flex;align-items:center;gap:14px;background:${navy};border-radius:12px;padding:16px 20px">
${witLogoUrl ? `<img src="${witLogoUrl}" alt="Walks in Town" style="height:58px;display:block">` : WIT_MAP ? WIT_MAP.footprint(46, yellow, "none") : ""}
<div style="flex:1">${witLogoUrl ? "" : `<div style="font-size:11px;font-weight:800;letter-spacing:.16em;color:${yellow}">WALKS IN TOWN</div>`}<div style="font-size:19px;font-weight:800;color:#fff">Booking voucher</div><div style="font-size:10px;font-weight:600;letter-spacing:.04em;color:rgba(255,255,255,.72);margin-top:2px">walksintown.com</div></div>
<div style="text-align:right"><div style="display:inline-block;background:${reserved ? "#fff" : "#e8f7ee"};color:${reserved ? navy : "#116633"};font-size:11px;font-weight:800;border-radius:999px;padding:5px 12px">${reserved ? "RESERVED — PAY LATER" : "CONFIRMED"}</div><div style="font-family:ui-monospace,Menlo,monospace;font-size:12px;letter-spacing:.08em;color:#fff;margin-top:6px">${esc(b.ref)}</div></div>
</div>
<h1 style="font-family:${serif};font-size:23px;font-weight:700;line-height:1.25;margin:16px 0 4px">${esc(tour ? tour.title : "Your walk")}</h1>
<div style="font-size:11.5px;color:${muted};margin:0 0 12px">${esc((tour && tour.location) || "Florence, Italy")} · Booked via Walks in Town · walksintown.com</div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${cell("Date & time", esc(`${b.date} ${b.timeString}`))}${cell("Party", esc(b.party))}${cell("Group", esc(b.bookingType || "Small group"))}${cell("Duration", esc((tour && tour.duration) || "—"))}</div>
<div style="display:grid;grid-template-columns:1.25fr .95fr;gap:16px;margin-top:14px">
<div>
${h2("Meeting point")}
${photo ? `<img src="${photo}" alt="Meeting point" style="width:100%;height:108px;object-fit:cover;border-radius:10px;display:block;margin-bottom:8px">` : ""}
<div style="font-size:13px;font-weight:800">${esc(meet.name || "Meeting point in your confirmation email")}</div>
<div style="font-size:10.5px;line-height:1.55;color:${muted};margin-top:3px">${esc(meet.address || "")}</div>
${meet.note ? `<div style="font-size:10.5px;font-weight:700;margin-top:5px">\u23f0 ${esc(meet.note)}</div>` : ""}
${geoStops.length ? `<div style="margin-top:10px"><div id="wmap" style="height:196px;border:1px solid ${border};border-radius:10px;overflow:hidden;background:#eef1f5"></div><div style="font-size:8.5px;color:${subtle};margin-top:4px">Numbered stops in visit order — stop 1 is where you meet your guide. Map data \u00a9 OpenStreetMap contributors.</div></div>` : mapSvg ? `<div style="border:1px solid ${border};border-radius:10px;overflow:hidden;margin-top:10px;line-height:0">${mapSvg}</div><div style="font-size:8.5px;color:${subtle};margin-top:4px">Schematic route from real locations — the footprint marks where your walk begins.</div>` : ""}
</div>
<div>
<div style="border:1px solid ${border};border-radius:10px;padding:12px;text-align:center;background:#fff"><div style="display:inline-block">${witQrSvg(b.ref || "WIT", 118)}</div><div style="font-family:ui-monospace,Menlo,monospace;font-size:11.5px;font-weight:700;letter-spacing:.08em;margin-top:6px">${esc(b.ref)}</div><div style="font-size:8.5px;color:${subtle};margin-top:2px">Preview code - the live QR is issued at launch.</div></div>
<div style="margin-top:12px">${h2("What's included")}${included.map((x: any) => `<div style="display:flex;gap:6px;font-size:10px;line-height:1.5;color:${muted};margin-bottom:3px"><span style="color:#1a7f42;font-weight:800">\u2713</span><span>${esc(x)}</span></div>`).join("")}</div>
${route.length ? `<div style="margin-top:12px">${h2("Your route")}${route.map((r: any) => `<div style="display:flex;gap:7px;font-size:10px;line-height:1.55;color:${muted};margin-bottom:2px"><span style="font-weight:800;color:${navy}">${r.n}.</span><span>${esc(r.name)}${r.top ? " \u2605" : ""}</span></div>`).join("")}</div>` : ""}
</div>
</div>
<div style="display:flex;gap:8px;align-items:flex-start;background:${warnBg};border-radius:10px;padding:10px 12px;margin-top:14px"><span style="font-size:12px">\ud83c\udfab</span><div style="font-size:10.5px;line-height:1.55"><b>This voucher confirms your booking — it isn't your entry ticket.</b> ${witTicketLine(tkt, reserved)} Show this voucher at the meeting point; your guide checks you in by name.</div></div>
${gtk.length ? `<div style="margin-top:12px">${h2("Good to know")}${gtk.map((x: any) => `<div style="display:flex;gap:6px;font-size:10px;line-height:1.5;color:${muted};margin-bottom:3px"><span>\u2022</span><span>${esc(x)}</span></div>`).join("")}</div>` : ""}
<div style="font-size:10px;color:${muted};margin-top:10px"><b style="color:${navy}">Cancellation:</b> free cancellation up to ${pol.cancelHours || 24} hours before your walk — full automatic refund. Same-day bookings are non-refundable once confirmed.${pol.policyNote ? " " + esc(pol.policyNote) : ""}</div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px;border-top:2px solid ${navy};padding-top:10px">
<div><div style="font-size:8.5px;font-weight:800;letter-spacing:.07em;color:${subtle}">WHATSAPP — FASTEST</div><div style="font-size:11px;font-weight:700;margin-top:2px">+39 055 000 0000</div></div>
<div><div style="font-size:8.5px;font-weight:800;letter-spacing:.07em;color:${subtle}">EMAIL</div><div style="font-size:11px;font-weight:700;margin-top:2px">hello@walksintown.com</div></div>
<div><div style="font-size:8.5px;font-weight:800;letter-spacing:.07em;color:${subtle}">SUPPORT</div><div style="font-size:11px;font-weight:700;margin-top:2px">7 days, 8:00–20:00 CET</div></div>
</div>
<div style="font-size:8px;color:${subtle};margin-top:8px;line-height:1.6">PROTOTYPE — contact details and company data are placeholders. Walks in Town S.r.l. · Florence, Italy · walksintown.com · Booking ref ${esc(b.ref)} · Free cancellation terms and your booking conditions: walksintown.com/legal</div>
</div>
<script>
var WIT_STOPS = ${JSON.stringify(geoStops)};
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
    L.marker([s.geo[0], s.geo[1]], { icon: L.divIcon({ className: '', iconSize: [22, 22], iconAnchor: [11, 11], html: '<span style="display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:${yellow};color:${navy};font:800 11px/1 sans-serif;border:2px solid #fff">' + s.n + '</span>' }) }).addTo(map);
  });
  map.fitBounds(L.latLngBounds(pts), { padding: [26, 26] });
  var fired = false, go = function () { if (!fired) { fired = true; setTimeout(done, 350); } };
  tiles.on('load', go);
  setTimeout(go, 4500);
}
addEventListener('load', function () { witPrintMap(function () { setTimeout(function () { print(); }, 250); }); })
<\/script>
</body></html>`;
  const w = window.open("", "_blank");
  if (!w) {
    alert("Please allow pop-ups to open the PDF voucher.");
    return;
  }
  w.document.write(html);
  w.document.close();
  // WIT_TRACK && WIT_TRACK('voucher_pdf', { ref: b.ref });
  WIT_TRACK("voucher_pdf", { ref: b.ref });
}

function VoucherSheet({
  b,
  tour,
  onClose,
}: {
  b: IBooking;
  tour: any;
  onClose: () => void;
}) {
  useEffect(() => {
    const k = (e: any) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", k);
    WIT_TRACK && WIT_TRACK("voucher_open", { ref: b.ref });
    return () => window.removeEventListener("keydown", k);
  }, []);
  const reserved = b.status === EBookingStatus.RESERVED;
  const tkt = tour && tour.ticketing;
  const meet = (tour && tour.meeting) || {};
  const notch = (side: any) => (
    <span
      aria-hidden="true"
      style={{
        position: "absolute",
        [side]: -9,
        top: -9,
        width: 18,
        height: 18,
        borderRadius: "50%",
        background: "var(--wit-navy-800)",
        border: "1px solid rgba(255,255,255,.16)",
      }}
    />
  );

  console.log("b::::", b);

  const [srcQRCode, setSrcQRCode] = useState<string | null>(null);

  useEffect(() => {
    if (b.ref) {
      QRCode.toDataURL(b.ref, { width: 180, margin: 4 })
        .then((QRcodeSRc) => {
          setSrcQRCode(QRcodeSRc);
        })
        .catch(console.error);
    }
  }, [b.ref]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Booking voucher"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 92,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
    >
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(13,34,64,.55)",
        }}
      />
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 430,
          maxHeight: "92dvh",
          overflowY: "auto",
          background: "var(--wit-navy-800)",
          borderRadius: "18px 18px 0 0",
          boxShadow: "var(--shadow-lg)",
        }}
      >
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "14px 16px",
            background: "var(--wit-navy-800)",
            borderBottom: "1px solid rgba(255,255,255,.14)",
          }}
        >
          {witLogoUrl ? (
            <img
              src={witLogoUrl}
              alt="Walks in Town"
              style={{ height: 46, flex: "none", display: "block" }}
            />
          ) : (
            <span
              aria-hidden="true"
              style={{ flex: "none", lineHeight: 0 }}
              dangerouslySetInnerHTML={{
                __html: WIT_MAP
                  ? WIT_MAP.footprint(30, "var(--wit-yellow-400)", "none")
                  : "",
              }}
            ></span>
          )}
          <div style={{ flex: 1 }}>
            {!witLogoUrl && (
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  letterSpacing: ".14em",
                  color: "var(--wit-yellow-400)",
                }}
              >
                WALKS IN TOWN
              </div>
            )}
            <div
              style={{
                fontSize: 16.5,
                fontWeight: 800,
                color: "#fff",
                marginTop: 1,
              }}
            >
              Booking voucher
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close voucher"
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              border: "none",
              background: "rgba(255,255,255,.14)",
              color: "#fff",
              fontSize: 16,
              fontWeight: 700,
              cursor: "pointer",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>
        <div style={{ padding: "14px 14px 0" }}>
          <div
            style={{
              background: "rgba(255,255,255,.07)",
              border: "1px solid rgba(255,255,255,.16)",
              borderRadius: "var(--radius-lg)",
              overflow: "hidden",
            }}
          >
            <div style={{ padding: "16px 16px 14px", textAlign: "center" }}>
              <Badge
                tone={reserved ? "neutral" : "success"}
                icon={reserved ? "clock" : "check"}
              >
                {reserved ? "Reserved — pay later" : "Confirmed"}
              </Badge>
              <h3
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 18.5,
                  fontWeight: 700,
                  color: "#fff",
                  lineHeight: 1.3,
                  margin: "10px auto 0",
                  maxWidth: 320,
                }}
              >
                {tour ? tour.title : "Your walk"}
              </h3>

              {/*<div data-svg-holder="true" style={{ display: 'inline-block', padding: 10, borderRadius: 'var(--radius-md)', marginTop: 14, background: '#fff', lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: witQrSvg(b.ref || 'WIT', 152) }}>
              </div>*/}
              {srcQRCode !== null && (
                <div
                  data-svg-holder="true"
                  style={{
                    display: "inline-block",
                    padding: 10,
                    borderRadius: "var(--radius-md)",
                    marginTop: 14,
                    background: "#fff",
                    lineHeight: 0,
                  }}
                >
                  <img src={srcQRCode} />
                </div>
              )}

              <div
                style={{
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                  fontSize: 15,
                  fontWeight: 700,
                  letterSpacing: ".08em",
                  color: "#fff",
                  marginTop: 10,
                }}
              >
                {b.ref}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,.6)",
                  marginTop: 3,
                }}
              >
                Preview code - the live QR is issued at launch.
              </div>
            </div>
            <div
              style={{
                position: "relative",
                borderTop: "1px dashed rgba(255,255,255,.35)",
                margin: "0 2px",
              }}
            >
              {notch("left")}
              {notch("right")}
            </div>
            <div style={{ padding: "4px 16px 14px" }}>
              <VoucherRow
                icon="calendar"
                label="Date & time"
                value={`${b.date} ${b.timeString}`}
              />
              <VoucherRow
                icon="users"
                label="Party"
                value={b.party}
                sub={
                  reserved
                    ? "Payment completes before the walk — your spots are held."
                    : null
                }
              />
              {b.bookingType && (
                <VoucherRow icon="user" label="Group" value={b.bookingType} />
              )}
              {meet.name && (
                <VoucherRow
                  icon="landmark"
                  label="Meeting point"
                  value={meet.name}
                  sub={meet.note || "Please arrive 5 minutes early."}
                  thumb={meet.photo}
                />
              )}
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "flex-start",
                  margin: "10px 0 2px",
                  padding: "10px 12px",
                  background: "rgba(255,199,61,.16)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <Icon
                  name="ticket"
                  size={15}
                  color="var(--wit-yellow-400)"
                  style={{ flex: "none", marginTop: 1 }}
                />
                <span
                  style={{ fontSize: 12.5, lineHeight: 1.5, color: "#fff" }}
                >
                  <b>
                    This voucher confirms your booking — it isn't your entry
                    ticket.
                  </b>{" "}
                  {witTicketLine(tkt, reserved)}
                </span>
              </div>
              {
                // b.more > 0
                true && (
                  <div
                    style={{
                      fontSize: 12.5,
                      color: "rgba(255,255,255,.7)",
                      margin: "10px 0 2px",
                    }}
                  >
                    +
                    {
                      // b.more
                      699
                    }{" "}
                    more walk
                    {
                      // b.more > 1
                      true ? "s" : ""
                    }{" "}
                    on this order — each has its own voucher.
                  </div>
                )
              }
            </div>
          </div>
          <p
            style={{
              fontSize: 12.5,
              lineHeight: 1.55,
              color: "rgba(255,255,255,.75)",
              textAlign: "center",
              margin: "12px auto 0",
              maxWidth: 310,
            }}
          >
            Show this voucher at the meeting point - your guide checks you in by
            name. It's also attached to your confirmation email as a PDF.
          </p>
        </div>
        <div
          style={{
            display: "flex",
            gap: 10,
            padding: "12px 16px calc(14px + env(safe-area-inset-bottom))",
          }}
        >
          <Button
            variant="accent"
            size="lg"
            leftIcon="download"
            onClick={() => openVoucherPdf(b, tour)}
            style={{ flex: 1 }}
          >
            Download PDF
          </Button>
          <Button variant="secondary" size="lg" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}

// window.WIT_VoucherSheet = VoucherSheet;

/* Format chooser — "Download voucher" first asks how: mobile (in-app navy sheet,
   shown at the meeting point) or the print-ready A4 PDF. */
function VoucherChooser({
  b,
  tour,
  onClose,
}: {
  b: IBooking;
  tour: ITourThumbnail;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const voucher = useAppSelector((state) => state.booking.voucher);

  // const [mode, setMode] = useState<any>(null);
  useEffect(() => {
    const k = (e: any) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  const opts = [
    [
      "ticket",
      "Mobile voucher",
      "View it here — QR code and meeting point, ready to show on your phone.",
      () => {
        // WIT_TRACK && WIT_TRACK('voucher_format', { pick: 'mobile' });
        // setMode('mobile');
        dispatch(setVoucherPopup({ showSheet: true }));
      },
    ],
    [
      "download",
      "PDF voucher (A4)",
      "Print-ready sheet with the route map — download, print or save.",
      /*() => {
        WIT_TRACK && WIT_TRACK('voucher_format', { pick: 'pdf' });
        openVoucherPdf(b, tour); onClose();
      }*/
      `/voucher/${b.ref}?bid=${b.booking_id}`,
    ],
  ];

  if (!voucher.showPopup) return <></>;

  if (
    // mode === 'mobile'
    voucher.showSheet === true
  )
    return (
      <VoucherSheet
        b={b}
        tour={tour}
        onClose={() => {
          dispatch(setVoucherPopup({ showSheet: false }));
        }}
      />
    );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choose voucher format"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 92,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
    >
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(13,34,64,.55)",
        }}
      />
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 430,
          background: "var(--color-surface)",
          borderRadius: "18px 18px 0 0",
          boxShadow: "var(--shadow-lg)",
          padding: "16px 16px calc(16px + env(safe-area-inset-bottom))",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 17.5,
                fontWeight: 800,
                color: "var(--wit-navy-800)",
              }}
            >
              Your voucher - pick a format
            </div>
            <div
              style={{
                fontSize: 12.5,
                color: "var(--color-text-muted)",
                marginTop: 3,
              }}
            >
              {b.ref} · also attached to your confirmation email as a PDF.
            </div>
          </div>
          <button
            onClick={onClose}
            data-close-vaucher-popup="true"
            aria-label="Close"
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              border: "none",
              background: "var(--wit-gray-100)",
              color: "var(--wit-navy-700)",
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
              lineHeight: 1,
              flex: "none",
            }}
          >
            ×
          </button>
        </div>
        {opts.map(([ic, title, sub, fn]) => {
          //  return <></>
          console.log('typeof fn === "string"', typeof fn === "string");
          if (typeof fn === "string") {
            return (
              <Link
                data-action="voucher-option-link"
                target="_blank"
                href={fn as string}
                key={title as string}
                // onClick={fn as any}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  width: "100%",
                  padding: "13px 13px",
                  marginTop: 10,
                  borderRadius: "var(--radius-lg)",
                  border: "1px solid var(--color-border)",
                  background: "var(--color-bg)",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <span
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: "var(--radius-md)",
                    background: "var(--wit-yellow-50)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flex: "none",
                  }}
                >
                  <Icon
                    name={ic as string}
                    size={20}
                    color="var(--wit-yellow-600)"
                  />
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span
                    style={{
                      display: "block",
                      fontSize: 14.5,
                      fontWeight: 800,
                      color: "var(--wit-navy-800)",
                    }}
                  >
                    {title as string}
                  </span>
                  <span
                    style={{
                      display: "block",
                      fontSize: 12,
                      color: "var(--color-text-subtle)",
                      marginTop: 2,
                      lineHeight: 1.45,
                    }}
                  >
                    {sub as string}
                  </span>
                </span>
                <Icon
                  name="chevron-right"
                  size={16}
                  color="var(--wit-gray-400)"
                  style={{ flex: "none" }}
                />
              </Link>
            );
          }
          return (
            <button
              data-action="voucher-option"
              key={title as string}
              onClick={fn as any}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                width: "100%",
                padding: "13px 13px",
                marginTop: 10,
                borderRadius: "var(--radius-lg)",
                border: "1px solid var(--color-border)",
                background: "var(--color-bg)",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: "var(--radius-md)",
                  background: "var(--wit-yellow-50)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flex: "none",
                }}
              >
                <Icon
                  name={ic as string}
                  size={20}
                  color="var(--wit-yellow-600)"
                />
              </span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span
                  style={{
                    display: "block",
                    fontSize: 14.5,
                    fontWeight: 800,
                    color: "var(--wit-navy-800)",
                  }}
                >
                  {title as string}
                </span>
                <span
                  style={{
                    display: "block",
                    fontSize: 12,
                    color: "var(--color-text-subtle)",
                    marginTop: 2,
                    lineHeight: 1.45,
                  }}
                >
                  {sub as string}
                </span>
              </span>
              <Icon
                name="chevron-right"
                size={16}
                color="var(--wit-gray-400)"
                style={{ flex: "none" }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
/*window.WIT_VoucherChooser = VoucherChooser;
window.WIT_VoucherPdf = openVoucherPdf;*/

export function VoucherChooserWrap() {
  const D = WIT_DATA;
  const B = D.BOOKINGS;
  const T = D.TOURS;

  const router = useRouter();

  const voucher = useAppSelector((state) => state.booking.voucher);

  const booking = voucher.booking;
  const tour = voucher.tour;

  const dispatch = useAppDispatch();

  if (booking === null || tour === null) return <></>;

  return (
    <VoucherChooser
      b={booking}
      tour={tour}
      onClose={() => {
        dispatch(
          setVoucherPopup({
            showPopup: false,
          }),
        );

        console.log("On cloce vaucher chooser");
        // router.push("/")
      }}
    />
  );
}
