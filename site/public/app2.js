/* Enuona 3.0: Multi-surface OS dock, collapsible rail, street-filtered spatial site plan,
   enterprise tables, governance RBAC, responsive ISA-101 Command workstation, and Patrol NFC app.
   Loaded before the main script; functions execute at render time when main globals (S, houses, ic, ...) exist. */
"use strict";

const ICONS2 = {
  sliders: "M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4",
  key: "M14.5 3a6.5 6.5 0 1 1-5.6 9.8L3 18.7V21h3v-2h2v-2h2l1.2-1.2A6.5 6.5 0 0 1 14.5 3zM16.5 7.5h.01",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  more: "M12 5h.01M12 12h.01M12 19h.01",
  filter: "M3 5h18l-7 8v6l-4 2v-8z",
  columns: "M4 5h16v14H4zM9.5 5v14M14.5 5v14",
  upload: "M12 20V8M7 13l5-5 5 5M4 4h16",
  userplus: "M15 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M16 11h6",
  map: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01",
  sos: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v5M12 16h.01",
  min: "M5 12h14",
  fit: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  density: "M4 6h16M4 10h16M4 14h16M4 18h16",
  up: "M6 15l6-6 6 6",
  down: "M6 9l6 6 6-6",
  radio: "M7 9h10v11H7zM9 9l6-6M10 14h4M10 17h4",
  headset: "M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3z",
  monitor: "M3 4h18v12H3zM8 20h8M12 16v4",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  panel: "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM9 4v16",
  menu: "M4 7h16M4 12h16M4 17h16",
  doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4",
};

const X = {
  zoom: 1, attnAll: false, os: "ios", street: "all",
  rail: (() => { try { return localStorage.getItem("enuona-rail") === "1"; } catch { return false; } })(),
  mmenu: false,
  rt: { sort: "owed", dir: -1, sel: new Set(), page: 0 },
  role: 4, edits: {}, rolePending: null,
  cm: { sel: null, tab: "active", view: "monitor", pane: "queue", st: {}, owner: {}, steps: {}, shelved: {}, shelving: null, reason: null, dur: null, log: {}, done: new Set(), offAt: 0 },
  pt: { done: new Set(["CP1", "CP2", "CP3"]), round: 2, tab: "round", sos: 0, at: {} },
};
function syncRail() { document.documentElement.dataset.rail = X.rail ? "1" : "0"; }
syncRail();
const T0 = Date.now();

/* Adire geometric doorway resist-dye header band (ENU-PDS-002 §6.6 — used on passes, never behind data) */
function adireBand(label) {
  let pat = "";
  for (let i = 0; i < 9; i++) {
    const x = 14 + i * 40;
    pat += `<path d="M${x} 42V22a8 8 0 0 1 16 0v20" fill="none" stroke="rgba(220,225,241,.2)" stroke-width="1.6"/><circle cx="${x + 8}" cy="31" r="2" fill="rgba(224,122,79,.45)"/>`;
  }
  return `<div class="adire-band"><svg viewBox="0 0 360 48" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%">${pat}</svg><span style="position:relative;display:flex;align-items:center;gap:8px">${mark(20, true)}<span>${label}</span></span></div>`;
}

/* Alarm priority glyph: colour + shape + number, never colour alone (ALM-01) */
const PNAME = { 1: "Life safety", 2: "Security breach", 3: "Procedure", 4: "Equipment" };
const PCOL = { dark: { 1: "#F0605D", 2: "#F08A3E", 3: "#E6B450", 4: "#6FB7C9" }, light: { 1: "#C0392B", 2: "#A84D0C", 3: "#9A5B00", 4: "#1D6B7C" } };
function xPrio(n, s = 24, blink = false, light = curLight()) {
  const c = PCOL[light ? "light" : "dark"][n], h = s / 2, ink = light ? "#FFFFFF" : "#16171A";
  const shape = { 1: `<polygon points="${h},.8 ${s - .8},${h} ${h},${s - .8} .8,${h}" fill="${c}"/>`, 2: `<polygon points="${h},1 ${s - 1},${s - 2} 1,${s - 2}" fill="${c}"/>`, 3: `<rect x="2" y="2" width="${s - 4}" height="${s - 4}" rx="2" fill="${c}"/>`, 4: `<circle cx="${h}" cy="${h}" r="${h - 1.5}" fill="${c}"/>` }[n];
  return `<span class="prio2${blink ? " blink" : ""}" role="img" aria-label="Priority ${n}, ${PNAME[n].toLowerCase()}${blink ? ", unacknowledged" : ""}"><svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-hidden="true">${shape}<text x="${h}" y="${n === 2 ? s * .74 : h + s * .17}" text-anchor="middle" font-size="${s * .46}" font-weight="700" font-family="Geist, sans-serif" fill="${ink}">${n}</text></svg></span>`;
}
function xCam(kind) {
  const scene = kind === "gate"
    ? `<polygon points="70,180 250,180 178,70 142,70" fill="#2a2b2f"/><path d="M160 178V74" stroke="#55565c" stroke-width="2" stroke-dasharray="10 9"/><rect x="40" y="96" width="9" height="70" fill="#4a4b52"/><rect x="45" y="98" width="128" height="6" fill="#8b8c93"/><rect x="186" y="118" width="64" height="34" rx="8" fill="#3b3c42"/><rect x="194" y="108" width="44" height="16" rx="5" fill="#4a4b52"/><rect x="208" y="134" width="20" height="6" fill="#b9bac0"/>`
    : kind === "pool" ? `<rect x="40" y="110" width="240" height="60" rx="4" fill="#26303a"/><path d="M40 125h240M40 140h240M40 155h240" stroke="#33404c"/><rect x="0" y="60" width="320" height="50" fill="#2a2b2f"/><rect x="110" y="40" width="100" height="40" fill="#3b3c42"/>`
    : `<polygon points="20,180 300,180 176,78 144,78" fill="#2a2b2f"/><path d="M160 178V80" stroke="#55565c" stroke-width="2" stroke-dasharray="8 8"/><path d="M0 120l60-30v90H0zM320 120l-60-30v90h60z" fill="#33343a"/><path d="M60 90l30-14v50l-30 10zM260 90l-30-14v50l30 10z" fill="#3d3e44"/><circle cx="160" cy="122" r="7" fill="#8b8c93"/><path d="M153 131h14l2 18h-18z" fill="#6b8c73"/>`;
  return `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="180" fill="#16171a"/>${scene}</svg>`;
}
const SB_IOS = `<svg width="70" height="12" viewBox="0 0 70 12" fill="currentColor" aria-hidden="true"><rect y="8" width="3" height="4" rx=".7"/><rect x="4.5" y="6" width="3" height="6" rx=".7"/><rect x="9" y="3.5" width="3" height="8.5" rx=".7"/><rect x="13.5" y="1" width="3" height="11" rx=".7"/><path d="M28.6 3.4a8.4 8.4 0 0 1 10.8 0l-1.3 1.4a6.5 6.5 0 0 0-8.2 0zM30.7 5.7a5.2 5.2 0 0 1 6.6 0l-1.3 1.4a3.3 3.3 0 0 0-4 0zM32.8 8a2 2 0 0 1 2.4 0L34 9.4z"/><rect x="45.5" y=".5" width="20" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".4"/><rect x="47" y="2" width="15" height="8" rx="1.8"/><path d="M67 4.2v3.6a1.9 1.9 0 0 0 0-3.6z" opacity=".4"/></svg>`;
const SB_AND = `<svg width="52" height="14" viewBox="0 0 52 14" fill="currentColor" aria-hidden="true"><path d="M1 5.2a10.6 10.6 0 0 1 14 0L8 13z"/><path d="M20 13L31 2v11z"/><rect x="40" y="2.5" width="7.5" height="11" rx="1.3"/><rect x="42.2" y=".8" width="3.1" height="2" rx=".5"/></svg>`;
function xSbar() { const t = fmt(nowMin()).replace(/ (am|pm)/, ""); return X.os === "ios" ? `<div class="p-sbar"><span>${t}</span><span class="island" aria-hidden="true"></span><span>${SB_IOS}</span></div>` : `<div class="p-sbar"><span>${t}</span><span>${SB_AND}</span></div>`; }
const camTile = (kind, label) => `<div class="cam2">${xCam(kind)}<div class="ov2"><span>${label}</span><span>LIVE ${fmtS(Date.now()).replace(/ (am|pm)/, "")}</span></div></div>`;

