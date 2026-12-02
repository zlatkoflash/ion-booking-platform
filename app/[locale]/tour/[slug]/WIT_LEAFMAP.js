/* Walks in Town — REAL route maps. Leaflet + OpenStreetMap tiles, drawn from
   the per-stop `geo: [lat, lon]` coordinates in data.js (same source the
   schematic map used). window.WIT_LEAFMAP.mount(el, stops, opts) returns the
   map instance (or null when Leaflet/tiles are unavailable — callers fall back
   to the schematic WIT_MAP.svg). Attribution is an OSM licence requirement. */
(function () {
  var NAVY = '#0A2547', YELLOW = '#F5B301', WHITE = '#fff';
  function pin(n, top) {
    var size = top ? 30 : 26;
    return L.divIcon({
      className: 'wit-pin',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      html: '<span style="display:flex;align-items:center;justify-content:center;width:' + size + 'px;height:' + size + 'px;border-radius:50%;background:' + YELLOW + ';color:' + NAVY + ';font:800 ' + (top ? 13 : 12) + 'px/1 ui-sans-serif,system-ui,sans-serif;border:2.5px solid ' + WHITE + ';box-shadow:0 2px 6px rgba(10,37,71,.35)">' + n + '</span>'
    });
  }
  function mount(el, stops, opts) {
    opts = opts || {};
    if (!el || typeof L === 'undefined') return null;
    var pts = (stops || []).filter(function (s) { return s.geo && s.geo.length === 2; });
    if (!pts.length) return null;
    var interactive = opts.interactive !== false;
    var map = L.map(el, {
      zoomControl: interactive && opts.zoomControl !== false,
      dragging: interactive,
      scrollWheelZoom: false,
      doubleClickZoom: interactive,
      touchZoom: interactive,
      keyboard: interactive,
      attributionControl: true
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
      crossOrigin: true
    }).addTo(map);
    var latlngs = pts.map(function (s) { return [s.geo[0], s.geo[1]]; });
    L.polyline(latlngs, { color: WHITE, weight: 7, opacity: .85, lineJoin: 'round' }).addTo(map);
    L.polyline(latlngs, { color: NAVY, weight: 3, opacity: .95, dashArray: '1 7', lineCap: 'round' }).addTo(map);
    pts.forEach(function (s) {
      var m = L.marker([s.geo[0], s.geo[1]], { icon: pin(s.n, s.top), keyboard: false, title: s.name }).addTo(map);
      if (interactive) m.bindPopup('<b>' + s.n + '. ' + s.name + '</b>' + (s.top ? '<br><span style="color:#8a6a00;font-weight:700">Don\'t miss</span>' : ''), { closeButton: false });
    });
    map.fitBounds(L.latLngBounds(latlngs), { padding: opts.padding || [34, 34] });
    if (opts.maxZoom && map.getZoom() > opts.maxZoom) map.setZoom(opts.maxZoom);
    setTimeout(function () { map.invalidateSize(); }, 60);
    return map;
  }
  /* Tiles ready → resolves once every visible tile has loaded (the PDF window
     waits on this before printing so the paper map is never blank). */
  function whenReady(map, cb, timeout) {
    var done = false, fire = function () { if (!done) { done = true; cb(); } };
    if (!map) return fire();
    map.whenReady(function () { map.eachLayer(function (l) { if (l.on && l._url) l.on('load', fire); }); });
    setTimeout(fire, timeout || 4000);
  }
  window.WIT_LEAFMAP = { mount: mount, whenReady: whenReady };
})();
