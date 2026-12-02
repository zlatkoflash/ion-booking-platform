import { WIT_DEVICE } from "./template-utils";

// if (window.WIT_TRACK) return;
var KEY = 'wit_track_v1';
var MAX_EVENTS = 500, MAX_SESSIONS = 8;

function load() {
  try { return JSON.parse(localStorage.getItem(KEY) as string) || { sessions: [] }; }
  catch (e) { return { sessions: [] }; }
}
function save(db: any) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { }
}

var db = load();
var session: any = {
  sid: Math.random().toString(36).slice(2, 8),
  start: Date.now(),
  // ua: navigator.userAgent.slice(0, 120),
  // vw: window.innerWidth, vh: window.innerHeight,
  // standalone: !!location.href.match(/claudeusercontent|blob:/),
  events: []
};
db.sessions.push(session);
if (db.sessions.length > MAX_SESSIONS) db.sessions = db.sessions.slice(-MAX_SESSIONS);

var pending: any = null;
function persist() {
  if (pending) return;
  pending = setTimeout(function () { pending = null; save(db); }, 250);
}

function track(event: any, props?: any) {
  try {
    if (session.events.length >= MAX_EVENTS) return;
    /* GDPR: analytics are opt-in — only js_error (no personal data) passes before consent */
    // if (event !== 'js_error' && !(window.WIT_CONSENT && window.WIT_CONSENT.get().analytics)) return;
    var e: any = { t: Date.now(), e: String(event) };
    if (props) {
      var p: any = {};
      for (var k in props) if (props[k] !== undefined && props[k] !== null) p[k] = props[k];
      if (Object.keys(p).length) e.p = p;
    }
    session.events.push(e);
    persist();
  } catch (err) { }
}
export const WIT_TRACK = track;

/*track('session_start', { hash: location.hash || undefined });
document.addEventListener('visibilitychange', function () {
  track(document.hidden ? 'app_background' : 'app_foreground');
});
window.addEventListener('error', function (ev) {
  track('js_error', { msg: String(ev.message || ev.error || 'unknown').slice(0, 160) });
});
window.addEventListener('unhandledrejection', function (ev) {
  track('js_error', { msg: ('promise: ' + String(ev.reason)).slice(0, 160) });
});*/

/* ---------------- summary / share ---------------- */
function fmtDur(ms: any) {
  var s = Math.round(ms / 1000);
  if (s < 60) return s + 's';
  return Math.floor(s / 60) + 'm ' + (s % 60) + 's';
}
function fmtClock(t: any) {
  var d = new Date(t);
  return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2);
}
function summarize(s: any) {
  var now = Date.now();
  var screens = s.events.filter(function (e: any) { return e.e === 'screen'; });
  var path = screens.map(function (e: any, i: any) {
    var next = screens[i + 1];
    var dwell = next ? next.t - e.t : now - e.t;
    var label = e.p && e.p.name || '?';
    if (e.p && e.p.tour) label += ':' + e.p.tour.split(' ').slice(0, 2).join(' ');
    return label + '(' + fmtDur(dwell) + ')';
  });
  var has = function (ev: any) { return s.events.some(function (e: any) { return e.e === ev; }); };
  var hasScreen = function (n: any) { return screens.some(function (e: any) { return e.p && e.p.name === n; }); };
  var errors = s.events.filter(function (e: any) { return e.e === 'js_error'; });
  var funnel = [
    ['search', hasScreen('search')], ['tour', hasScreen('detail')],
    ['availability', has('availability_open')], ['checkout', hasScreen('checkout')],
    ['confirmed', has('booking_confirmed')]
  ].map(function (f) { return f[0] + (f[1] ? ' \u2713' : ' \u2717'); }).join(' \u00b7 ');
  var lines = s.events.map(function (e: any) {
    var p = e.p ? ' ' + Object.keys(e.p).map(function (k: any) { return k + '=' + e.p[k]; }).join(' ') : '';
    return fmtClock(e.t) + '  ' + e.e + p;
  });
  return 'Walks in Town \u2014 test session ' + new Date(s.start).toLocaleString() +
    '\nDevice: ' + s.vw + '\u00d7' + s.vh + ' \u00b7 ' + s.ua.split(') ')[0] + ')' +
    '\nDuration: ' + fmtDur(now - s.start) + ' \u00b7 ' + s.events.length + ' events \u00b7 ' + errors.length + ' errors' +
    '\nPath: ' + (path.join(' \u2192 ') || '(none)') +
    '\nFunnel: ' + funnel +
    '\n\u2014 log \u2014\n' + lines.join('\n');
}