/* ================= The Estate as an Architectural Site Plan ================= */
const PLAN = {
  light: { ground: "#F2F1EC", dots: "#E2E0D8", wall: "#D6D4CB", green: "#E5ECE1", tree: "#C9D7C4", road: "#FFFFFF", edge: "#E0DED6", center: "#E6E4DC", label: "#737067", plot: "#FFFFFF", line: "#D3D1C8", num: "#4F4E48", amen: "#ECEBE6", hatch: "#DDDBD2", amenText: "#636058", pool: "#DCEAF0", poolLine: "#B6D1DB", sel: "#2B3A67", aFill: "#F7D9D4", aLine: "#C0392B", aNum: "#8F2A20", badge: "#3F3E39", badgeText: "#FFFFFF", gate: "#3F3E39", route: "#A19E94", cp: "#3F3E39", late: "#C0392B", ok: "#176B4D", warn: "#85520A", compass: "#FFFFFF",
    tint: { ok: ["#E2EFE8", "#A7CBB7"], warn: ["#F6EAD1", "#DFC28A"], bad: ["#F7DED9", "#E0A298"] } },
  dark: { ground: "#17181C", dots: "#22242A", wall: "#2C2E35", green: "#1A221E", tree: "#27332C", road: "#22242A", edge: "#2C2E35", center: "#31333B", label: "#9395A0", plot: "#1F2127", line: "#353740", num: "#B0B2BC", amen: "#1C1E23", hatch: "#262830", amenText: "#9E9FA8", pool: "#162329", poolLine: "#24414B", sel: "#9BA8DB", aFill: "#3A1D1B", aLine: "#F0605D", aNum: "#F4A39C", badge: "#D6D7DB", badgeText: "#16171A", gate: "#C9CACF", route: "#5E5F66", cp: "#B9BAC0", late: "#F0605D", ok: "#54BF93", warn: "#EBB955", compass: "#1F2127",
    tint: { ok: ["#1B2A23", "#2E4D3F"], warn: ["#2A2416", "#4D4123"], bad: ["#2D1B1A", "#5C302C"] } },
};
const VB_PLAN = [8, 18, 944, 534], VB_3D = [-334, -14, 904, 570];
let planSeq = 0;
function planMap(o = {}) {
  const layer = o.layer || S.layer, light = o.light !== undefined ? o.light : S.theme !== "dark", C = PLAN[light ? "light" : "dark"], u = "pl" + ++planSeq;
  const stFilter = !o.crop && S.route === "map" ? X.street : "all";
  const alarm = new Set(openInc().map((i) => i.house)), F = (n) => n.toFixed(1);
  const R = (x, y, w, h, r, fill, extra = "") => `<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" rx="${r}" fill="${fill}" ${extra}/>`;
  const T = (x, y, t, size, fill, extra = "") => `<text x="${F(x)}" y="${F(y)}" font-size="${size}" fill="${fill}" font-family="Geist, system-ui, sans-serif" ${extra}>${t}</text>`;
  let g = `<defs><pattern id="${u}d" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r=".9" fill="${C.dots}"/></pattern><pattern id="${u}h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v7" stroke="${C.hatch}" stroke-width="2.2"/></pattern></defs>`;
  g += R(16, 26, 928, 518, 16, C.ground, `stroke="${C.wall}" stroke-width="1.5"`) + R(16, 26, 928, 518, 16, `url(#${u}d)`);
  for (const [x, y, w, h] of [[146, 31, 480, 20], [146, 520, 480, 19], [23, 58, 70, 446], [650, 250, 288, 38], [650, 522, 288, 17], [919, 294, 20, 224]]) g += R(x, y, w, h, 9, C.green);
  for (const t of TREES) g += `<circle cx="${F(t.x)}" cy="${F(t.y)}" r="4.6" fill="${C.tree}"/>`;
  const roads = [[106, 40, 24, 506], ...STREETS.map((s) => [118, s.y - 12, (s.code === "PA" ? 944 : streetEnd(s)) - 118, 24])];
  g += roads.map(([x, y, w, h]) => R(x - 1, y - 1, w + 2, h + 2, 4, C.edge)).join("") + roads.map(([x, y, w, h]) => R(x, y, w, h, 3, C.road)).join("");
  g += `<line x1="118" y1="56" x2="118" y2="530" stroke="${C.center}" stroke-width="1.2" stroke-dasharray="6 6"/>`;
  for (const s of STREETS) g += `<line x1="${s.code === "BC" ? 296 : 276}" y1="${s.y}" x2="${(s.code === "PA" ? 930 : streetEnd(s)) - 8}" y2="${s.y}" stroke="${C.center}" stroke-width="1.2" stroke-dasharray="6 6"/>` + (o.crop ? "" : T(144, s.y + 4, s.name.toUpperCase(), 10.5, stFilter !== "all" && stFilter === s.code ? C.sel : C.label, 'font-weight="700" letter-spacing="1.4"'));
  g += R(690, 70, 200, 120, 8, C.amen, `stroke="${C.line}"`) + R(690, 70, 200, 120, 8, `url(#${u}h)`) + R(726, 118, 128, 24, 6, C.amen) + T(790, 135, "Water treatment", 12.5, C.amenText, 'text-anchor="middle" font-weight="600"');
  g += R(660, 300, 250, 214, 12, C.green) + R(672, 312, 226, 92, 7, C.amen, `stroke="${C.line}"`) + T(785, 362.5, "Clubhouse", 13, C.amenText, 'text-anchor="middle" font-weight="600"') + R(712, 424, 146, 66, 14, C.pool, `stroke="${C.poolLine}"`) + T(785, 461.5, "Pool", 12.5, C.amenText, 'text-anchor="middle" font-weight="600"');
  for (const h of houses) {
    const isA = alarm.has(h.id) && layer !== "dues" && layer !== "power";
    const tint = layer === "dues" ? C.tint[h.dues === "paid" ? "ok" : h.dues === "partial" ? "warn" : "bad"] : layer === "power" ? C.tint[daysLeft(h) < 2 ? "bad" : daysLeft(h) < 5 ? "warn" : "ok"] : layer === "live" && h.inside ? C.tint.ok : null;
    const fill = isA ? C.aFill : tint ? tint[0] : C.plot, line = isA ? C.aLine : tint ? tint[1] : C.line, sel = S.sel === h.id;
    const dim = stFilter !== "all" && h.code !== stFilter && !sel;
    let s = `<g class="house${sel ? " sel" : ""}${dim ? " dim" : ""}" data-act="house" data-id="${h.id}" role="button" tabindex="0" aria-label="${esc(hname(h))}, ${esc(h.head)}${isA ? ", open alarm" : ""}">`;
    s += R(h.x, h.y, 44, 30, 5, fill, `stroke="${sel ? C.sel : line}" stroke-width="${sel ? 2.4 : isA ? 1.6 : 1}" class="plot"`);
    s += R(h.x + 17, h.top ? h.y + 28.5 : h.y - 1.5, 10, 3, 1.5, sel ? C.sel : line);
    s += T(h.x + 22, h.y + 19.5, h.no, 12, isA ? C.aNum : C.num, 'text-anchor="middle" font-weight="500" font-family="Geist Mono, monospace" style="pointer-events:none"');
    if (layer === "live" && h.inside) s += `<title>${esc(hname(h))}: ${h.inside} visitor${h.inside > 1 ? "s" : ""} inside</title>`;
    g += s + "</g>";
  }
  const lift = (id) => S.lift[id] && Date.now() - S.lift[id] < 2800, online = !S.term.offline;
  g += R(103, 538, 30, 12, 0, C.road) + (lift("A") ? `<line x1="106" y1="541" x2="112" y2="532" stroke="#E6B450" stroke-width="3" stroke-linecap="round"/>` : `<line x1="106" y1="541" x2="130" y2="541" stroke="${C.gate}" stroke-width="3" stroke-linecap="round"/>`);
  g += `<circle cx="143" cy="533" r="3.6" fill="${online ? C.ok : C.warn}"/>` + T(151, 537.5, "Gate A", 12, C.label, 'font-weight="700"');
  g += R(936, 215, 14, 30, 0, C.road) + (lift("B") ? `<line x1="940" y1="218" x2="931" y2="224" stroke="#E6B450" stroke-width="3" stroke-linecap="round"/>` : `<line x1="940" y1="218" x2="940" y2="242" stroke="${C.gate}" stroke-width="3" stroke-linecap="round"/>`);
  g += `<circle cx="882" cy="207.5" r="3.6" fill="${C.ok}"/>` + T(932, 212, "Gate B", 12, C.label, 'text-anchor="end" font-weight="700"');
  if (layer === "safety") {
    g += `<polyline points="${PATROL.map(([x, y]) => `${x},${y}`).join(" ")}" fill="none" stroke="${C.route}" stroke-width="1.6" stroke-dasharray="5 5" stroke-linejoin="round"/>`;
    for (const c of CHECKPOINTS) { const late = c.last > c.every; g += `<g><rect x="${c.x - 5}" y="${c.y - 5}" width="10" height="10" transform="rotate(45 ${c.x} ${c.y})" fill="${late ? C.late : C.cp}" stroke="${C.ground}" stroke-width="2"/><title>${esc(c.name)}: tapped ${c.last} min ago${late ? ", late" : ""}</title></g>`; }
  }
  if (!o.crop) g += `<g transform="translate(912 58)"><circle r="14" fill="${C.compass}" stroke="${C.wall}"/><path d="M0 -9L4.5 3.5L0 1L-4.5 3.5Z" fill="${C.num}"/>` + T(0, 12.5, "N", 7.5, C.label, 'text-anchor="middle" font-weight="700"') + `</g>`;
  if (!o.crop) g += `<g transform="translate(766 530)"><path d="M0 -3v6M0 0h120M120 -3v6M60 -2v4" stroke="${C.label}" stroke-width="1.2" fill="none"/>` + T(126, 4, "40 m", 10.5, C.label, 'font-weight="600"') + `</g>`;
  let ov = "";
  for (const h of houses) if (alarm.has(h.id) && layer !== "dues" && layer !== "power") ov += `<circle cx="${h.x + 22}" cy="${h.y + 15}" r="31" fill="none" stroke="${C.aLine}" stroke-width="1.6" opacity=".55"/><circle cx="${h.x + 22}" cy="${h.y + 15}" r="43" fill="none" stroke="${C.aLine}" stroke-width="1" opacity=".22"/>`;
  ov += `<g class="movers" data-light="${light ? 1 : 0}" data-plan="1"></g>`;
  const vb = o.crop ? (() => { const h = H(o.crop); return `${h.x + 22 - 165} ${h.y + 15 - 100} 330 200`; })() : VB_PLAN.join(" ");
  return `<div class="isowrap plan"><svg viewBox="${vb}" role="group" aria-label="Site plan of Palmgrove Estate" data-iso="1">${g}</svg><svg class="ov" viewBox="${vb}" aria-hidden="true">${ov}</svg></div>`;
}
function isoMap(o = {}) { return !o.crop && S.route === "map" && X.view === "3d" && o.light === undefined ? isoMap3d(o) : planMap(o); }
function legend(L = S.layer) {
  if (S.route === "map" && X.view === "3d") return legend3d(L);
  const C = PLAN[S.theme === "dark" ? "dark" : "light"], sw = (t, txt) => `<span><b style="background:${t[0]};border-color:${t[1]}"></b>${txt}</span>`, dot = (c, txt) => `<span><b style="background:${c};border-radius:6px;border-color:${c}"></b>${txt}</span>`;
  const alarmSw = `<span><b style="background:${C.aFill};border-color:${C.aLine}"></b>Open alarm</span>`;
  if (L === "dues") return `<div class="legend">${sw(C.tint.ok, "Paid")}${sw(C.tint.warn, "Part paid")}${sw(C.tint.bad, "Owing")}</div>`;
  if (L === "power") return `<div class="legend">${sw(C.tint.ok, "5+ days")}${sw(C.tint.warn, "Under 5 days")}${sw(C.tint.bad, "Under 2 days")}</div>`;
  if (L === "safety") return `<div class="legend">${dot(S.theme === "dark" ? "#ECECEE" : "#18181B", "Patrol")}<span><b style="background:${C.cp};border-color:${C.cp};transform:rotate(45deg);width:9px;height:9px"></b>Checkpoint</span><span><b style="background:${C.late};border-color:${C.late};transform:rotate(45deg);width:9px;height:9px"></b>Late</span>${alarmSw}</div>`;
  return `<div class="legend">${sw(C.tint.ok, "Visitors inside")}${dot(S.theme === "dark" ? "#B9BAC0" : "#57564F", "Arriving")}${dot(S.theme === "dark" ? "#ECECEE" : "#18181B", "Patrol")}${alarmSw}</div>`;
}
function xZoom(html) {
  if (X.zoom === 1) return html;
  const [x0, y0, w0, h0] = html.includes('class="isowrap plan"') ? VB_PLAN : VB_3D, w = w0 / X.zoom, h = h0 / X.zoom, cx = x0 + w0 / 2, cy = y0 + h0 / 2;
  return html.split(`viewBox="${(html.includes('class="isowrap plan"') ? VB_PLAN : VB_3D).join(" ")}"`).join(`viewBox="${(cx - w / 2).toFixed(0)} ${(cy - h / 2).toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}"`);
}

/* ================= Admin · Live Estate Spatial Workspace ================= */
function inspSummary(L) {
  let title, rows, href, more, n;
  const pool = X.street === "all" ? houses : houses.filter((h) => h.code === X.street);
  const row = (h, v, sub, red) => `<button data-act="house" data-id="${h.id}"><span style="min-width:0"><b style="display:block;font-weight:550">${esc(hname(h))}</b><span class="muted" style="font-size:12.25px">${esc(sub)}</span></span><span class="v"${red ? ' style="color:var(--red)"' : ""}>${v}</span></button>`;
  if (L === "dues") { const r = pool.filter((h) => h.dues !== "paid").sort((a, b) => paidOf(a) - paidOf(b)); title = "Owing"; n = r.length; rows = r.map((h) => row(h, naira(DUES - paidOf(h)), h.head, h.dues === "owing")).join("") || `<div class="muted" style="padding:18px 16px">All houses on this filter are paid up.</div>`; href = "#/dues"; more = "Open Dues & levies"; }
  else if (L === "power") { const r = pool.filter((h) => daysLeft(h) < 5).sort((a, b) => daysLeft(a) - daysLeft(b)); title = "Lowest power"; n = r.length; rows = r.map((h) => row(h, `${daysLeft(h).toFixed(1)} days`, `${h.units.toFixed(1)} kWh · ${h.head}`, daysLeft(h) < 2)).join("") || `<div class="muted" style="padding:18px 16px">Every house here has 5+ days of units.</div>`; href = "#/power"; more = "Open Prepaid power"; }
  else if (L === "safety") { const r = [...CHECKPOINTS].sort((a, b) => b.last / b.every - a.last / a.every), open = openInc(); title = "Alarms & checkpoints"; n = open.length + r.filter((c) => c.last > c.every).length; rows = open.map((i) => `<a href="#/incidents/${i.id}" class="sl-a"><span style="min-width:0"><b style="display:block;font-weight:600;color:var(--red)">${esc(i.kind)} · ${esc(hname(H(i.house)))}</b><span class="muted" style="font-size:12.25px">${esc(H(i.house).head)} · open ${ago(i.at).replace(" ago", "")}</span></span>${ic("chev", 14, 2)}</a>`).join("") + r.map((c) => `<button data-act="go" data-v="#/patrols"><span style="min-width:0"><b style="display:block;font-weight:550">${esc(c.name)}</b><span class="muted" style="font-size:12.25px">Checkpoint · due every ${c.every} min</span></span><span class="v"${c.last > c.every ? ' style="color:var(--red)"' : ""}>${c.last} min ago</span></button>`).join(""); href = "#/patrols"; more = "Open Patrols & guards"; }
  else { const r = pool.filter((h) => h.inside).sort((a, b) => b.inside - a.inside); title = "Visitors inside"; n = r.length; rows = r.map((h) => row(h, `${h.inside} inside`, h.head)).join("") || `<div class="muted" style="padding:18px 16px">No active visitors on this street right now.</div>`; href = "#/gate-log"; more = "Open Gate log"; }
  return `<div class="insp-h"><h2>${title} <span class="muted" style="font-weight:400">· ${n}</span></h2><span class="muted" style="font-size:12px">Click any plot</span></div><div class="sidelist">${rows}</div><div class="sidefoot"><a class="btn sm ghost" href="${href}">${more} ${ic("chev", 13, 2)}</a></div>`;
}
function inspHouse(h) {
  const hp = passes.filter((p) => p.house === h.id && p.status === "active"), he = events.filter((e) => e.house === h.id).slice(0, 4), open = incidents.find((i) => i.house === h.id && i.status !== "resolved");
  return `<div class="insp-h"><div style="display:flex;gap:12px;align-items:center;min-width:0">${portrait(h.head, 38)}<div style="min-width:0"><div class="muted" style="font-size:11.5px">${h.id} · since ${h.since}</div><h2 style="font-size:15.5px">${esc(hname(h))}</h2></div></div><button class="iconbtn" data-act="inspclose" aria-label="Back to summary" style="margin-left:auto">${ic("x", 15, 2)}</button></div>
    <div class="insp-b"><div style="color:var(--text-2);font-size:13.25px">${esc(h.head)} · ${h.people} people</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">${chip(duesChip[h.dues])}${chip([daysLeft(h) < 2 ? "bad" : daysLeft(h) < 5 ? "warn" : "ok", `${daysLeft(h).toFixed(1)} days power`])}${h.inside ? chip(["info", `${h.inside} visitor${h.inside > 1 ? "s" : ""} inside`]) : ""}${open ? chip(["bad", "Open alarm"]) : ""}</div>
      ${open ? `<a class="btn danger" href="#/incidents/${open.id}" style="margin-top:12px;width:100%;justify-content:center">${ic("siren", 15)}Open alarm · ${open.id}</a>` : ""}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px"><button class="btn primary" data-act="newpass" data-house="${h.id}" style="justify-content:center">${ic("plus", 14, 2.2)}New pass</button><button class="btn" data-act="call" style="justify-content:center">${ic("phone", 14)}Call</button></div>
      <div class="insp-sec"><h3>Dues & power</h3><dl class="kv"><dt>Service charge</dt><dd class="num">${naira(paidOf(h))} of ${naira(DUES)}</dd><dt>Meter</dt><dd class="mono">${meterFmt(h.meter)}</dd><dt>Units</dt><dd class="num">${h.units.toFixed(1)} kWh</dd></dl>${h.dues !== "paid" ? `<button class="btn sm" data-act="remind1" data-id="${h.id}" style="margin-top:8px">${ic("send", 13)}Send reminder</button>` : ""}</div>
      <div class="insp-sec"><h3>Active passes</h3>${hp.map((p) => `<button class="insp-row" data-act="pass" data-id="${p.id}"><span class="mono" style="font-weight:600">${code6(p.code)}</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc(p.visitor)}</span><span class="muted">${fmt(p.from)}</span></button>`).join("") || `<div class="muted" style="font-size:13px">No active passes today.</div>`}</div>
      <div class="insp-sec"><h3>At the gates</h3>${he.map((e) => `<div class="insp-row"><span class="mono muted">${fmt(evMin(e))}</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc(e.who)}</span>${chip(chipFor[e.result])}</div>`).join("") || `<div class="muted" style="font-size:13px">No gate activity today.</div>`}</div></div>`;
}
function pMap2() {
  if (S.drawer && S.drawer.type === "house") { X.insp = S.drawer.id; S.drawer = null; }
  const L = S.layer, open = openInc(), owing = houses.filter((h) => h.dues !== "paid"), withV = houses.filter((h) => h.inside).length;
  const tabs = [
    ["live", "Visitors inside", insideNow(), `In ${withV} houses · ${entriesToday()} entries today`],
    ["safety", "Open alarms", open.length, open.length ? `${lateCps().length} checkpoint${lateCps().length === 1 ? "" : "s"} late` : `Patrol on round · ${lateCps().length} late`],
    ["dues", "Owing dues", owing.length, `${naira(owing.reduce((s, h) => s + DUES - paidOf(h), 0))} outstanding`],
    ["power", "Under 5 days of power", lowPower().length, `${lowPower().filter((h) => daysLeft(h) < 2).length} under 2 days`],
  ];
  const stBar = `<div class="mws-bar" role="group" aria-label="Filter by street">${[["all", `All streets · ${houses.length}`], ...STREETS.map((s) => [s.code, `${s.name} · ${s.count}`])].map(([k, t]) => `<button class="st-pill" data-act="mstreet" data-v="${k}" aria-pressed="${X.street === k}">${t}</button>`).join("")}</div>`;
  return `<div class="page-head"><div><div class="eyebrow">Palmgrove Estate · Lekki · ${houses.length} houses · 4 streets · 2 gates</div><h1>Live estate</h1></div><div class="actions"><span class="live"><i></i>Live</span><div class="seg" role="group" aria-label="Map projection"><button data-act="mview" data-v="plan" aria-pressed="${X.view !== "3d"}">Site plan</button><button data-act="mview" data-v="3d" aria-pressed="${X.view === "3d"}">3D isometric</button></div></div></div>
  <div class="card lstrip" role="tablist" aria-label="Map data layer">${tabs.map(([k, t, v, sub]) => `<button role="tab" aria-selected="${L === k}" data-act="layer" data-v="${k}"><span class="lt">${t}</span><b${k === "safety" && v ? ' style="color:var(--red)"' : ""}>${v}</b><span class="ls">${sub}</span></button>`).join("")}</div>
  <section class="card mws" aria-label="Estate workspace">
    <div class="mcol">${X.view === "3d" ? "" : stBar}<div class="mapcanvas">${xZoom(isoMap())}</div>
      <div class="mapfoot">${legend()}<div class="zoomh" role="group" aria-label="Zoom">${[["out", "min", "Zoom out", X.zoom === 1], ["fit", "fit", "Fit estate", false], ["in", "plus", "Zoom in", X.zoom >= 1.8]].map(([v, icn, lb, dis]) => `<button data-act="zoom" data-v="${v}" aria-label="${lb}" ${dis ? "disabled" : ""}>${ic(icn, 14, 2)}</button>`).join("")}</div></div></div>
    <aside class="insp" aria-label="${X.insp ? "Selected house" : "Summary list"}"><div class="insp-in">${X.insp && H(X.insp) ? inspHouse(H(X.insp)) : inspSummary(L)}</div></aside></section>`;
}

/* ================= Surface OS Dock & Appearance Menu ================= */
const SURFACES = [
  ["overview", "Admin", "Estate office · Web", "grid", "1"],
  ["command", "Command", "Control room · Windows", "siren", "2"],
  ["terminal", "Gate", "Gate kiosk · Tablet & USSD", "gate", "3"],
  ["patrolapp", "Patrol", "Guard round · Android NFC", "route", "4"],
  ["resident", "Resident", "Household · iOS, Android & WA", "home", "5"],
];
function cmUnackCount() {
  try { return cmAll().filter((a) => a.state !== "shelved" && a.state === "unack").length; } catch { return 0; }
}
function surfaceDock() {
  const cur = ["command", "terminal", "patrolapp", "resident"].includes(S.route) ? S.route : "overview";
  const unack = cmUnackCount();
  return `<nav class="sdock" aria-label="Operating surfaces">${SURFACES.map(([r, t, d, , k]) => {
    const badge = r === "command" && unack ? `<em class="sbd hot" title="${unack} unacknowledged in Command">${unack}</em>` : r === "terminal" && S.term.offline ? `<em class="sbd warn" title="Gate A offline"></em>` : "";
    return `<a href="#/${r}" title="${t}: ${d} (Alt+${k})" ${r === cur ? 'aria-current="page"' : ""}>${t}${badge}</a>`;
  }).join("")}<a class="spec-lk" href="design/" title="Open 52-page Product Design Specification (ENU-PDS-002)">${ic("doc", 13.5)}Spec</a></nav>`;
}
function appLauncher(dark, compactOnly = false) {
  const cur = ["command", "terminal", "patrolapp", "resident"].includes(S.route) ? S.route : "overview", c = SURFACES.find((x) => x[0] === cur);
  const unack = cmUnackCount();
  return `<div class="launch${dark ? " dk" : ""}${compactOnly ? " compact-only" : ""}"><button class="launch-btn" data-act="launch" aria-haspopup="menu" aria-expanded="${!!X.launch}" aria-label="Switch surface, currently ${c[1]}">${ic("grid", 14.5)}<span>${c[1]}</span>${ic("down", 13, 2)}</button>${X.launch ? `<div class="launch-menu" role="menu"><div class="lm-hd">Live Surfaces · Shared Estate</div>${SURFACES.map(([r, t, d, i, k]) => {
    const b = r === "command" && unack ? `<em class="sbd hot">${unack}</em>` : r === "terminal" && S.term.offline ? `<em class="sbd warn"></em>` : "";
    return `<a role="menuitem" href="#/${r}" ${r === cur ? 'aria-current="page"' : ""}><span class="li">${ic(i, 17)}</span><span style="flex:1;min-width:0"><b>${t}${b}</b><small>${d}</small></span><span class="mono muted" style="font-size:11px">Alt+${k}</span></a>`;
  }).join("")}<div class="sep"></div><a role="menuitem" href="design/"><span class="li">${ic("doc", 17)}</span><span style="flex:1"><b>Design specification</b><small>ENU-PDS-002 · 45 rules & W3C tokens</small></span></a></div>` : ""}</div>`;
}
const sysDark = () => !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
function appearanceBtn() {
  const pref = X.pref || S.theme;
  return `<div class="appear"><button class="iconbtn" data-act="appear" aria-haspopup="menu" aria-expanded="${!!X.appear}" aria-label="Appearance" title="Appearance">${ic(S.theme === "dark" ? "moon" : "sun", 16)}</button>${X.appear ? `<div class="launch-menu" role="menu" style="width:248px"><div class="lm-hd">Appearance</div>${[["light", "Light", "sun", "Warm limestone · daytime office"], ["dark", "Dark", "moon", "Obsidian graphite · night shift"], ["system", "Match device", "monitor", "Follows OS colour preference"]].map(([k, t, i, d]) => `<button role="menuitemradio" aria-checked="${pref === k}" data-act="appearance" data-v="${k}"><span class="li">${ic(i, 17)}</span><span style="flex:1"><b>${t}</b><small>${d}</small></span>${pref === k ? ic("check", 15, 2.2) : ""}</button>`).join("")}</div>` : ""}</div>`;
}
X.view = "plan"; X.insp = null; X.launch = false; X.appear = false;
X.pref = (() => { try { return localStorage.getItem("enuona-appearance"); } catch { return null; } })();