/* ---------------- tester chip + panel (device build only) ---------------- */
function ui() {
  // WIT_DEVICE
  if (!WIT_DEVICE || document.getElementById('wit-track-chip')) return;
  /* Hidden by default (cross-model review: no debug chrome in front of testers).
     Opt in with ?test=1 or localStorage WIT_TEST_CHIP = '1'. */
  var wantChip = /[?&]test=1/.test(location.search) || (function () { try { return localStorage.getItem('WIT_TEST_CHIP') === '1'; } catch (e) { return false; } })();
  if (!wantChip) return;
  var chip = document.createElement('button');
  chip.id = 'wit-track-chip';
  chip.setAttribute('aria-label', 'Test session log');
  chip.style.cssText = 'position:fixed;left:12px;bottom:calc(env(safe-area-inset-bottom) + 118px);z-index:78;width:44px;height:26px;border:none;border-radius:13px;background:rgba(10,37,71,.55);color:#fff;font:700 9.5px/1 system-ui,sans-serif;letter-spacing:.08em;display:flex;align-items:center;justify-content:center;gap:4px;backdrop-filter:blur(6px);cursor:pointer;padding:0;';
  chip.innerHTML = '<span style="width:6px;height:6px;border-radius:50%;background:#F7C518;"></span>TEST';
  document.body.appendChild(chip);

  var panel: any = null;
  function closePanel() { if (panel) { panel.remove(); panel = null; } }
  function openPanel() {
    closePanel();
    var summary = summarize(session);
    panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;inset:0;z-index:130;background:rgba(10,20,35,.55);display:flex;align-items:flex-end;font-family:system-ui,sans-serif;';
    var sheet = document.createElement('div');
    sheet.style.cssText = 'background:#fff;width:100%;max-height:78%;border-radius:18px 18px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px;';
    var head = document.createElement('div');
    head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;';
    head.innerHTML = '<strong style="font-size:16px;color:#0A2547;">Test session</strong>';
    var x = document.createElement('button');
    x.textContent = '\u2715';
    x.setAttribute('aria-label', 'Close');
    x.style.cssText = 'border:none;background:#EEF1F5;border-radius:50%;width:30px;height:30px;font-size:13px;cursor:pointer;color:#0A2547;';
    x.onclick = closePanel;
    head.appendChild(x);
    var pre = document.createElement('pre');
    pre.textContent = summary;
    pre.style.cssText = 'margin:0;overflow:auto;background:#F6F8FA;border:1px solid #E3E8EF;border-radius:10px;padding:12px;font-size:11px;line-height:1.5;color:#22304a;white-space:pre-wrap;flex:1;min-height:80px;';
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;';
    function btn(label: any, primary: any, fn: any) {
      var b = document.createElement('button');
      b.textContent = label;
      b.style.cssText = 'flex:1;border:none;border-radius:12px;padding:13px 8px;font-weight:700;font-size:14px;cursor:pointer;' + (primary ? 'background:#F7C518;color:#0A2547;' : 'background:#EEF1F5;color:#0A2547;');
      b.onclick = fn;
      return b;
    }
    row.appendChild(btn('Share log', true, function () {
      var text = summarize(session);
      if (navigator.share) navigator.share({ text: text }).catch(function () { });
      else { navigator.clipboard && navigator.clipboard.writeText(text); alert('Copied \u2014 paste it in a message.'); }
    }));
    row.appendChild(btn('Copy', false, function () {
      navigator.clipboard && navigator.clipboard.writeText(summarize(session));
      alert('Copied.');
    }));
    sheet.appendChild(head); sheet.appendChild(pre); sheet.appendChild(row);
    panel.appendChild(sheet);
    panel.onclick = function (e: any) { if (e.target === panel) closePanel(); };
    document.body.appendChild(panel);
    track('log_opened');
  }
  chip.onclick = openPanel;
}
/*if (document.body) ui();
else document.addEventListener('DOMContentLoaded', ui);*/