const ACT3 = {
  rail() { X.rail = !X.rail; syncRail(); try { localStorage.setItem("enuona-rail", X.rail ? "1" : "0"); } catch {} },
  mmenu() { X.mmenu = !X.mmenu; X.launch = false; X.appear = false; },
  mstreet(el) { X.street = el.dataset.v; X.insp = null; S.sel = null; },
  mview(el) { X.view = el.dataset.v === "3d" ? "3d" : "plan"; X.zoom = 1; },
  inspclose() { X.insp = null; S.sel = null; },
  launch() { X.launch = !X.launch; X.appear = false; X.mmenu = false; },
  appear() { X.appear = !X.appear; X.launch = false; X.mmenu = false; },
  appearance(el) { X.pref = el.dataset.v; try { localStorage.setItem("enuona-appearance", X.pref); } catch {} S.theme = X.pref === "system" ? (sysDark() ? "dark" : "light") : X.pref; applyTheme(); X.appear = false; },
  cmpane(el) { X.cm.pane = el.dataset.v; },
  qcode(el) { const c = el.dataset.v; S.term.pad = "keypad"; S.term.opening = null; S.term.code = ""; S.term.verdict = { ...verify(c), code: c }; },
};
document.addEventListener("click", (e) => { if ((X.launch || X.appear) && !e.target.closest(".launch, .appear")) { X.launch = false; X.appear = false; if (typeof render === "function") render(); } }, true);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && (X.launch || X.appear || X.mmenu)) { X.launch = false; X.appear = false; X.mmenu = false; if (typeof render === "function") render(); return; }
  if (e.altKey && !e.ctrlKey && !e.metaKey && /^[1-5]$/.test(e.key)) {
    e.preventDefault();
    const tgt = SURFACES[+e.key - 1];
    if (tgt) location.hash = "#/" + tgt[0];
    return;
  }
  if (e.key === "[" && !e.ctrlKey && !e.metaKey && !e.altKey && typeof S !== "undefined" && !["command", "terminal", "patrolapp", "resident"].includes(S.route) && !busy()) {
    e.preventDefault();
    ACT3.rail();
    if (typeof render === "function") render();
  }
});
addEventListener("hashchange", () => { X.launch = false; X.appear = false; X.mmenu = false; if (location.hash.indexOf("#/map") !== 0) X.insp = null; });
if (window.matchMedia) matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (X.pref === "system" && typeof S !== "undefined") { S.theme = sysDark() ? "dark" : "light"; applyTheme(); render(); } });
document.addEventListener("DOMContentLoaded", () => { if (X.pref === "system" && typeof S !== "undefined") { const t = sysDark() ? "dark" : "light"; if (S.theme !== t) { S.theme = t; applyTheme(); render(); } } });

/* ================= Admin · Households: Enterprise Table ================= */
const xHash = (s) => { let k = 7; for (const c of s) k = (k * 31 + c.charCodeAt(0)) % 9973; return k; };
const xOverdue = (h) => (h.dues === "owing" ? 35 + (xHash(h.id) % 50) : h.dues === "partial" ? 5 + (xHash(h.id) % 25) : 0);
const xLast = (h) => events.find((e) => e.house === h.id && e.result === "entered");
const xIdState = (h) => (approvals.some((a) => a.house === h.id) ? "pending" : xHash(h.id) % 11 === 3 ? "no" : "yes");
function pResidents2() {
  const tab = S.sub === "approvals" ? "approvals" : S.sub === "owing" ? "owing" : "all", q = (S.rtq || "").trim().toLowerCase(), R = X.rt;
  const owing = houses.filter((h) => h.dues !== "paid");
  const head = `<div class="page-head"><div><div class="eyebrow">${houses.reduce((n, h) => n + h.people, 0)} residents across ${houses.length} households · NIN verified & encrypted at rest</div><h1>Households</h1></div>
    <div class="actions"><button class="btn" data-act="toast" data-v="Import: upload a CSV of households. Each row is checked before anything is saved.">${ic("upload", 15)}Import CSV</button><button class="btn primary" data-act="toast" data-v="Invitation flow: the office enters a phone number; the household finishes setup in the app.">${ic("userplus", 15)}Invite household</button></div></div>
    <nav class="utabs" aria-label="Household views"><a href="#/residents" ${tab === "all" ? 'aria-current="page"' : ""}>All · ${houses.length}</a><a href="#/residents/owing" ${tab === "owing" ? 'aria-current="page"' : ""}>Owing · ${owing.length}</a><a href="#/residents/approvals" ${tab === "approvals" ? 'aria-current="page"' : ""}>Pending approval · ${approvals.length}</a></nav>`;
  if (tab === "approvals") return head + `<section class="card">${approvals.map((a) => `<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;padding:14px 18px;border-top:1px solid var(--line)">${portrait(a.who, 40)}<div style="flex:1;min-width:200px"><b style="font-weight:600">${esc(a.what)}: ${esc(a.who)}</b><div class="muted" style="font-size:12.5px">${esc(hname(H(a.house)))} · ${esc(a.detail)} · ${ago(a.at)}</div></div><button class="btn" data-act="decline" data-id="${a.id}">Decline</button><button class="btn primary" data-act="approve" data-id="${a.id}">Approve</button></div>`).join("") || `<div class="empty">Nothing waiting. New households and staff appear here after their ID check.</div>`}</section>`;
  const key = { name: (h) => h.head, house: (h) => houses.indexOf(h), people: (h) => h.people, owed: (h) => DUES - paidOf(h), overdue: xOverdue, last: (h) => { const e = xLast(h); return e ? evMin(e) : -1; } }[R.sort];
  let list = (tab === "owing" ? owing : houses).filter((h) => !q || `${h.head} ${hname(h)} ${h.phone}`.toLowerCase().includes(q));
  list = [...list].sort((a, b) => { const x = key(a), y = key(b); return (x > y ? 1 : x < y ? -1 : 0) * R.dir; });
  const per = 10, pages = Math.max(1, Math.ceil(list.length / per)); R.page = Math.min(R.page, pages - 1);
  const shown = list.slice(R.page * per, R.page * per + per), selN = [...R.sel].filter((id) => houses.some((h) => h.id === id)).length;
  const allOn = shown.length && shown.every((h) => R.sel.has(h.id)), someOn = shown.some((h) => R.sel.has(h.id));
  const owed = [...R.sel].reduce((n, id) => n + DUES - paidOf(H(id)), 0);
  const th = (k, t, r) => `<th class="${r ? "r" : ""}" aria-sort="${R.sort === k ? (R.dir < 0 ? "descending" : "ascending") : "none"}"><button data-act="rtsort" data-v="${k}" ${R.sort === k ? 'aria-current="true"' : ""}>${t}${R.sort === k ? ic(R.dir < 0 ? "down" : "up", 12, 2) : ""}</button></th>`;
  const idc = (h) => { const s = xIdState(h); return s === "yes" ? chip(["ok", "NIN checked"]) : s === "pending" ? chip(["warn", "Waiting"]) : chip(["warn", "Unverified"]); };
  return head + `<div class="toolbar2"><div style="position:relative;width:270px;max-width:100%"><span style="position:absolute;left:10px;top:10px;color:var(--muted)">${ic("search", 15)}</span><input id="rt-q" class="input" style="padding-left:32px" placeholder="Search name, house or phone" value="${esc(S.rtq || "")}" data-model="rtq" aria-label="Search households"></div><span class="chip">${tab === "owing" ? "Filter: owing" : "Street: all"}</span><span class="chip">Sort: ${{ name: "household", house: "house", people: "people", owed: "dues owed", overdue: "days overdue", last: "last entry" }[R.sort]}</span>
      <span style="margin-left:auto;display:flex;gap:6px"><button class="btn sm" data-act="density" aria-label="${S.density === "compact" ? "Compact" : "Comfortable"} row density">${ic("density", 14)}${S.density === "compact" ? "Compact" : "Comfortable"}</button><button class="btn sm" data-act="rtexport">${ic("download", 14)}Export CSV</button></span></div>
    ${selN ? `<div class="bulk2" role="region" aria-label="Selected households"><b>${selN} selected</b><span style="opacity:.8">${naira(owed)} owed</span><button class="btn" data-act="rtremind">${ic("send", 14)}Send reminder</button><button class="btn" data-act="rtplan">Payment plan</button><button class="btn" data-act="rtexport">Export</button><button class="btn" data-act="rtclear" style="margin-left:auto;border-color:transparent">Clear</button></div>` : ""}
    <section class="card" style="overflow:hidden"><div class="tablewrap" style="border-top:none"><table class="dt2"><thead><tr><th style="width:44px"><button class="cb2" data-act="rtall" role="checkbox" aria-checked="${allOn ? "true" : someOn ? "mixed" : "false"}" aria-label="Select this page"><i>${allOn ? ic("check", 12, 3) : someOn ? ic("min", 12, 3) : ""}</i></button></th>${th("name", "Household")}${th("house", "House")}${th("people", "People", 1)}<th>Dues status</th>${th("owed", "Balance owed", 1)}${th("overdue", "Overdue", 1)}${th("last", "Last gate entry")}<th>Identity</th></tr></thead>
      <tbody>${shown.map((h) => { const on = R.sel.has(h.id), e = xLast(h), od = xOverdue(h), bal = DUES - paidOf(h); return `<tr class="house${on ? " sel" : ""}" data-act="house" data-id="${h.id}" tabindex="0" aria-label="${esc(h.head)}, ${esc(hname(h))}"><td><button class="cb2" data-act="rtsel" data-id="${h.id}" role="checkbox" aria-checked="${on}" aria-label="Select ${esc(h.head)}"><i>${on ? ic("check", 12, 3) : ""}</i></button></td><td><span style="display:flex;align-items:center;gap:10px">${portrait(h.head, 28)}<b style="font-weight:550">${esc(h.head)}</b></span></td><td>${esc(hname(h))}</td><td class="r">${h.people}</td><td>${chip(duesChip[h.dues])}</td><td class="r" style="${bal ? "font-weight:600" : "color:var(--muted)"}">${bal ? naira(bal) : "—"}</td><td class="r" style="color:${od > 60 ? "var(--red)" : "var(--text-2)"}">${od ? od + " d" : "—"}</td><td class="muted">${e ? fmt(evMin(e)) : "—"}</td><td>${idc(h)}</td></tr>`; }).join("") || `<tr><td colspan="9"><div class="empty">No household matches "${esc(q)}".</div></td></tr>`}</tbody></table></div>
      <div class="pager"><span>${list.length ? `${R.page * per + 1}–${Math.min(list.length, R.page * per + per)} of ${list.length}` : "0 of 0"}</span><span class="pg"><button data-act="rtpage" data-v="${R.page - 1}" aria-label="Previous page" ${R.page === 0 ? "disabled" : ""}>${ic("back", 15, 2)}</button>${Array.from({ length: pages }, (_, k) => `<button data-act="rtpage" data-v="${k}" ${k === R.page ? 'aria-current="page"' : ""}>${k + 1}</button>`).join("")}<button data-act="rtpage" data-v="${R.page + 1}" aria-label="Next page" ${R.page >= pages - 1 ? "disabled" : ""}>${ic("chev", 15, 2)}</button></span></div></section>`;
}

/* ================= Admin · Governance: Roles & Security ================= */
const ROLES2 = [["Operator", 12], ["Supervisor", 3], ["Gate guard", 18], ["Patrol guard", 10], ["Estate manager", 2], ["Finance", 2], ["Board", 5], ["Company admin", 2], ["Resident", 46]];
const PERMS2 = [
  ["Security", [["See live alarms", "FFPPF--FP"], ["Acknowledge and claim alarms", "FF-------"], ["Shelve P3 and P4 alarms", "-F-------"], ["Let a visitor in", "-FF------"], ["Override a refused pass, with a reason", "-P-------"], ["Watch live cameras", "FFP-P--F-"], ["Export footage", "-4--4--4-"]]],
  ["Residents", [["See households", "PF--FP-FP"], ["See phone numbers", "PF--F---P"], ["See ID numbers (NIN)", "--------P"], ["Approve residents and domestic staff", "----F----"]]],
  ["Money", [["See dues and levies", "----FFPFP"], ["Record a payment", "-----F---"], ["Refund or write off", "----44---"], ["Board reports", "----FFFF-"]]],
  ["Administration", [["Manage roles", "-------4-"], ["Sign-in, SSO and MFA settings", "-------F-"], ["Read the audit log", "-F--FP-F-"], ["Export the audit log", "----4--4-"], ["Answer data requests (DPO)", "----F--FP"]]],
];
function pSettings() {
  const r = X.role, n = Object.keys(X.edits).length;
  const on = (p, v) => { const k = `${r}|${p}`; return k in X.edits ? X.edits[k] : v[r] !== "-"; };
  return `<div class="page-head"><div><div class="eyebrow">Governance · Least privilege & four-eyes approval (SEC-03)</div><h1>Roles & permissions</h1></div><div class="actions"><button class="btn" data-act="toast" data-v="Custom roles start as a copy of a built-in role, then change.">${ic("plus", 15, 2.2)}New custom role</button></div></div>
  <div class="roles2"><section class="card rolelist" style="padding:8px"><div class="muted" style="font-size:11.5px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;padding:8px 12px 6px">Built-in roles</div>${ROLES2.map(([t, c], i) => `<button data-act="role" data-v="${i}" ${i === r ? 'aria-current="true"' : ""}>${t}<span>${c}</span></button>`).join("")}</section>
    <section class="card"><div class="card-h"><h2>${ROLES2[r][0]}</h2><span class="chip">Built-in</span><div class="right muted" style="font-size:12.5px">Scope: ${r >= 4 && r <= 6 ? "Palmgrove Estate" : r === 8 ? "Own household" : "All 6 estates"} · ${ROLES2[r][1]} ${r === 8 ? "households" : "staff"}</div></div>
      ${X.rolePending ? `<div style="margin:0 18px 8px">${chip(["warn", `${X.rolePending} waiting for a second admin to approve`])}</div>` : ""}
      ${PERMS2.map(([g, rows]) => `<div class="permgrp">${g}</div>${rows.map(([p, v]) => { const c = v[r], k = `${r}|${p}`, ch = k in X.edits; return `<div class="permrow"><span style="flex:1;min-width:180px">${p}</span>${c === "4" ? `<span class="chip info">${ic("users", 12)}Four-eyes approval</span>` : c === "P" ? `<span class="chip">Own scope only</span>` : ""}<button class="sw2${ch ? " changed" : ""}" role="switch" aria-checked="${on(p, v)}" aria-label="${esc(p)}" data-act="perm" data-v="${esc(p)}"></button></div>`; }).join("")}`).join("")}
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:14px 18px;border-top:1px solid var(--line)"><span class="muted" style="font-size:12.5px">${n ? `${n} unsaved change${n > 1 ? "s" : ""}. ` : ""}Role edits require confirmation from a second company administrator.</span><span style="margin-left:auto;display:flex;gap:8px">${n ? `<button class="btn" data-act="permdiscard">Discard</button>` : ""}<button class="btn primary" data-act="permsubmit" ${n ? "" : "disabled"}>Request approval</button></span></div></section></div>`;
}
function pSecurity() {
  const card = (i, t, d, st, b, msg) => `<div class="setcard2"><span class="ico">${ic(i, 18)}</span><div><b style="font-weight:600">${t}</b><div class="muted" style="font-size:13px;margin-top:2px">${d}</div></div><span style="display:flex;gap:10px;align-items:center">${st ? chip(["ok", st]) : ""}<button class="btn sm" data-act="toast" data-v="${esc(msg)}">${b}</button></span></div>`;
  return `<div class="page-head"><div><div class="eyebrow">Governance · Enterprise identity, session policy & SIEM streaming</div><h1>Security & sign-in</h1></div></div>
  <section class="card">
    ${card("key", "Single sign-on (SAML 2.0)", "Microsoft Entra ID · sentinelguards.ng verified · 48 staff provisioned by group mapping", "Connected", "Manage", "Single sign-on is managed in your identity provider. Enuona reads the groups to set roles.")}
    ${card("users", "SCIM 2.0 directory sync", "Last sync 4 min ago · deprovisioned staff lose Command, Admin and Gate sessions immediately", "Active", "Manage", "SCIM token rotated every 90 days. The last sync added 1 person and removed none.")}
    ${card("lock", "Multi-factor authentication", "Mandatory for every staff role · WebAuthn passkeys & TOTP apps · SMS codes disabled for admins", "Enforced", "Edit", "Multi-factor sign-in cannot be turned off for staff roles.")}
    ${card("clock", "Session & idle lock policy", "Command locks after 15 min idle and re-prompts before exports · Admin 30 min · Gate per-shift PIN", "", "Configure", "Session limits apply at the next sign-in.")}
    ${card("ledger", "Hash-chained audit & SIEM", `Append-only SHA-256 ledger · ${auditLog.length} entries · streaming over HTTPS · four-eyes export gate`, "Healthy", "Export", "Export requested. Emeka Nwosu, company admin, must approve it before the file is made.")}
    ${card("shield", "NDPA 2023 data residency", "DPO: Adaeze Okoro · hosted in Nigeria · gate log 12 mo, visitor photos 24 h, footage 30 d, ledger 6 yr", "", "Review", "Retention changes are recorded in the audit log and shown to residents in their app.")}
  </section>`;
}

/* ================= Command: Windows Control Room App (ISA-101 / ISA-18.2) ================= */
const SOP2 = {
  panic: ["Call the household", "Send the nearest patrol", "Tell the estate manager", "Patrol confirms it is on scene"],
  guard: ["Call the guard on the radio", "Send the second patrol", "Tell the supervisor", "Guard confirmed safe"],
  gate: ["Look at the Gate B camera", "Call the Gate B guard", "Send a patrol to Gate B", "Confirm the gate is secured"],
  patrol: ["Message the patrol team", "Confirm the team is safe", "Record why the tap was missed"],
  device: ["Check power at the gate", "Move the guard to USSD checks", "Record when it is back"],
};
function cmAll() {
  const C = X.cm, out = [];
  for (const i of openInc()) { const h = H(i.house); out.push({ id: i.id, p: 1, type: "panic", title: i.kind, estate: "Palmgrove", place: hname(h), who: `${h.head} · ${h.people} people`, at: i.at, inc: i, src: `${i.source}` }); }
  if (X.pt.sos) out.push({ id: "SOS-1", p: 1, type: "guard", title: "Guard needs help", estate: "Palmgrove", place: (CHECKPOINTS.find((c) => !X.pt.done.has(c.id)) || CHECKPOINTS[0]).name, who: "Tunde Bello · Patrol 1", at: X.pt.sos, src: "Patrol app, held 2 s" });
  out.push({ id: "A-2290", p: 2, type: "gate", title: "Gate forced open", estate: "Lekki Gardens", place: "Gate B", who: "Barrier sensor, no pass scanned", at: T0 - 100000, src: "Gate B barrier sensor" });
  for (const c of lateCps()) out.push({ id: "CP-" + c.id, p: 3, type: "patrol", title: "Checkpoint missed", estate: "Palmgrove", place: c.name, who: `Patrol 1 · due every ${c.every} min`, at: Date.now() - (c.last - c.every) * 60000, src: "Patrol round" });
  if (S.term.offline) { if (!C.offAt) C.offAt = Date.now(); out.push({ id: "DEV-A", p: 4, type: "device", title: "Gate tablet offline", estate: "Palmgrove", place: "Gate A", who: `Checking passes on the tablet${S.term.queue ? ` · ${S.term.queue} to sync` : ""}`, at: C.offAt, src: "Device heartbeat" }); } else C.offAt = 0;
  out.push({ id: "A-2270", p: 4, type: "device", title: "Camera 4 image dark", estate: "Palmgrove", place: "Clubhouse", who: "Lens covered or failed", at: T0 - 5400000, src: "Camera health", shelf: [T0 + 6500000, "Repair booked"] });
  out.push({ id: "A-2268", p: 3, type: "gate", title: "Gate held open 90 s", estate: "Ikota Villa", place: "Gate A", who: "Delivery lorry", at: T0 - 900000, src: "Gate A barrier sensor", shelf: [T0 + 1100000, "Known cause: delivery"] });
  for (const a of out) {
    if (!(a.id in C.st)) { C.st[a.id] = a.shelf ? "shelved" : a.type === "panic" && Date.now() - a.at > 60000 ? "ack" : a.id === "CP-CP6" || a.type === "device" ? "ack" : "unack"; if (a.type === "panic" && C.st[a.id] === "ack") C.owner[a.id] = "You"; if (a.shelf) C.shelved[a.id] = a.shelf; if (a.id === "CP-CP6") C.owner[a.id] = "Emeka Nwosu"; }
    if (C.st[a.id] === "shelved" && C.shelved[a.id] && Date.now() > C.shelved[a.id][0]) { C.st[a.id] = "ack"; cmLog(a.id, "Returned from the shelf by itself"); }
    a.state = C.st[a.id]; a.owner = C.owner[a.id] || null;
  }
  return out.filter((a) => !C.done.has(a.id));
}
const cmVisible = () => cmAll().filter((a) => (X.cm.tab === "active" ? a.state !== "shelved" : a.state === "shelved")).sort((x, y) => x.p - y.p || (y.state === "unack") - (x.state === "unack") || x.at - y.at);
function cmLog(id, text) { (X.cm.log[id] = X.cm.log[id] || []).push([Date.now(), text]); }
function cmSteps(a) {
  const own = X.cm.steps[a.id] || [];
  if (a.type !== "panic") return SOP2[a.type].map((t, k) => ({ t, done: !!own[k], auto: false }));
  const pat = a.inc.steps.find((s) => s.role === "Patrol");
  return [{ t: SOP2.panic[0], done: !!own[0] }, { t: SOP2.panic[1], done: !!own[1] || (pat && pat.state === "ok"), auto: pat && pat.state === "ok", note: pat && pat.state === "ok" ? "patrol answered" : "" }, { t: SOP2.panic[2], done: true, auto: true, note: "automatic" }, { t: SOP2.panic[3], done: !!a.inc.onScene, note: a.inc.onScene ? fmt(minsAt(a.inc.onScene)) : "" }];
}
function cmDetail(a) {
  if (!a) return `<div class="cm-empty">${ic("check", 28, 2)}<div style="margin-top:8px">Nothing selected. Pick an alarm on the left.</div></div>`;
  const st = cmSteps(a), all = st.every((s) => s.done), canShelve = a.p >= 3, C = X.cm;
  const phase = a.state === "unack" ? 0 : !a.owner ? 1 : a.type === "panic" && a.inc.onScene ? 3 : 2;
  const life = ["Raised", "Acknowledged", "Claimed", "On scene", "Resolved"].map((t, i) => `<span class="${i < phase ? "done" : i === phase ? "now" : ""}">${t}</span>`).join("");
  const pat = a.type === "panic" && a.inc.steps.find((s) => s.role === "Patrol"), eta = pat && pat.state === "ok" && !a.inc.onScene ? a.inc.at + (pat.answersAt + TRAVEL) * 1000 : 0;
  const base = a.type === "panic" ? [[a.at, `Raised from the ${a.src.toLowerCase()}`], ...a.inc.steps.filter((s) => s.state === "ok" && !s.inform).map((s) => [a.at + s.answersAt * 1000, `${s.role} answered`]), ...(a.inc.onScene ? [[a.inc.onScene, "Patrol on scene"]] : [])] : [[a.at, `Raised by ${a.src.toLowerCase()}`]];
  const log = [...base, ...(C.log[a.id] || [])].sort((x, y) => y[0] - x[0]);
  return `<div class="cm-sec2"><div style="display:flex;align-items:center;gap:10px">${xPrio(a.p, 30, a.state === "unack")}<div><div class="muted" style="font-size:12px">Priority ${a.p} · ${PNAME[a.p]} · <span class="mono">${a.id}</span></div><div style="font-size:19px;line-height:26px;font-weight:600">${esc(a.title)}</div></div></div>
      <div style="margin-top:6px;color:var(--text-2)">${esc(a.estate)} · ${esc(a.place)}</div><div class="muted" style="font-size:13px">${esc(a.who)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:10px;font-size:13px"><span class="muted">Raised ${fmtS(a.at)}</span><span>Open <b class="mono" data-since="${a.at}">${mmss(Date.now() - a.at)}</b></span>${eta ? `<span>Patrol 1 <b data-eta="${eta}">${eta > Date.now() ? "arrives in " + mmss(eta - Date.now()) : "due now"}</b></span>` : ""}</div>
      <div class="life2" aria-label="Progress">${life}</div></div>
    <div class="cm-sec2"><div class="cm-acts2">
      ${a.state === "unack" ? `<button class="btn primary" data-act="cmack">Acknowledge <span class="kbd2" style="color:inherit;background:transparent;border-color:currentColor">A</span></button>` : `<button class="btn" data-act="cmclaim">${a.owner === "You" ? "Release" : a.owner ? "Take over" : "Claim"} <span class="kbd2">C</span></button>`}
      <button class="btn" data-act="cmshelve" ${canShelve && a.state !== "shelved" ? "" : "disabled"} title="${canShelve ? "Shelve with a reason and a time limit" : "P1 and P2 alarms cannot be shelved (ALM-05)"}">${a.state === "shelved" ? "Shelved" : "Shelve"} <span class="kbd2">S</span></button>
      <button class="btn" data-act="cmcall">${ic("phone", 15)}${a.type === "panic" ? "Call household" : a.type === "guard" ? "Call Tunde" : a.type === "patrol" ? "Message patrol" : "Call gate"}</button>
      ${a.p <= 2 ? `<button class="btn danger" data-act="call112">${ic("siren", 15)}Call police, 112</button>` : `<button class="btn" data-act="cmcall" data-v="patrol">${ic("route", 15)}Send patrol</button>`}
      <button class="btn primary" data-act="cmresolve" style="grid-column:1/-1" ${all && a.state !== "unack" ? "" : "disabled"}>${all ? "Resolve and seal" : `Resolve · ${st.filter((s) => !s.done).length} step${st.filter((s) => !s.done).length > 1 ? "s" : ""} left`}</button></div>
      ${!canShelve ? `<div class="muted" style="font-size:12px;margin-top:8px">P${a.p} alarms cannot be shelved (rule ALM-05).</div>` : ""}
      ${C.shelving === a.id ? `<div class="shelf2"><b style="font-size:13px">Shelve this alarm</b><div class="opts">${["Repair booked", "Known cause", "Nuisance: raise a ticket"].map((x) => `<button data-act="cmreason" data-v="${x}" aria-pressed="${C.reason === x}">${x}</button>`).join("")}</div><div class="opts">${["30 min", "1 h", "4 h"].map((x) => `<button data-act="cmdur" data-v="${x}" aria-pressed="${C.dur === x}">${x}</button>`).join("")}</div><div style="display:flex;gap:8px;align-items:center"><button class="btn primary sm" data-act="cmshelvego" ${C.reason && C.dur ? "" : "disabled"}>Shelve</button><button class="btn sm ghost" data-act="cmshelvecancel">Cancel</button><span class="muted" style="font-size:12px;margin-left:auto">Max 4 h</span></div></div>` : ""}
      ${a.state === "shelved" ? `<div class="muted" style="font-size:12.5px;margin-top:10px">Shelved until ${fmt(minsAt(C.shelved[a.id][0]))}: ${esc(C.shelved[a.id][1])}</div><button class="btn sm" style="margin-top:8px" data-act="cmunshelve">Unshelve now</button>` : ""}</div>
    <div class="cm-sec2"><h3>Response procedure · ${{ panic: "Panic alarm, v3", guard: "Guard in danger, v2", gate: "Forced gate, v2", patrol: "Missed checkpoint, v2", device: "Device offline, v1" }[a.type]}</h3><ol class="sop2">${st.map((s, k) => `<li class="${s.done ? "done" : ""}${s.auto ? " auto" : ""}"><button data-act="cmstep" data-v="${k}" role="checkbox" aria-checked="${s.done}" aria-label="${esc(s.t)}" ${s.auto ? "disabled" : ""}>${s.done ? ic("check", 14, 3) : ""}</button><span class="t">${k + 1}. ${esc(s.t)}</span><small>${s.note || ""}</small></li>`).join("")}</ol></div>
    ${a.type === "panic" ? `<div class="cm-sec2"><h3>People</h3><div style="display:flex;gap:10px;align-items:center;padding:4px 0">${portrait(H(a.inc.house).head, 34)}<div><b>${esc(H(a.inc.house).head)}</b><div class="muted" style="font-size:12.5px">${esc(a.place)} · ${esc(H(a.inc.house).phone)}</div></div></div><div style="display:flex;gap:10px;align-items:center;padding:6px 0 0">${portrait("Tunde Bello", 34)}<div><b>Patrol 1 · Tunde and Sola</b><div class="muted" style="font-size:12.5px">${a.inc.onScene ? "With the household" : pat && pat.state === "ok" ? "On the way, radio app" : "Being called"}</div></div></div></div>` : ""}
    <div class="cm-sec2" style="border-bottom:none"><h3>Activity · sealed in the audit log</h3><div class="audit2">${log.map(([t, s]) => `<div><span style="color:var(--text-2)">${fmtS(t).replace(/ (am|pm)/, "")}</span>  ${esc(s)}</div>`).join("")}</div></div>`;
}
function cmCenter() {
  const v = X.cm.view;
  if (v === "cameras") return `<div class="cm-h2"><b>Cameras</b><span class="muted" style="font-size:12.5px">Palmgrove · 4 of 12</span></div><div style="padding:14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;overflow:auto">${camTile("gate", "Gate A · Cam 1")}${camTile("street", "Iroko Street · Cam 6")}${camTile("gate", "Gate B · Cam 2")}${camTile("pool", "Clubhouse · Cam 4")}</div>`;
  if (v === "patrols") return `<div class="cm-h2"><b>Patrols</b><span class="muted" style="font-size:12.5px">Patrol 1 · Tunde and Sola · round ${X.pt.round}</span></div><div style="overflow:auto">${CHECKPOINTS.map((c) => `<div style="display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--line)"><span style="width:10px;height:10px;transform:rotate(45deg);background:${c.last > c.every ? "var(--red)" : "var(--muted)"}"></span><b style="flex:1;font-weight:600">${esc(c.name)}</b><span class="muted">Every ${c.every} min</span><span class="mono" style="${c.last > c.every ? "color:var(--red)" : ""}">${c.last} min ago</span></div>`).join("")}</div><div class="mapcanvas">${isoMap({ layer: "safety", light: X.cmTheme === "light" })}</div>`;
  if (v === "visitors") { const r = houses.filter((h) => h.inside); return `<div class="cm-h2"><b>Visitors inside</b><span class="muted" style="font-size:12.5px">${insideNow()} people in ${r.length} houses</span></div><div style="overflow:auto">${r.map((h) => `<div style="display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid var(--line)"><b style="flex:1;font-weight:600">${esc(hname(h))}</b><span class="muted">${esc(h.head)}</span><span class="mono">${h.inside}</span></div>`).join("")}${events.slice(0, 8).map((e) => `<div style="display:flex;gap:12px;padding:8px 16px;border-bottom:1px solid var(--line);font-size:13px"><span class="muted mono" style="width:70px">${fmt(evMin(e))}</span><span style="flex:1">${esc(e.who)} ${e.result === "refused" ? "refused" : e.result === "exited" ? "left" : "entered"}</span><span class="muted">Gate ${e.gate}</span></div>`).join("")}</div>`; }
  if (v === "reports") {
    const all = cmAll(), by = [1, 2, 3, 4].map((n) => all.filter((a) => a.p === n).length), tot = Math.max(1, by.reduce((a, b) => a + b, 0)), hr = all.filter((a) => Date.now() - a.at < 3600000).length;
    return `<div class="cm-h2"><b>Reports</b><span class="muted" style="font-size:12.5px">This shift, all estates</span></div><div style="padding:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px">${[["Alarm rate, last hour", hr, "Target ≤ 6 (EEMUA 191)"], ["P1 acknowledged, median", "11 s", "Target ≤ 15 s"], ["Patrol on scene, median", "3 min 40 s", "Target ≤ 5 min"], ["Standing alarms", all.filter((a) => a.state !== "shelved").length, "Target ≤ 5"]].map(([t, v2, s]) => `<div style="border:1px solid var(--line);border-radius:6px;padding:14px"><div class="muted" style="font-size:12px">${t}</div><div style="font-size:24px;font-weight:600;margin:4px 0" class="num">${v2}</div><div class="muted" style="font-size:12px">${s}</div></div>`).join("")}</div>
      <div style="padding:0 16px 16px"><div class="muted" style="font-size:12.5px;margin-bottom:8px">Alarms by priority vs EEMUA 191 target split</div>${[1, 2, 3, 4].map((n, k) => `<div style="display:flex;align-items:center;gap:10px;margin:8px 0">${xPrio(n, 18)}<span style="width:110px;font-size:13px">${PNAME[n]}</span><span style="flex:1;height:8px;border-radius:4px;background:var(--sunk);position:relative"><i style="position:absolute;left:0;top:0;bottom:0;width:${(by[k] / tot) * 100}%;border-radius:4px;background:${PCOL[X.cmTheme === "light" ? "light" : "dark"][n]}"></i></span><span class="mono" style="width:28px;text-align:right">${by[k]}</span></div>`).join("")}<div class="muted" style="font-size:12px;margin-top:8px">Target over a month: ~5% P1, ~15% P2, ~80% P3 and P4.</div></div>`;
  }
  const map = isoMap({ layer: "safety", light: X.cmTheme === "light" });
  return `<div class="cm-h2"><b>Palmgrove</b><span class="muted" style="font-size:12.5px">46 houses · 2 gates</span></div>
    <div class="mapcanvas" style="${v === "map" ? "" : "flex:none;padding:12px 16px"}">${map}</div>
    ${v === "map" ? "" : `<div class="cm-cams2">${camTile("gate", "Gate A · Cam 1")}${camTile("street", "Iroko Street · Cam 6")}${camTile("gate", "Gate B · Cam 2")}${camTile("pool", "Clubhouse · Cam 4")}</div>`}`;
}
function pCommand() {
  const C = X.cm, act2 = cmAll(), vis = cmVisible();
  if (!C.sel || !vis.some((a) => a.id === C.sel)) C.sel = vis.length ? vis[0].id : null;
  const sel = act2.find((a) => a.id === C.sel), active = act2.filter((a) => a.state !== "shelved"), shelved = act2.filter((a) => a.state === "shelved"), unack = active.filter((a) => a.state === "unack").length;
  const rail = [["monitor", "siren", "Monitor"], ["map", "map", "Map"], ["cameras", "camera", "Cameras"], ["patrols", "route", "Patrols"], ["visitors", "users", "Visitors"], ["reports", "chart", "Reports"]];
  const row = (a) => `<div class="cm-row2${a.state === "unack" ? " unack" : ""}" role="option" id="cmo-${a.id}" aria-selected="${a.id === C.sel}" data-act="cmsel" data-v="${a.id}">${xPrio(a.p, 24, a.state === "unack")}<div style="min-width:0"><div class="t">${esc(a.title)}</div><div class="w">${esc(a.estate)} · ${esc(a.place)}</div><div class="stt">${a.state === "unack" ? "<b>Unacknowledged</b>" : a.state === "shelved" ? `Shelved until ${fmt(minsAt(C.shelved[a.id][0]))}` : a.owner ? `Acknowledged · ${a.owner === "You" ? "yours" : esc(a.owner)}` : "Acknowledged"}</div></div><div class="tm" data-since="${a.at}">${mmss(Date.now() - a.at)}</div></div>`;
  const hr = act2.filter((a) => Date.now() - a.at < 3600000).length;
  const curPane = C.pane || "queue";
  return `<div class="cmdapp${X.cmTheme === "light" ? " force-light" : ""}" data-theme="${X.cmTheme}" data-cmpane="${curPane}"><h1 class="sr">Enuona Command, the control room app for Windows</h1>
    <div class="cm-title">${mark(20)}<span class="appn">Enuona Command</span><span style="width:1px;height:16px;background:var(--line-2)" class="chip"></span><span class="chip">Sentinel Guards · 6 estates</span>
      <button class="cm-search2" data-act="palette">${ic("search", 15)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Search people, houses, plates and passes</span><kbd style="margin-left:auto" class="kbd2">Ctrl K</kbd></button>
      <span class="who" style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--text-2);white-space:nowrap">${portrait("Funmi Bakare", 26)}Funmi Bakare · Operator</span>
      <button class="cm-mode" data-act="cmtheme" aria-label="${X.cmTheme === "dark" ? "Night mode, switch to day" : "Day mode, switch to night"}">${ic(X.cmTheme === "dark" ? "moon" : "sun", 15)}<span>${X.cmTheme === "dark" ? "Night" : "Day"}</span></button>${appLauncher(X.cmTheme === "dark")}
      <span class="cm-caps" aria-hidden="true"><span>${ic("min", 12, 1.4)}</span><span><svg width="10" height="10" viewBox="0 0 10 10"><rect x=".5" y=".5" width="9" height="9" rx="1.5" fill="none" stroke="currentColor"/></svg></span><span>${ic("x", 12, 1.4)}</span></span></div>
    <div class="cm-mobtabs" role="tablist" aria-label="Control room panes">
      <button role="tab" aria-selected="${curPane === "queue"}" data-act="cmpane" data-v="queue">Queue · ${vis.length}</button>
      <button role="tab" aria-selected="${curPane === "center"}" data-act="cmpane" data-v="center">${rail.find((r) => r[0] === C.view)[2]}</button>
      <button role="tab" aria-selected="${curPane === "detail"}" data-act="cmpane" data-v="detail">Procedure${sel ? ` · P${sel.p}` : ""}</button>
    </div>
    <div class="cm-main">
      <nav class="cm-rail2" aria-label="Command">${rail.map(([k, i, t]) => `<a href="#/command" data-act="cmview" data-v="${k}" title="${t}" aria-label="${t}${k === "monitor" && unack ? `, ${unack} unacknowledged` : ""}" ${C.view === k ? 'aria-current="page"' : ""}>${ic(i, 20, 1.8)}${k === "monitor" && unack ? `<span class="bd">${unack}</span>` : ""}</a>`).join("")}<span style="flex:1"></span><a href="design/#s9-1" title="Specification §9.1" aria-label="Help">${ic("info", 20, 1.8)}</a></nav>
      <section class="cm-col2" aria-label="Alarm queue"><div class="cm-h2"><b>Alarms</b><span style="display:flex;gap:10px;margin-left:auto">${[1, 2, 3, 4].map((n) => { const c = active.filter((a) => a.p === n).length; return `<span style="display:inline-flex;align-items:center;gap:4px;font:500 12px 'Geist Mono',monospace;color:${c ? "var(--text)" : "var(--muted)"}">${xPrio(n, 16)}${c}</span>`; }).join("")}</span></div>
        <div class="cm-tabs2" role="tablist" aria-label="Alarm lists"><button role="tab" aria-selected="${C.tab === "active"}" data-act="cmtab" data-v="active">Active · ${active.length}</button><button role="tab" aria-selected="${C.tab === "shelved"}" data-act="cmtab" data-v="shelved">Shelved · ${shelved.length}</button></div>
        <div class="cm-list2" id="cm-list" role="listbox" tabindex="0" aria-label="Alarms by priority" aria-activedescendant="${C.sel ? "cmo-" + C.sel : ""}">${vis.map(row).join("") || `<div class="cm-empty">Nothing ${C.tab === "shelved" ? "shelved" : "needs you"} right now.</div>`}</div>
        <div class="cm-foot2"><span><span class="kbd2">↑</span> <span class="kbd2">↓</span> move</span><span><span class="kbd2">A</span> ack</span><span><span class="kbd2">C</span> claim</span><span><span class="kbd2">S</span> shelve</span></div></section>
      <section class="cm-mapcol" aria-label="${rail.find((r) => r[0] === C.view)[2]}">${cmCenter()}</section>
      <section class="cm-det2" aria-label="Selected alarm">${cmDetail(sel)}</section></div>
    <footer class="cm-status2"><span class="dot2"><i style="background:var(--ok)"></i>Connected</span><span>6 estates</span><span>${S.term.offline ? "11 of 12" : "12 of 12"} gates online</span><span class="vs"></span><span>Alarm rate, last hour <b>${hr}</b> · target ≤ 6</span><span>Standing ${active.length}</span><span>Shelved ${shelved.length}</span><span class="vs"></span><span>Supervisor Emeka Nwosu</span><span style="margin-left:auto" class="mono" data-clock="1">${fmtS(Date.now())}</span><span class="muted mono">3.0.0</span></footer></div>`;
}

/* ================= Patrol App: Android NFC Phone ================= */
function pPatrolApp() {
  const P2 = X.pt, next = CHECKPOINTS.find((c) => !P2.done.has(c.id)), n = P2.done.size, tot = CHECKPOINTS.length, circ = 2 * Math.PI * 32;
  const time = fmt(nowMin()).replace(/ (am|pm)/, "");
  let body;
  if (P2.tab === "incidents") {
    const open = openInc();
    body = `<div style="padding:4px 16px 8px;font-size:22px;line-height:28px">Incidents</div>${open.map((i) => { const h = H(i.house); return `<div class="pt-card"><div style="display:flex;align-items:center;gap:10px">${xPrio(1, 22)}<b style="flex:1;font-weight:500;font-size:16px">${esc(i.kind)} · ${esc(hname(h))}</b><span class="mono" data-since="${i.at}">${mmss(Date.now() - i.at)}</span></div><div style="color:var(--pt-sec);margin-top:6px">${esc(h.head)} · ${h.people} people</div>${i.onScene ? `<div style="margin-top:10px;color:var(--pt-ok)">On scene since ${fmt(minsAt(i.onScene))}</div>` : `<button class="p-btn" data-act="onscene" data-id="${i.id}" style="margin-top:12px;background:var(--pt-btn);color:var(--pt-on-btn)">I'm at the house</button>`}</div>`; }).join("") || `<div class="pt-card" style="color:var(--pt-sec)">No incidents for your team.</div>`}`;
  } else if (P2.tab === "handover") {
    body = `<div style="padding:4px 16px 8px;font-size:22px;line-height:28px">Handover</div>${handover.map((h) => `<div class="pt-card"><div style="color:var(--pt-sec);font-size:12.5px">${esc(h.who)} · ${esc(h.at)}</div><div style="margin-top:4px;font-size:15px">${esc(h.text)}</div></div>`).join("")}<button class="p-btn" data-act="handover" style="margin:12px 16px 0;width:calc(100% - 32px);background:var(--pt-btn);color:var(--pt-on-btn)">Write a note</button>`;
  } else {
    body = `<div class="pt-card" style="display:flex;gap:16px;align-items:center"><svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label="${n} of ${tot} checkpoints done"><circle cx="38" cy="38" r="32" fill="none" stroke="var(--pt-track)" stroke-width="7"/><circle cx="38" cy="38" r="32" fill="none" stroke="var(--pt-ok)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${((n / tot) * circ).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 38 38)"/><text x="38" y="44" text-anchor="middle" font-size="18" font-weight="500" fill="var(--pt-text)" font-family="Roboto, sans-serif">${n}/${tot}</text></svg>
        <div style="min-width:0">${next ? `<div style="font-size:12px;font-weight:500;letter-spacing:.04em;color:var(--pt-sec)">NEXT</div><div style="font-size:18px;line-height:24px;font-weight:500">${esc(next.name)}</div><div style="color:var(--pt-sec)">${next.last > next.every ? `Late by ${next.last - next.every} min` : `Due in ${next.every - next.last} min`}</div>` : `<div style="font-size:18px;font-weight:500">Round ${P2.round} complete</div><div style="color:var(--pt-sec)">Every checkpoint tapped</div>`}</div></div>
      ${next ? `<button class="pt-tap" data-act="pttap">${ic("nfc", 40, 1.8, "var(--pt-btn)")}<span>Hold the phone to the tag<br>at ${esc(next.name)}</span><span style="font-size:12px;color:var(--pt-sec)">In this demo, tap here to read the tag</span></button>` : `<button class="p-btn" data-act="ptround" style="margin:8px 16px 0;width:calc(100% - 32px);background:var(--pt-btn);color:var(--pt-on-btn)">Start round ${P2.round + 1}</button>`}
      <div style="margin:8px 16px 0">${CHECKPOINTS.map((c) => { const d = P2.done.has(c.id); return `<div class="pt-row">${d ? `<span style="color:var(--pt-ok);display:inline-flex">${ic("check", 18, 2.4)}</span>` : `<span style="width:18px;height:18px;border-radius:9px;border:2px solid var(--pt-outline);flex:none"></span>`}<span style="flex:1;${d ? "" : "color:var(--pt-sec)"}">${esc(c.name)}</span><span class="mono" style="color:var(--pt-sec)">${d ? (P2.at[c.id] ? fmt(minsAt(P2.at[c.id])).replace(/ (am|pm)/, "") : "earlier") : c === next ? "Next" : "Later"}</span></div>`; }).join("")}</div>`;
  }
  return `<div style="background:var(--bg);color:var(--text);min-height:100vh"><h1 class="sr">Patrol app</h1><div class="topbar resi-top" style="position:sticky">${mark(26)}<b>Enuona</b><span class="crumbs">· Patrol app · Android NFC guard round</span><div class="ossw" role="group" aria-label="Phone appearance" style="margin-left:auto"><button data-act="pttheme" data-v="light" aria-pressed="${X.ptTheme === "light"}">Light</button><button data-act="pttheme" data-v="dark" aria-pressed="${X.ptTheme === "dark"}">Dark</button></div>${surfaceDock()}${appLauncher(false, true)}</div>
  <div class="resi"><div class="resi-guide"><b>Live cross-surface sync:</b> Tap the NFC checkpoint or hold SOS for 2 s — watch it update Admin &amp; Command immediately.</div>
    <div class="note-col"><div class="note"><b>Tap every checkpoint</b>Each tag on the round is read by the phone's NFC. A tap here updates Patrols &amp; guards in Admin and clears a missed-checkpoint alarm in Command.</div><div class="note"><b>Works without data</b>Taps are kept on the phone and sent when the signal is back. The help call falls back to SMS.</div></div>
    <div class="phone android${X.ptTheme === "dark" ? " dk" : " force-light"}" data-theme="${X.ptTheme}"><div class="p-sbar"><span>${time}</span><span style="display:flex;gap:6px;align-items:center">${ic("wifi", 14, 2)}<svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><rect x="2" y="2.5" width="8" height="11" rx="1.3" fill="currentColor"/><rect x="4.2" y=".8" width="3.6" height="2" rx=".5" fill="currentColor"/></svg></span></div>
      <div style="height:60px;flex:none;display:flex;align-items:center;gap:12px;padding:0 16px"><span style="font-size:21px;font-weight:500;flex:1">Patrol 1</span><span class="ptchip">${ic("radio", 14, 2)}Tunde and Sola</span></div>
      <div class="p-scroll">${body}${P2.tab === "round" ? `<button class="pt-help" data-holdpt="1"><span class="fill"></span><span style="position:relative;display:flex;align-items:center;gap:10px">${ic("sos", 20, 2)}${P2.sos ? "Help is coming. Funmi has your call" : "Hold 2 seconds for help"}</span></button>` : ""}<div style="height:16px"></div></div>
      <nav class="p-tabs" aria-label="Patrol app">${[["round", "route", "Round"], ["incidents", "siren", "Incidents"], ["handover", "note", "Handover"]].map(([k, i, t]) => `<button data-act="pttab" data-v="${k}" ${P2.tab === k ? 'aria-current="page"' : ""}><span class="pill">${ic(i, 22, P2.tab === k ? 2.25 : 1.8)}</span>${t}</button>`).join("")}</nav></div>
    <div class="note-col r"><div class="note"><b>Help in two seconds</b>Holding the help button raises a priority 1 alarm in Command with the guard's last checkpoint. It cannot be pressed by accident.</div><div class="note"><b>Built for gloves and night</b>Dark screen, targets of 48 dp or more, and one action per screen.</div><a class="btn" href="#/command" style="align-self:flex-start">Open Command ${ic("chev", 14, 2)}</a></div></div></div>`;
}

/* ================= Actions for Multi-Surface State ================= */
const ACT2 = {
  zoom(el) { const v = el.dataset.v; X.zoom = v === "fit" ? 1 : v === "in" ? Math.min(1.8, X.zoom + .4) : Math.max(1, X.zoom - .4); },
  attnall() { X.attnAll = !X.attnAll; },
  os(el) { X.os = el.dataset.v; },
  rtsort(el) { const k = el.dataset.v; if (X.rt.sort === k) X.rt.dir *= -1; else { X.rt.sort = k; X.rt.dir = k === "name" || k === "house" ? 1 : -1; } X.rt.page = 0; },
  rtsel(el) { const id = el.dataset.id; X.rt.sel.has(id) ? X.rt.sel.delete(id) : X.rt.sel.add(id); },
  rtall() { const rows = [...document.querySelectorAll(".dt2 tbody tr[data-id]")].map((r) => r.dataset.id), all = rows.every((id) => X.rt.sel.has(id)); rows.forEach((id) => (all ? X.rt.sel.delete(id) : X.rt.sel.add(id))); },
  rtclear() { X.rt.sel.clear(); },
  rtpage(el) { X.rt.page = Math.max(0, +el.dataset.v); },
  rtremind() { const n = X.rt.sel.size; audit("Ifeoma Ude", "Sent dues reminders", `${n} households`); toast(`Reminder sent to ${n} households in the app, by SMS and on WhatsApp.`); X.rt.sel.clear(); },
  rtplan() { toast(`Payment plan offered to ${X.rt.sel.size} households. They accept it in the app.`); },
  rtexport() { audit("Ifeoma Ude", "Exported households", X.rt.sel.size ? `${X.rt.sel.size} selected` : "All"); toast("Export ready as CSV. The export is recorded in the audit log."); },
  role(el) { X.role = +el.dataset.v; X.edits = {}; },
  perm(el) { const p = el.dataset.v, k = `${X.role}|${p}`, base = PERMS2.flatMap(([, r]) => r).find(([q]) => q === p)[1][X.role] !== "-"; const cur = k in X.edits ? X.edits[k] : base; if (!cur === base) delete X.edits[k]; else X.edits[k] = !cur; },
  permdiscard() { X.edits = {}; },
  permsubmit() { const n = Object.keys(X.edits).length; if (!n) return; X.rolePending = `${n} change${n > 1 ? "s" : ""} to ${ROLES2[X.role][0]}`; audit("Ifeoma Ude", "Requested role change", `${ROLES2[X.role][0]}: ${n} permission${n > 1 ? "s" : ""}`); X.edits = {}; toast("Sent to Emeka Nwosu, company admin. Nothing changes until a second admin approves."); },
  cmsel(el) { X.cm.sel = el.dataset.v; X.cm.shelving = null; if (window.innerWidth <= 1100) X.cm.pane = "detail"; setTimeout(() => { const l = document.getElementById("cm-list"); if (l && window.innerWidth > 1100) l.focus({ preventScroll: true }); }); },
  cmtab(el) { X.cm.tab = el.dataset.v; X.cm.sel = null; X.cm.shelving = null; },
  cmview(el) { X.cm.view = el.dataset.v; if (window.innerWidth <= 1100) X.cm.pane = "center"; },
  cmack() { const a = cmAll().find((x) => x.id === X.cm.sel); if (!a || a.state !== "unack") return; X.cm.st[a.id] = "ack"; cmLog(a.id, "Acknowledged by Funmi Bakare"); audit("Funmi Bakare (Command)", "Acknowledged alarm", `${a.id}, ${a.place}`); },
  cmclaim() { const a = cmAll().find((x) => x.id === X.cm.sel); if (!a || a.state === "unack") return; if (X.cm.owner[a.id] === "You") { delete X.cm.owner[a.id]; cmLog(a.id, "Released by Funmi Bakare"); } else { const prev = X.cm.owner[a.id]; X.cm.owner[a.id] = "You"; cmLog(a.id, prev ? `Taken over by Funmi Bakare from ${prev}` : "Claimed by Funmi Bakare"); } },
  cmshelve() { const a = cmAll().find((x) => x.id === X.cm.sel); if (!a || a.p < 3 || a.state === "shelved") return; X.cm.shelving = X.cm.shelving === a.id ? null : a.id; X.cm.reason = null; X.cm.dur = null; },
  cmreason(el) { X.cm.reason = el.dataset.v; },
  cmdur(el) { X.cm.dur = el.dataset.v; },
  cmshelvecancel() { X.cm.shelving = null; },
  cmshelvego() { const a = cmAll().find((x) => x.id === X.cm.sel); if (!a || !X.cm.reason || !X.cm.dur) return; const ms = { "30 min": 18e5, "1 h": 36e5, "4 h": 144e5 }[X.cm.dur]; X.cm.st[a.id] = "shelved"; X.cm.shelved[a.id] = [Date.now() + ms, X.cm.reason]; cmLog(a.id, `Shelved by Funmi Bakare for ${X.cm.dur}: ${X.cm.reason.toLowerCase()}`); audit("Funmi Bakare (Command)", "Shelved alarm", `${a.id} for ${X.cm.dur}`); X.cm.shelving = null; X.cm.tab = "shelved"; },
  cmunshelve() { const a = cmAll().find((x) => x.id === X.cm.sel); if (!a) return; X.cm.st[a.id] = "ack"; cmLog(a.id, "Unshelved by Funmi Bakare"); X.cm.tab = "active"; },
  cmstep(el) { const a = cmAll().find((x) => x.id === X.cm.sel); if (!a) return; const k = +el.dataset.v; if (a.state === "unack") { X.cm.st[a.id] = "ack"; cmLog(a.id, "Acknowledged by Funmi Bakare"); }
    if (a.type === "panic" && k === 3) { if (!a.inc.onScene) { a.inc.onScene = Date.now(); audit("Tunde (patrol)", "On scene", `${a.inc.id} at ${hname(H(a.inc.house))}`); } else { a.inc.onScene = 0; cmLog(a.id, "On-scene mark removed"); } return; }
    const s = (X.cm.steps[a.id] = X.cm.steps[a.id] || []); s[k] = !s[k]; cmLog(a.id, s[k] ? `Step ${k + 1} done: ${SOP2[a.type][k].toLowerCase()}` : `Step ${k + 1} undone`); },
  cmresolve() { const a = cmAll().find((x) => x.id === X.cm.sel); if (!a || !cmSteps(a).every((s) => s.done)) return;
    if (a.type === "panic") Object.assign(a.inc, { status: "resolved", outcome: "Handled", note: "Resolved in Command by Funmi Bakare after the procedure.", resolvedAt: Date.now() });
    if (a.type === "patrol") { const c = CHECKPOINTS.find((x) => "CP-" + x.id === a.id); if (c) c.last = 0; }
    if (a.type === "guard") X.pt.sos = 0;
    X.cm.done.add(a.id); audit("Funmi Bakare (Command)", "Resolved alarm", `${a.id}, ${a.place}`); toast(`${a.title} at ${a.place} resolved and sealed.`); X.cm.sel = null; X.cm.pane = "queue"; },
  cmcall(el) { const a = cmAll().find((x) => x.id === X.cm.sel); if (!a) return; cmLog(a.id, el.dataset.v === "patrol" ? "Patrol sent from Command" : "Call placed from Command"); toast(el.dataset.v === "patrol" ? "Patrol 1 sent. They see it on their phone." : "Calling from Command. The call is recorded."); },
  pttap() { const c = CHECKPOINTS.find((x) => !X.pt.done.has(x.id)); if (!c) return; X.pt.done.add(c.id); X.pt.at[c.id] = Date.now(); c.last = 0; audit("Tunde (patrol)", "Tapped checkpoint", c.name); toast(`${c.name} tapped. Command and Admin see it now.`); },
  ptround() { X.pt.round++; X.pt.done = new Set(); X.pt.at = {}; audit("Tunde (patrol)", "Started round", String(X.pt.round)); },
  pttab(el) { X.pt.tab = el.dataset.v; },
};

document.addEventListener("keydown", (e) => {
  if (typeof S === "undefined" || S.route !== "command" || S.palette || S.modal || e.ctrlKey || e.metaKey || e.altKey) return;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
  const list = cmVisible(), i = list.findIndex((a) => a.id === X.cm.sel), k = e.key.toLowerCase();
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (!list.length) return; e.preventDefault(); X.cm.sel = list[Math.max(0, Math.min(list.length - 1, (i < 0 ? 0 : i) + (e.key === "ArrowDown" ? 1 : -1)))].id; X.cm.shelving = null; }
  else if (k === "a") ACT2.cmack(); else if (k === "c") ACT2.cmclaim(); else if (k === "s") ACT2.cmshelve(); else return;
  e.preventDefault(); render(); const l = document.getElementById("cm-list"); if (l) { l.focus({ preventScroll: true }); const o = document.getElementById("cmo-" + X.cm.sel); if (o) o.scrollIntoView({ block: "nearest" }); }
});

let ptHold = null;
document.addEventListener("pointerdown", (e) => {
  const b = e.target.closest("[data-holdpt]"); if (!b || X.pt.sos) return;
  const t0 = Date.now(), fill = b.querySelector(".fill");
  ptHold = setInterval(() => { const p = Math.min(1, (Date.now() - t0) / 2000); fill.style.width = p * 100 + "%"; if (p >= 1) { clearInterval(ptHold); ptHold = null; X.pt.sos = Date.now(); audit("Tunde (patrol)", "Called for help", "Patrol 1"); toast("Help call sent. Command has a priority 1 alarm with your last checkpoint."); render(); } }, 50);
});
const ptStop = () => { if (ptHold) { clearInterval(ptHold); ptHold = null; const f = document.querySelector("[data-holdpt] .fill"); if (f) f.style.width = "0"; } };
document.addEventListener("pointerup", ptStop); document.addEventListener("pointercancel", ptStop);
setInterval(() => { const c = document.querySelector("[data-clock]"); if (c) c.textContent = fmtS(Date.now()); }, 1000);

/* ================= Light and Dark Defaults per Surface ================= */
const curLight = () => typeof S === "undefined" ? false : S.route === "command" ? X.cmTheme === "light" : S.route === "patrolapp" ? X.ptTheme === "light" : S.route === "terminal" ? gateLight() : S.theme !== "dark";
X.ph = sysDark() ? "dark" : "light"; X.ptTheme = sysDark() ? "dark" : "light"; X.cmTheme = "dark"; X.gateMode = "auto";
function gateLight() { if (X.gateMode !== "auto") return X.gateMode === "light"; const m = ((nowMin() % 1440) + 1440) % 1440; return m >= 390 && m < 1110; }
function gateModeCtl() {
  const auto = X.gateMode === "auto", lt = gateLight();
  return `<div class="tabs2 gmode" role="group" aria-label="Screen brightness">${[["auto", "Auto"], ["light", "Light"], ["dark", "Dark"]].map(([k, t]) => `<button data-act="gatemode" data-v="${k}" aria-pressed="${X.gateMode === k}">${t}</button>`).join("")}</div>${auto ? `<span class="gnote">${lt ? "Daylight · dark at 6:30 pm" : "Night · light at 6:30 am"}</span>` : ""}`;
}
Object.assign(ACT3, {
  phtheme(el) { X.ph = el.dataset.v; },
  pttheme(el) { X.ptTheme = el.dataset.v; },
  cmtheme() { X.cmTheme = X.cmTheme === "dark" ? "light" : "dark"; },
  gatemode(el) { X.gateMode = el.dataset.v; },
});
