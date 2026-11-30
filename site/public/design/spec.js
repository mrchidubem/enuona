/* Enuona Product Design Specification 2.0: data, renderers and the working Command alarm queue. */
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const T = window.ENU_TOKENS;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const css = (v, el = document.documentElement) => getComputedStyle(el).getPropertyValue(v).trim();
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };

/* ================= icons: 1.75 stroke on a 24 grid ================= */
const P = {
  gate: "M5 21V4M5 7h15v4H5M10 7v4M15 7v4", pass: "M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4zM14 6v12", alarm: "M7 18v-6a5 5 0 0 1 10 0v6M5 18h14v3H5zM12 3v2",
  patrol: "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 15V9a3 3 0 0 1 3-3h7M18 9v6a3 3 0 0 1-3 3H8", house: "M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1z",
  people: "M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 20v-1a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8", person: "M20 21v-1a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5v1M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  power: "M13 2L4 14h7l-1 8 9-12h-7z", money: "M3 7h18v13H3zM3 7l2-3h14l2 3M16 13.5h2", vote: "M4 13h16v7H4zM8 13l1-9h6l1 9M10 8l1.5 1.5L14 7", notice: "M4 6h16v10H8l-4 4z",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z", audit: "M6 3h12v18H6zM9 7h6M9 11h6M9 15h4", camera: "M3 8h4l2-3h6l2 3h4v11H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  offline: "M3 3l18 18M8.5 16.4a5 5 0 0 1 7 0M12 20h.01M5 12.5a10 10 0 0 1 4.4-2.5M2 8.8a15 15 0 0 1 4.2-2.6M14 8.2a10 10 0 0 1 5 4.3M17.5 4.8A15 15 0 0 1 22 8.8",
  phone: "M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z", search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3",
  plus: "M12 5v14M5 12h14", back: "M15 18l-6-6 6-6", chev: "M9 6l6 6-6 6", down: "M6 9l6 6 6-6", arrow: "M19 12H5M11 18l-6-6 6-6", check: "M5 12.5l4.5 4.5L19 7", x: "M6 6l12 12M18 6L6 18",
  grid4: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", map: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14", list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
  chart: "M5 20V11M11 20V5M17 20v-6M3 20h18", sliders: "M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4", key: "M14.5 3a6.5 6.5 0 1 1-5.6 9.8L3 18.7V21h3v-2h2v-2h2l1.2-1.2A6.5 6.5 0 0 1 14.5 3zM16.5 7.5h.01",
  lock: "M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3", bell: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4", filter: "M3 5h18l-7 8v6l-4 2v-8z", download: "M12 4v12M7 11l5 5 5-5M4 20h16",
  upload: "M12 20V8M7 13l5-5 5 5M4 4h16", more: "M12 5h.01M12 12h.01M12 19h.01", chat: "M4 5h16v11H9l-5 4z", nfc: "M6 8.5a6 6 0 0 1 0 7M9.5 6a10 10 0 0 1 0 12M13 3.5a14 14 0 0 1 0 17",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2", info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01", warning: "M12 4l9 16H3zM12 10v4M12 17h.01",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18", columns: "M4 5h16v14H4zM9.5 5v14M14.5 5v14", density: "M4 6h16M4 10h16M4 14h16M4 18h16",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1.5v2M12 20.5v2M4.6 4.6L6 6M18 18l1.4 1.4M1.5 12h2M20.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4", moon: "M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6", doc: "M6 3h9l4 4v14H6zM14 3v5h5", layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5", mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  userplus: "M15 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M16 11h6", send: "M21 3L10 14M21 3l-7 18-4-7-7-4z",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", pause: "M8 5v14M16 5v14", building: "M5 21V4h10v17M15 9h4v12M3 21h18M8 8h4M8 12h4M8 16h4",
  copy: "M8 8h12v12H8zM4 16V4h12", refresh: "M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4", headset: "M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3zM20 20a2 2 0 0 1-2 2h-4",
  min: "M5 12h14", max: "M6 6h12v12H6z", wallet: "M4 7h15a1 1 0 0 1 1 1v11H4zM4 7l12-3v3M16 13h2", sos: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v5M12 16h.01",
};
const ic = (n, s = 20, w = 1.75) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const SYS = {
  ios: `<svg width="70" height="12" viewBox="0 0 70 12" fill="currentColor" aria-hidden="true"><rect y="8" width="3" height="4" rx=".7"/><rect x="4.5" y="6" width="3" height="6" rx=".7"/><rect x="9" y="3.5" width="3" height="8.5" rx=".7"/><rect x="13.5" y="1" width="3" height="11" rx=".7"/><path d="M28.6 3.4a8.4 8.4 0 0 1 10.8 0l-1.3 1.4a6.5 6.5 0 0 0-8.2 0zM30.7 5.7a5.2 5.2 0 0 1 6.6 0l-1.3 1.4a3.3 3.3 0 0 0-4 0zM32.8 8a2 2 0 0 1 2.4 0L34 9.4z"/><rect x="45.5" y=".5" width="20" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".4"/><rect x="47" y="2" width="15" height="8" rx="1.8"/><path d="M67 4.2v3.6a1.9 1.9 0 0 0 0-3.6z" opacity=".4"/></svg>`,
  and: `<svg width="52" height="14" viewBox="0 0 52 14" fill="currentColor" aria-hidden="true"><path d="M1 5.2a10.6 10.6 0 0 1 14 0L8 13z"/><path d="M20 13L31 2v11z"/><rect x="40" y="2.5" width="7.5" height="11" rx="1.3"/><rect x="42.2" y=".8" width="3.1" height="2" rx=".5"/></svg>`,
  win: `<span style="display:flex"><span style="width:46px;height:48px;display:grid;place-items:center">${'<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M0 5h10" stroke="currentColor"/></svg>'}</span><span style="width:46px;height:48px;display:grid;place-items:center"><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><rect x=".5" y=".5" width="9" height="9" rx="1.5" fill="none" stroke="currentColor"/></svg></span><span style="width:46px;height:48px;display:grid;place-items:center"><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M0 0l10 10M10 0L0 10" stroke="currentColor"/></svg></span></span>`,
};

/* ================= brand: the doorway mark, the adire pattern, people ================= */
const mark = (s = 28, tile = "#2B3A67") => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" role="img" aria-label="Enuona"><rect width="24" height="24" rx="6.5" fill="${tile}"/><path d="M7.2 19V11.6a4.8 4.8 0 0 1 9.6 0V19" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="15.6" r="1.6" fill="#E07A4F"/></svg>`;
let pid = 0;
function adire(tone = "band") {
  const id = `ad${++pid}`, c = { band: ["#222E52", "#45559A", "#6474B0"], light: ["#EEF0F8", "#B9C2E2", "#8E9BCB"], pass: ["#2B3A67", "#45559A", "#E07A4F"] }[tone];
  return `<svg aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs><pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse">
    <path d="M11 33V20a9 9 0 0 1 18 0v13" fill="none" stroke="${c[1]}" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="27" r="2.2" fill="${c[2]}"/>
    <path d="M0 2h6M14 2h12M34 2h6" stroke="${c[1]}" stroke-width="1.2" stroke-dasharray="1.5 3" stroke-linecap="round"/></pattern>
    <pattern id="${id}b" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="translate(20 20)"><circle cx="20" cy="20" r="1.2" fill="${c[1]}"/></pattern></defs>
    <rect width="100%" height="100%" fill="${c[0]}"/><rect width="100%" height="100%" fill="url(#${id})"/><rect width="100%" height="100%" fill="url(#${id}b)"/></svg>`;
}
function face(name, size = 40, round = true) {
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const skin = ["#8D5524", "#6B3E26", "#A86B3C", "#C68642"][h % 4], top = ["#4A5A78", "#5B5068", "#4E6A5E", "#6E5A48"][(h >> 3) % 4], bg = ["#E9EBF2", "#EEEBE8", "#E9EEEB", "#EDEBF0"][(h >> 5) % 4];
  return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" role="img" aria-label="${esc(name)}" style="display:block;flex:none;border-radius:${round ? "50%" : "14px"}"><rect width="96" height="96" fill="${bg}"/><path d="M14 96c2-22 16-32 34-32s32 10 34 32z" fill="${top}"/><rect x="41" y="52" width="14" height="14" rx="5" fill="${skin}"/><ellipse cx="48" cy="40" rx="19" ry="21" fill="${skin}"/><path d="M27 34c0-13 9-20 21-20s21 7 21 20c-3-6-10-9-21-9s-18 3-21 9z" fill="#1B1410"/><circle cx="41" cy="42" r="1.8" fill="#1B1410"/><circle cx="55" cy="42" r="1.8" fill="#1B1410"/></svg>`;
}
function qr(seed = 482913, px = 104) {
  let s = seed; const r = () => (s = (s * 48271) % 2147483647) / 2147483647, n = 25, o = [];
  const fin = (x, y) => o.push(`<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if ((x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9)) continue; if (r() > .53) o.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`); }
  fin(0, 0); fin(n - 7, 0); fin(0, n - 7);
  return `<svg width="${px}" height="${px}" viewBox="0 0 25 25" shape-rendering="crispEdges" fill="#1C1C1E" role="img" aria-label="QR code for pass ${seed}">${o.join("")}</svg>`;
}

/* alarm priority glyph: colour + shape + number, never colour alone (COL-03, ALM-01) */
const PRIO = { 1: "Life safety", 2: "Security breach", 3: "Procedure", 4: "Equipment" };
function prio(n, s = 24, blink = false) {
  const c = `var(--p${n})`, h = s / 2;
  const shape = { 1: `<polygon points="${h},.8 ${s - .8},${h} ${h},${s - .8} .8,${h}" fill="${c}"/>`, 2: `<polygon points="${h},1 ${s - 1},${s - 2} 1,${s - 2}" fill="${c}"/>`, 3: `<rect x="2" y="2" width="${s - 4}" height="${s - 4}" rx="2" fill="${c}"/>`, 4: `<circle cx="${h}" cy="${h}" r="${h - 1.5}" fill="${c}"/>` }[n];
  const ty = n === 2 ? s * .74 : h + s * .17;
  return `<span class="prio${blink ? " blink" : ""}" role="img" aria-label="Priority ${n}, ${PRIO[n].toLowerCase()}${blink ? ", unacknowledged" : ""}"><svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-hidden="true">${shape}<text x="${h}" y="${ty}" text-anchor="middle" font-size="${s * .46}" font-weight="700" font-family="Geist, sans-serif" fill="var(--surface)">${n}</text></svg></span>`;
}

/* ================= the estate, isometric: the product's signature graphic ================= */
const STREETS = [["RC", "Rose Close", 110, 14], ["PA", "Palm Avenue", 230, 14], ["IS", "Iroko Street", 350, 10], ["BC", "Baobab Crescent", 470, 8]];
function houseAt(id) { const [c, i] = id.split("-"); const st = STREETS.find((s) => s[0] === c); const n = +i, top = n % 2 === 1, k = Math.floor((n - 1) / 2); return { x: 176 + k * 62, y: top ? st[2] - 48 : st[2] + 18 }; }
function iso({ mode = "auto", crop = null, at = "IS-7", select = "RC-14", alarms = { "IS-7": "alarm" }, patrol = null } = {}) {
  if (mode === "auto") mode = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const PAL = {
    light: { ground: "#EFEFEC", slab: "#DDDDD8", road: "#FFFFFF", roof: "#FFFFFF", tree: "#B7C4BB", label: "#6B6B66", sel: "#2B3A67", alarm: "#C2552D", p1: "#C0392B", p2: "#A84D0C", p3: "#9A5B00", mover: "#2B3A67" },
    dark: { ground: "#1D1D20", slab: "#141416", road: "#26262A", roof: "#3A3A3F", tree: "#3F4A44", label: "#9A9A94", sel: "#8E9BCB", alarm: "#E07A4F", p1: "#F0605D", p2: "#F08A3E", p3: "#E6B450", mover: "#ECECEE" },
    hmi: { ground: "#232428", slab: "#18191C", road: "#2F3035", roof: "#3D3E44", tree: "#34363B", label: "#A6A7AD", sel: "#8E9BCB", alarm: "#E07A4F", p1: "#F0605D", p2: "#F08A3E", p3: "#E6B450", mover: "#ECECEE" },
  }[mode];
  const kx = .606, ky = .35, pr = (x, y, z = 0) => [(x - y) * kx, (x + y) * ky - z], pts = (a) => a.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
  const sh = (hex, f) => { const n = parseInt(hex.slice(1), 16); return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(Math.min(255, v * f)).toString(16).padStart(2, "0")).join(""); };
  const poly = (a, f, e = "") => `<polygon points="${pts(a)}" fill="${f}" ${e}/>`;
  const box = (x, y, w, d, h, top, e = "") => poly([pr(x, y + d), pr(x + w, y + d), pr(x + w, y + d, h), pr(x, y + d, h)], sh(top, .9)) + poly([pr(x + w, y), pr(x + w, y + d), pr(x + w, y + d, h), pr(x + w, y, h)], sh(top, .8)) + poly([pr(x, y, h), pr(x + w, y, h), pr(x + w, y + d, h), pr(x, y + d, h)], top, e);
  const lift = (p, d) => [p[0], p[1] + d];
  let g = poly([pr(16, 544), pr(944, 544), lift(pr(944, 544), 16), lift(pr(16, 544), 16)], PAL.slab) + poly([pr(944, 26), pr(944, 544), lift(pr(944, 544), 16), lift(pr(944, 26), 16)], sh(PAL.slab, .9)) + poly([pr(16, 26), pr(944, 26), pr(944, 544), pr(16, 544)], PAL.ground);
  const road = (x, y, w, d) => poly([pr(x, y), pr(x + w, y), pr(x + w, y + d), pr(x, y + d)], PAL.road);
  g += road(106, 40, 24, 504); for (const [c, , y] of STREETS) g += road(118, y - 12, (c === "PA" ? 944 : 600) - 118, 24);
  const items = [];
  for (let x = 170; x <= 600; x += 60) { const [tx, ty] = pr(x, 38, 9); items.push({ d: x + 38, h: `<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="5" fill="${PAL.tree}"/>` }); }
  items.push({ d: 1180, h: box(660, 300, 250, 210, 24, sh(PAL.roof, .97)) }, { d: 1010, h: box(690, 70, 200, 120, 30, sh(PAL.roof, .97)) });
  for (const [c, , , n] of STREETS) for (let i = 1; i <= n; i++) {
    const id = `${c}-${i}`, { x, y } = houseAt(id), a = alarms[id], col = a ? PAL[a] : id === select ? PAL.sel : PAL.roof;
    items.push({ d: x + y, h: box(x, y, 44, 30, 18, col, `stroke="${sh(col, .82)}" stroke-width=".5"`) });
  }
  // gate posts with barrier arms
  const gate = (x, y, label) => { const [a, b] = pr(x, y, 0), [c2, d2] = pr(x, y, 22), [e, f] = pr(x + 26, y, 18); return { d: x + y + 900, h: `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c2.toFixed(1)}" y2="${d2.toFixed(1)}" stroke="${PAL.label}" stroke-width="3"/><line x1="${c2.toFixed(1)}" y1="${(d2 + 4).toFixed(1)}" x2="${e.toFixed(1)}" y2="${(f + 4).toFixed(1)}" stroke="${PAL.label}" stroke-width="2.4" stroke-dasharray="4 3"/><text x="${(a - 8).toFixed(1)}" y="${(b + 16).toFixed(1)}" font-size="10" font-weight="600" fill="${PAL.label}" font-family="Geist, sans-serif" text-anchor="end">${label}</text>` }; };
  items.push(gate(106, 540, "Gate A"), gate(930, 218, "Gate B"));
  items.sort((p, q) => p.d - q.d); g += items.map((i) => i.h).join("");
  for (const [id, a] of Object.entries(alarms)) { const { x, y } = houseAt(id), [ax, ay] = pr(x + 22, y + 15); g += `<ellipse cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" rx="36" ry="20" fill="none" stroke="${PAL[a]}" stroke-width="2" opacity=".6"/>`; }
  if (patrol) { const [px, py] = pr(patrol[0], patrol[1], 6); g += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="7" fill="${PAL.mover}" stroke="${PAL.ground}" stroke-width="2.5"/><text x="${(px + 11).toFixed(1)}" y="${(py + 4).toFixed(1)}" font-size="10.5" font-weight="600" fill="${PAL.label}" font-family="Geist, sans-serif">Patrol 1</text>`; }
  for (const [, name, y] of STREETS) { const [lx, ly] = pr(140, y + 3); g += `<text transform="translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(30)" font-size="8" font-weight="600" letter-spacing=".08em" fill="${PAL.label}" font-family="Geist, sans-serif">${name.toUpperCase()}</text>`; }
  let vb = "-338 -20 912 590";
  if (crop) { const { x, y } = houseAt(at), [cx, cy] = pr(x + 22, y + 15, 10); vb = `${(cx - crop[0] / 2).toFixed(0)} ${(cy - crop[1] / 2).toFixed(0)} ${crop[0]} ${crop[1]}`; }
  return `<svg viewBox="${vb}" style="display:block;width:100%;height:auto" role="img" aria-label="Isometric plan of Palmgrove Estate${Object.keys(alarms).length ? ", with " + Object.keys(alarms).join(" and ") + " highlighted" : ""}">${g}</svg>`;
}

/* ================= the estate as a site plan, as in the prototype ================= */
const PLANPAL = {
  light: { ground: "#F2F1EC", dots: "#E2E0D8", wall: "#D6D4CB", green: "#E5ECE1", tree: "#C9D7C4", road: "#FFFFFF", edge: "#E0DED6", center: "#E6E4DC", label: "#7C796F", plot: "#FFFFFF", line: "#D3D1C8", num: "#57564F", amen: "#ECEBE6", hatch: "#DDDBD2", amenText: "#6E6B62", pool: "#DCEAF0", poolLine: "#B6D1DB", sel: "#2B3A67", aFill: "#F7D9D4", aLine: "#C0392B", aNum: "#8F2A20", gate: "#3F3E39", route: "#A19E94", cp: "#3F3E39", late: "#C0392B", ok: "#1E7F5C", tint: ["#E2EFE8", "#A7CBB7"], patrol: "#18181B", compass: "#FFFFFF" },
  dark: { ground: "#17181B", dots: "#222327", wall: "#2C2D32", green: "#1A211D", tree: "#27322B", road: "#222327", edge: "#2C2D32", center: "#303137", label: "#8B8C93", plot: "#1F2024", line: "#34353B", num: "#A6A7AD", amen: "#1C1D21", hatch: "#26272C", amenText: "#9A9BA2", pool: "#162329", poolLine: "#24414B", sel: "#8E9BCB", aFill: "#3A1D1B", aLine: "#F0605D", aNum: "#F4A39C", gate: "#C9CACF", route: "#5E5F66", cp: "#B9BAC0", late: "#F0605D", ok: "#4FB389", tint: ["#1B2A23", "#2E4D3F"], patrol: "#ECECEE", compass: "#1F2024" },
};
const INSIDE = new Set(["RC-4", "RC-6", "RC-9", "RC-13", "PA-5", "PA-8", "PA-14", "IS-1", "IS-5", "IS-8", "BC-2", "BC-6"]);
const ROUTE = [[118, 520], [118, 110], [560, 110], [560, 230], [930, 230], [560, 230], [118, 230], [118, 350], [450, 350], [450, 470], [118, 470], [118, 520]];
const CPS = [[118, 520, 0], [560, 110, 0], [760, 230, 0], [930, 230, 0], [450, 350, 0], [450, 470, 1]];
let plSeq = 0;
function plan({ mode = "auto", crop = null, at = "IS-7", select = "RC-14", alarms = { "IS-7": 1 }, patrol = null, safety = false, inside = true } = {}) {
  if (mode === "auto") mode = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const C = PLANPAL[mode === "light" ? "light" : "dark"], u = "sp" + ++plSeq, F = (n) => (+n).toFixed(1);
  const R = (x, y, w, h, r, fill, e = "") => `<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" rx="${r}" fill="${fill}" ${e}/>`;
  const T = (x, y, t, s, fill, e = "") => `<text x="${F(x)}" y="${F(y)}" font-size="${s}" fill="${fill}" font-family="Geist, sans-serif" ${e}>${t}</text>`;
  const end = (c, n) => (c === "PA" ? 944 : 176 + Math.floor((n - 1) / 2) * 62 + 44 + 34);
  let g = `<defs><pattern id="${u}d" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r=".9" fill="${C.dots}"/></pattern><pattern id="${u}h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v7" stroke="${C.hatch}" stroke-width="2.2"/></pattern></defs>`;
  g += R(16, 26, 928, 518, 16, C.ground, `stroke="${C.wall}" stroke-width="1.5"`) + R(16, 26, 928, 518, 16, `url(#${u}d)`);
  for (const [x, y, w, h] of [[146, 31, 480, 20], [146, 520, 480, 19], [23, 58, 70, 446], [650, 250, 288, 38], [650, 522, 288, 17], [919, 294, 20, 224]]) g += R(x, y, w, h, 9, C.green);
  const trees = []; for (let x = 160; x <= 610; x += 50) trees.push([x, 41], [x + 8, 529]); for (let y = 70; y <= 520; y += 64) trees.push([58, y]); for (let x = 680; x <= 910; x += 60) trees.push([x, 269], [x + 12, 530]); for (let y = 310; y <= 520; y += 70) trees.push([929, y]);
  g += trees.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="${C.tree}"/>`).join("");
  const roads = [[106, 40, 24, 506], ...STREETS.map(([c, , y, n]) => [118, y - 12, end(c, n) - 118, 24])];
  g += roads.map(([x, y, w, h]) => R(x - 1, y - 1, w + 2, h + 2, 4, C.edge)).join("") + roads.map(([x, y, w, h]) => R(x, y, w, h, 3, C.road)).join("");
  g += `<line x1="118" y1="56" x2="118" y2="530" stroke="${C.center}" stroke-width="1.2" stroke-dasharray="6 6"/>`;
  for (const [c, name, y, n] of STREETS) g += `<line x1="${c === "BC" ? 296 : 276}" y1="${y}" x2="${(c === "PA" ? 930 : end(c, n)) - 8}" y2="${y}" stroke="${C.center}" stroke-width="1.2" stroke-dasharray="6 6"/>` + (crop ? "" : T(144, y + 4, name.toUpperCase(), 10.5, C.label, 'font-weight="700" letter-spacing="1.4"'));
  g += R(690, 70, 200, 120, 8, C.amen, `stroke="${C.line}"`) + R(690, 70, 200, 120, 8, `url(#${u}h)`) + R(726, 118, 128, 24, 6, C.amen) + T(790, 135, "Water treatment", 12.5, C.amenText, 'text-anchor="middle" font-weight="600"');
  g += R(660, 300, 250, 214, 12, C.green) + R(672, 312, 226, 92, 7, C.amen, `stroke="${C.line}"`) + T(785, 362.5, "Clubhouse", 13, C.amenText, 'text-anchor="middle" font-weight="600"') + R(712, 424, 146, 66, 14, C.pool, `stroke="${C.poolLine}"`) + T(785, 461.5, "Pool", 12.5, C.amenText, 'text-anchor="middle" font-weight="600"');
  for (const [c, , , n] of STREETS) for (let i = 1; i <= n; i++) {
    const id = `${c}-${i}`, { x, y } = houseAt(id), top = i % 2 === 1, a = alarms[id], sel = id === select, tin = inside && INSIDE.has(id);
    const fill = a ? C.aFill : tin ? C.tint[0] : C.plot, line = a ? C.aLine : tin ? C.tint[1] : C.line;
    g += R(x, y, 44, 30, 5, fill, `stroke="${sel ? C.sel : line}" stroke-width="${sel ? 2.4 : a ? 1.6 : 1}"`) + R(x + 17, top ? y + 28.5 : y - 1.5, 10, 3, 1.5, sel ? C.sel : line) + T(x + 22, y + 19.5, i, 12, a ? C.aNum : C.num, 'text-anchor="middle" font-weight="500" font-family="Geist Mono, monospace"');
  }
  g += R(103, 538, 30, 12, 0, C.road) + `<line x1="106" y1="541" x2="130" y2="541" stroke="${C.gate}" stroke-width="3" stroke-linecap="round"/><circle cx="143" cy="533" r="3.6" fill="${C.ok}"/>` + T(151, 537.5, "Gate A", 12, C.label, 'font-weight="700"');
  g += R(936, 215, 14, 30, 0, C.road) + `<line x1="940" y1="218" x2="940" y2="242" stroke="${C.gate}" stroke-width="3" stroke-linecap="round"/><circle cx="882" cy="207.5" r="3.6" fill="${C.ok}"/>` + T(932, 212, "Gate B", 12, C.label, 'text-anchor="end" font-weight="700"');
  if (safety) { g += `<polyline points="${ROUTE.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${C.route}" stroke-width="1.6" stroke-dasharray="5 5"/>`; for (const [x, y, late] of CPS) g += `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" transform="rotate(45 ${x} ${y})" fill="${late ? C.late : C.cp}" stroke="${C.ground}" stroke-width="2"/>`; }
  for (const id of Object.keys(alarms)) { const { x, y } = houseAt(id); g += `<circle cx="${x + 22}" cy="${y + 15}" r="31" fill="none" stroke="${C.aLine}" stroke-width="1.6" opacity=".55"/><circle cx="${x + 22}" cy="${y + 15}" r="43" fill="none" stroke="${C.aLine}" stroke-width="1" opacity=".22"/>`; }
  if (patrol) g += `<circle cx="${patrol[0]}" cy="${patrol[1]}" r="10" fill="${C.patrol}" opacity=".16"/><circle cx="${patrol[0]}" cy="${patrol[1]}" r="5.5" fill="${C.patrol}" stroke="${C.ground}" stroke-width="1.8"/>`;
  if (!crop) g += `<g transform="translate(912 58)"><circle r="14" fill="${C.compass}" stroke="${C.wall}"/><path d="M0 -9L4.5 3.5L0 1L-4.5 3.5Z" fill="${C.num}"/>${T(0, 12.5, "N", 7.5, C.label, 'text-anchor="middle" font-weight="700"')}</g><g transform="translate(766 530)"><path d="M0 -3v6M0 0h120M120 -3v6M60 -2v4" stroke="${C.label}" stroke-width="1.2" fill="none"/>${T(126, 4, "40 m", 10.5, C.label, 'font-weight="600"')}</g>`;
  let vb = "8 18 944 534";
  if (crop) { const { x, y } = houseAt(at); vb = `${x + 22 - crop[0] / 2} ${y + 15 - crop[1] / 2} ${crop[0]} ${crop[1]}`; }
  return `<svg viewBox="${vb}" style="display:block;width:100%;height:auto" role="img" aria-label="Site plan of Palmgrove Estate${Object.keys(alarms).length ? ", open alarm at " + Object.keys(alarms).join(" and ") : ""}">${g}</svg>`;
}
const ISO = {
  spec: () => plan({}), admin: () => plan({ patrol: [300, 350] }), incident: () => plan({ crop: [380, 250], patrol: [300, 350], safety: true }),
  phone: () => plan({ mode: "light", crop: [330, 170], alarms: { "RC-14": 1 }, at: "RC-14", select: "", inside: false }), cmd: () => plan({ mode: "dark", alarms: { "IS-7": 1, "RC-14": 1 }, select: "", patrol: [300, 350], safety: true, inside: false }),
  states: () => plan({ alarms: {}, select: "", inside: false }),
};
function cam(kind) {
  const road = kind === "gate"
    ? `<polygon points="70,180 250,180 178,70 142,70" fill="#2a2b2f"/><path d="M160 178V74" stroke="#55565c" stroke-width="2" stroke-dasharray="10 9"/><rect x="40" y="96" width="9" height="70" fill="#4a4b52"/><rect x="45" y="98" width="128" height="6" fill="#8b8c93"/><path d="M60 98h12M90 98h12M120 98h12M150 98h12" stroke="#2a2b2f" stroke-width="6"/><rect x="186" y="118" width="64" height="34" rx="8" fill="#3b3c42"/><rect x="194" y="108" width="44" height="16" rx="5" fill="#4a4b52"/><rect x="190" y="146" width="12" height="8" rx="3" fill="#1f2024"/><rect x="234" y="146" width="12" height="8" rx="3" fill="#1f2024"/><rect x="208" y="134" width="20" height="6" fill="#b9bac0"/>`
    : `<polygon points="20,180 300,180 176,78 144,78" fill="#2a2b2f"/><path d="M160 178V80" stroke="#55565c" stroke-width="2" stroke-dasharray="8 8"/><path d="M0 120l60-30v90H0zM320 120l-60-30v90h60z" fill="#33343a"/><path d="M60 90l30-14v50l-30 10zM260 90l-30-14v50l30 10z" fill="#3d3e44"/><circle cx="160" cy="122" r="7" fill="#8b8c93"/><path d="M153 131h14l2 18h-18z" fill="#6b6c73"/>`;
  return `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sky${kind}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1b1c20"/><stop offset="1" stop-color="#121316"/></linearGradient></defs><rect width="320" height="180" fill="url(#sky${kind})"/>${road}<rect width="320" height="180" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="8"/></svg>`;
}

/* ================= data: the scorecard ================= */
const CATS = ["Structure", "Platform", "Design system", "Accessibility", "Alarm operations", "Identity and security", "Privacy (NDPA)", "Reach and resilience", "Content and language", "Quality and governance"];
const ST = { 0: ["Missing", "var(--line-2)"], 1: ["Partial", "var(--warn)"], 2: ["Specified", "var(--brand)"], 3: ["Verified", "var(--ok)"], E: ["Needs build or audit", "var(--faint)"] };
const CRIT = [
  ["ST-1", 0, "A surface for each job: control room, office, gate, patrol, household, visitor", "Enuona architecture", 1, 3, "3.1, prototype"],
  ["ST-2", 0, "Navigation grouped by job on every surface", "ISO 9241-110, suitability for the task", 2, 2, "3.4"],
  ["ST-3", 0, "Every journey drawn end to end before screens", "ISO 9241-210, human-centred design", 2, 2, "4"],
  ["ST-4", 0, "Roles and permissions defined (RBAC), least privilege", "Enterprise readiness checklist", 0, 3, "3.3, prototype"],
  ["ST-5", 0, "Many estates under one security company (multi-tenant)", "Enterprise readiness checklist", 1, 2, "3.2, 9.1"],
  ["PL-1", 1, "Windows app follows Fluent: custom title bar, Mica, navigation in the title bar", "Microsoft Learn, title bar design", 0, 2, "9.1"],
  ["PL-2", 1, "iOS follows the HIG: tab bar, large titles, 44 pt targets", "Apple Human Interface Guidelines", 2, 3, "9.5"],
  ["PL-3", 1, "Android follows Material 3: navigation bar, top app bar, FAB, 48 dp", "Material Design 3", 2, 3, "9.6"],
  ["PL-4", 1, "Gate tablet runs in lock task (kiosk) mode with 56 dp targets", "Android Enterprise, lock task mode", 1, 3, "9.3"],
  ["PL-5", 1, "Web adapts across window size classes; reflows at 320 px", "Material 3 window classes; WCAG 1.4.10", 1, 3, "6.4"],
  ["DS-1", 2, "Three token tiers: primitive, semantic, component", "Design token practice", 1, 2, "6.1"],
  ["DS-2", 2, "Tokens published in the W3C DTCG 2025.10 format", "DTCG Format Module 2025.10", 0, 3, "6.1"],
  ["DS-3", 2, "Light and dark generated from one source", "DTCG Format Module 2025.10", 2, 3, "6.2"],
  ["DS-4", 2, "A type ramp for each platform", "Fluent 2, Apple HIG, Material 3", 1, 2, "6.3"],
  ["DS-5", 2, "Spacing, grids and breakpoints", "Material 3 layout", 2, 2, "6.4"],
  ["DS-6", 2, "Every component specified with all of its states", "Design system practice", 1, 2, "7"],
  ["DS-7", 2, "Patterns for tables, forms, empty, loading, error, offline, no access", "Design system practice", 0, 2, "8"],
  ["DS-8", 2, "Versioning, contribution and change log", "Design system governance", 0, 2, "10"],
  ["AC-1", 3, "Text contrast 4.5:1, large text 3:1, measured on every page", "WCAG 2.2 SC 1.4.3", 3, 3, "6.2"],
  ["AC-2", 3, "Colour is never the only cue", "WCAG 2.2 SC 1.4.1", 2, 3, "8.1"],
  ["AC-3", 3, "Targets at least 24 × 24 CSS px; platform minimums on phones and tablets", "WCAG 2.2 SC 2.5.8", 1, 3, "9"],
  ["AC-4", 3, "Everything works by keyboard; focus visible and never hidden", "WCAG 2.2 SC 2.1.1, 2.4.7, 2.4.11", 1, 3, "9.1"],
  ["AC-5", 3, "Sign-in without puzzles or memory tests; passkeys supported", "WCAG 2.2 SC 3.3.8", 0, 2, "9.2"],
  ["AC-6", 3, "Reduced motion respected everywhere", "WCAG 2.2 SC 2.3.3; platform settings", 2, 3, "6.5"],
  ["AC-7", 3, "Every control and image has an accessible name", "WCAG 2.2 SC 1.1.1, 4.1.2", 1, 2, "7"],
  ["AL-1", 4, "At most four alarm priorities, coded by colour, shape, number and word", "EEMUA 191; ANSI/ISA-18.2", 0, 3, "8.1"],
  ["AL-2", 4, "ISA-18.2 alarm states; unacknowledged alarms look different", "ANSI/ISA-18.2; IEC 62682", 0, 3, "8.1, 9.1"],
  ["AL-3", 4, "A written response procedure beside every alarm", "ISA-18.2 alarm response; operator ticket practice", 0, 3, "9.1"],
  ["AL-4", 4, "Live alarm rate against the 1 per 10 minutes target", "EEMUA 191", 0, 3, "9.1, prototype"],
  ["AL-5", 4, "Shelving only for P3 and P4, with a reason and a time limit", "ANSI/ISA-18.2 shelving", 0, 3, "9.1"],
  ["AL-6", 4, "One owner per alarm: claim, release, audit", "Verkada Command, Operator View", 1, 3, "9.1"],
  ["AL-7", 4, "Escalation ladder that keeps calling until a person answers", "Enuona", 3, 3, "Prototype"],
  ["SE-1", 5, "Staff sign in through the customer's identity provider (SAML 2.0 or OIDC)", "Enterprise readiness checklist", 0, 2, "9.2"],
  ["SE-2", 5, "SCIM 2.0 provisioning and removal", "Enterprise readiness checklist", 0, 2, "9.2"],
  ["SE-3", 5, "Multi-factor sign-in enforced; passkeys first", "Enterprise readiness checklist", 0, 2, "9.2"],
  ["SE-4", 5, "Second approver for role changes and exports (four-eyes)", "Enterprise readiness checklist", 0, 3, "3.3, prototype"],
  ["SE-5", 5, "Append-only, hash-chained, exportable audit log", "Enterprise readiness checklist", 3, 3, "Prototype"],
  ["SE-6", 5, "Independent assurance: ISO/IEC 27001 certificate or SOC 2 report", "Enterprise buyers", 0, "E", "After build"],
  ["SE-7", 5, "Penetration test before launch", "Enterprise buyers", 0, "E", "After build"],
  ["PR-1", 6, "Guards see a visitor's name and house, never a resident's phone or ID number", "NDPA 2023, data minimisation", 2, 3, "Prototype"],
  ["PR-2", 6, "Consent records and data requests handled inside the product", "NDPA 2023, data subject rights", 2, 3, "Prototype"],
  ["PR-3", 6, "Retention period per data type, with automatic expiry", "NDPA 2023, storage limitation", 2, 2, "9.2"],
  ["PR-4", 6, "Breach workflow: NDPC told within 72 hours; people told at once if the risk is high", "NDPA 2023 s.40; GAID 2025", 0, 2, "8.5"],
  ["PR-5", 6, "Named Data Protection Officer contact", "NDPA 2023; GAID 2025", 0, 2, "9.2"],
  ["PR-6", 6, "Data protection impact assessment filed", "NDPA 2023; GAID 2025", 0, "E", "Before launch"],
  ["RE-1", 7, "Gate verifies signed passes with no internet", "Enuona", 3, 3, "Prototype"],
  ["RE-2", 7, "USSD and SMS for phones without data", "Enuona", 3, 3, "Prototype"],
  ["RE-3", 7, "WhatsApp channel for passes and power", "Enuona", 3, 3, "Prototype"],
  ["RE-4", 7, "Page weight budget for each surface", "Web performance practice", 1, 2, "10"],
  ["RE-5", 7, "Power-aware: prepaid meters and generator sharing", "Enuona", 3, 3, "Prototype"],
  ["CN-1", 8, "Voice and tone rules", "Content design practice", 1, 2, "6.8"],
  ["CN-2", 8, "One word for each thing: a glossary", "Content design practice", 0, 2, "Appendix B"],
  ["CN-3", 8, "Nigerian formats for money, dates, phones and plates", "Unicode CLDR, en-NG", 2, 2, "6.8"],
  ["CN-4", 8, "Strings externalised, pseudo-localised and planned per language", "Internationalisation practice", 0, 2, "6.8"],
  ["QA-1", 9, "A design definition of done", "Design operations practice", 0, 2, "10"],
  ["QA-2", 9, "Usability targets: time to admit, P1 acknowledge, SUS", "ISO 9241-11", 0, 2, "10"],
  ["QA-3", 9, "Research plan with real guards, residents and operators", "ISO 9241-210", 0, 2, "10"],
  ["QA-4", 9, "Usability tests run with real users", "ISO 9241-210", 0, "E", "Next phase"],
  ["QA-5", 9, "Accessibility Conformance Report (VPAT)", "ITI VPAT 2.5; EN 301 549", 0, "E", "After build"],
];
function scores() {
  const design = CRIT.filter((c) => c[5] !== "E"), pct = (k) => Math.round(design.reduce((a, c) => a + c[k], 0) / (design.length * 3) * 100);
  return { n: CRIT.length, design: design.length, v1: pct(4), v2: pct(5), verified: CRIT.filter((c) => c[5] === 3).length, eng: CRIT.filter((c) => c[5] === "E").length, specified: design.filter((c) => c[5] >= 2).length };
}
function renderScore() {
  const s = scores();
  $$("[data-score]").forEach((el) => { el.textContent = s[el.dataset.score]; });
  $("#score-top").innerHTML = `<div><span>Design readiness, v1.0</span><b>${s.v1}%</b><small>Design system 1.0, 21 Nov</small></div><div><span>Design readiness, v2.0</span><b>${s.v2}%</b><small>${s.specified === s.design ? "All" : s.specified + " of"} ${s.design} specified, ${s.verified} verified</small></div><div><span>Verified by test</span><b>${s.verified}</b><small>Automated or in the prototype</small></div><div><span>Need build or audit</span><b>${s.eng}</b><small>Cannot be met by design alone</small></div>`;
  $("#score-cats").innerHTML = CATS.map((c, i) => { const rows = CRIT.filter((r) => r[1] === i && r[5] !== "E"), f = (k) => rows.reduce((a, r) => a + r[k], 0) / (rows.length * 3) * 100; return `<div class="cat-row"><span>${c}</span><span class="track" role="img" aria-label="${c}: version 1.0 ${Math.round(f(4))} percent, version 2.0 ${Math.round(f(5))} percent"><i class="v1" style="width:${f(4)}%"></i><i class="v2" style="width:${f(5)}%"></i></span><span class="tnum" style="text-align:right;color:var(--muted)">${Math.round(f(4))}% → <b style="color:var(--text)">${Math.round(f(5))}%</b></span></div>`; }).join("");
  const stTag = (v) => `<span class="st"><i style="background:${ST[v][1]}"></i>${ST[v][0]}</span>`;
  $("#score-table").innerHTML = `<table class="tbl"><thead><tr><th>ID</th><th>Criterion</th><th>Source</th><th>v1.0</th><th>v2.0</th><th>Where</th></tr></thead><tbody>${CATS.map((c, i) => `<tr class="grp"><td colspan="6" style="background:var(--sunk);font-size:11.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);padding:7px 12px">${c}</td></tr>` + CRIT.filter((r) => r[1] === i).map((r) => `<tr><td class="mono" style="font-size:12px">${r[0]}</td><td style="color:var(--text);font-weight:400">${r[2]}</td><td class="src">${r[3]}</td><td>${stTag(r[4])}</td><td>${stTag(r[5])}</td><td class="src">${r[6]}</td></tr>`).join("")).join("")}</tbody></table>`;
}

/* ================= data: roles and permissions ================= */
const ROLES = ["Operator", "Supervisor", "Gate guard", "Patrol guard", "Estate manager", "Finance", "Board", "Company admin", "Resident"];
const PERMS = [
  ["Security", [["See live alarms", "FFPPF--FP"], ["Acknowledge and claim alarms", "FF-------"], ["Shelve P3 and P4 alarms", "-F-------"], ["Let a visitor in", "-FF------"], ["Override a refused pass, with a reason", "-P-------"], ["Watch live cameras", "FFP-P--F-"], ["Export footage", "-4--4--4-"]]],
  ["Residents", [["See households", "PF--FP-FP"], ["See phone numbers", "PF--F---P"], ["See ID numbers (NIN)", "--------P"], ["Approve residents and domestic staff", "----F----"]]],
  ["Money", [["See dues and levies", "----FFPFP"], ["Record a payment", "-----F---"], ["Refund or write off", "----44---"], ["Board reports", "----FFFF-"]]],
  ["Administration", [["Manage roles", "-------4-"], ["Sign-in, SSO and MFA settings", "-------F-"], ["Read the audit log", "-F--FP-F-"], ["Export the audit log", "----4--4-"], ["Answer data requests (DPO)", "----F--FP"]]],
];
const PM = { F: '<span class="pm full" role="img" aria-label="Allowed"></span>', P: '<span class="pm part" role="img" aria-label="Own scope only"></span>', "-": '<span class="pm none" role="img" aria-label="Not allowed"></span>', 4: '<span class="pm4" title="Needs a second approver">2 people</span>' };
function renderRBAC() {
  $("#rbac").innerHTML = `<table class="tbl mx"><thead><tr><th>Permission</th>${ROLES.map((r) => `<th>${r}</th>`).join("")}</tr></thead><tbody>${PERMS.map(([g, rows]) => `<tr class="grp"><td colspan="${ROLES.length + 1}">${g}</td></tr>` + rows.map(([p, v]) => `<tr><td style="font-weight:400;color:var(--text)">${p}</td>${[...v].map((c) => `<td>${PM[c]}</td>`).join("")}</tr>`).join("")).join("")}</tbody></table>`;
}

/* ================= data: normative rules ================= */
const RULES = [
  ["STR-01", "MUST", "Structure", "Each person has one primary surface for their job. A surface never serves two roles' primary jobs.", "Enuona architecture"],
  ["STR-02", "MUST", "Structure", "Navigation is grouped by the job (Today, Security, Residents, Money, Community, Admin), never by feature or team.", "ISO 9241-110"],
  ["STR-03", "MUST", "Structure", "Each screen has one primary action and one visual hierarchy.", "Nielsen heuristic 8"],
  ["PLT-01", "MUST", "Platform", "Command uses a custom Windows title bar on Mica, with back and pane controls in the title bar, and keeps Snap Layouts and rounded corners.", "Microsoft Learn: title bar, Mica"],
  ["PLT-02", "MUST", "Platform", "iOS uses a tab bar for top-level places, large titles on scrolling screens, and targets of at least 44 × 44 pt.", "Apple HIG"],
  ["PLT-03", "MUST", "Platform", "Android uses a navigation bar for 3 to 5 places, a top app bar, and targets of at least 48 × 48 dp.", "Material Design 3"],
  ["PLT-04", "MUST", "Platform", "Gate tablets run in Android lock task mode, with targets of at least 56 dp and one decision per screen.", "Android Enterprise"],
  ["PLT-05", "SHOULD", "Platform", "Layouts change at window size classes: compact < 600, medium 600 to 839, expanded 840 to 1199, large 1200 to 1599, extra-large ≥ 1600.", "Material 3 window size classes"],
  ["COL-01", "MUST", "Colour", "Screens are neutral by default. Colour appears only for an action (indigo) or for a state that needs attention.", "ISA-101 high-performance HMI"],
  ["COL-02", "MUST", "Colour", "Text contrast is at least 4.5:1, large text 3:1, meaningful icons and control borders 3:1.", "WCAG 2.2 SC 1.4.3, 1.4.11"],
  ["COL-03", "MUST", "Colour", "Colour is never the only cue. Status pairs a dot with a word; alarm priority pairs colour, shape, number and word.", "WCAG 2.2 SC 1.4.1"],
  ["COL-04", "MUST", "Colour", "Indigo is never used for status. Laterite appears only in the mark and in illustration.", "Enuona"],
  ["COL-05", "MUST", "Colour", "Dark themes use graphite surfaces, never pure black, except where the platform expects it (iOS grouped backgrounds).", "Enuona; Apple HIG dark mode"],
  ["COL-06", "MUST", "Colour", "Every surface works in light and dark from the same tokens. Defaults: Admin, Patrol and the resident app follow the device; Command starts in night mode; the gate follows the time of day. People can always change it.", "Apple HIG dark mode; Material 3 dark theme"],
  ["TYP-01", "MUST", "Type", "Each platform uses its system face and ramp: Segoe UI Variable on Windows, SF Pro on iOS, Roboto on Android, Geist on the web.", "Fluent 2, Apple HIG, Material 3"],
  ["TYP-02", "MUST", "Type", "Codes, plates, money and times use tabular figures.", "Enuona"],
  ["TYP-03", "MUST", "Type", "Text scales to 200% on the web and to the largest Dynamic Type or font size on phones without loss.", "WCAG 2.2 SC 1.4.4; Apple HIG"],
  ["LAY-01", "MUST", "Layout", "Spacing uses the 4-point scale: 8 to 16 inside components, 24 to 64 between them.", "Enuona tokens"],
  ["LAY-02", "MUST", "Layout", "No page scrolls sideways at 320 CSS px. Wide tables and screens scroll inside their own frame.", "WCAG 2.2 SC 1.4.10"],
  ["MOT-01", "MUST", "Motion", "Nothing moves unless something changed. Only an unacknowledged alarm repeats, at 1 flash per second or slower.", "WCAG 2.2 SC 2.3.1; ISA-101"],
  ["MOT-02", "MUST", "Motion", "When reduced motion is on, movement becomes a static state.", "WCAG 2.2 SC 2.3.3; platform settings"],
  ["A11-01", "MUST", "Accessibility", "Pointer targets are at least 24 × 24 CSS px on the web, 44 pt on iOS, 48 dp on Android, 56 dp at the gate.", "WCAG 2.2 SC 2.5.8"],
  ["A11-02", "MUST", "Accessibility", "Every action works by keyboard; focus is always visible and never hidden by sticky bars.", "WCAG 2.2 SC 2.1.1, 2.4.7, 2.4.11"],
  ["A11-03", "MUST", "Accessibility", "Sign-in never needs a puzzle or a memory test. Passkeys and paste work.", "WCAG 2.2 SC 3.3.8"],
  ["A11-04", "MUST", "Accessibility", "Help sits in the same place on every screen of a surface.", "WCAG 2.2 SC 3.2.6"],
  ["A11-05", "MUST", "Accessibility", "Nothing already entered in a flow is asked for again.", "WCAG 2.2 SC 3.3.7"],
  ["A11-06", "MUST", "Accessibility", "Anything done by dragging has a single-pointer alternative; the map has pan and zoom buttons.", "WCAG 2.2 SC 2.5.7"],
  ["ALM-01", "MUST", "Alarms", "There are at most four priorities, coded by colour, shape, number and word.", "EEMUA 191; ANSI/ISA-18.2"],
  ["ALM-02", "MUST", "Alarms", "Alarms follow the ISA-18.2 states. Unacknowledged alarms blink their glyph and carry a marker; acknowledged alarms are steady.", "ANSI/ISA-18.2; IEC 62682"],
  ["ALM-03", "MUST", "Alarms", "Every alarm type has a written response procedure shown beside it, and each step is time-stamped when done.", "ISA-18.2 alarm response"],
  ["ALM-04", "SHOULD", "Alarms", "Average alarm rate per operator stays at or below 1 per 10 minutes, and at most 10 in the first 10 minutes of an upset. The rate is shown live.", "EEMUA 191"],
  ["ALM-05", "MUST", "Alarms", "Only P3 and P4 alarms can be shelved, with a reason, for at most 4 hours. They return by themselves.", "ANSI/ISA-18.2 shelving"],
  ["ALM-06", "MUST", "Alarms", "One operator owns an alarm at a time. Claims, releases and notes are audited.", "Verkada Operator View"],
  ["SEC-01", "MUST", "Security", "Staff sign in through the customer's identity provider (SAML 2.0 or OpenID Connect) with multi-factor enforced.", "Enterprise readiness"],
  ["SEC-02", "MUST", "Security", "People are added and removed through SCIM 2.0. Removal ends every session at once.", "Enterprise readiness"],
  ["SEC-03", "MUST", "Security", "Roles follow least privilege. Role changes and exports of footage or audit need a second approver.", "Enterprise readiness"],
  ["SEC-04", "MUST", "Security", "The audit log is append-only, hash-chained, exportable and can stream to the customer's SIEM.", "Enterprise readiness"],
  ["PRV-01", "MUST", "Privacy", "Guards see a visitor's name and the house, never a resident's phone number or ID number.", "NDPA 2023, data minimisation"],
  ["PRV-02", "MUST", "Privacy", "A personal data breach is reported to the NDPC within 72 hours of awareness; people at high risk are told at once.", "NDPA 2023 s.40; GAID 2025"],
  ["PRV-03", "MUST", "Privacy", "People can see, export, correct and delete their data in the resident app. Requests are tracked to closure.", "NDPA 2023"],
  ["PRV-04", "MUST", "Privacy", "Every type of data has a retention period shown in Admin. Expiry is automatic.", "NDPA 2023, storage limitation"],
  ["CNT-01", "MUST", "Content", "Messages say what happened and what to do next, in plain words, without blame.", "Enuona voice"],
  ["CNT-02", "MUST", "Content", "One word per thing: pass (never code or invite), let in (never grant access), household, estate manager.", "Enuona glossary"],
  ["CNT-03", "MUST", "Content", "Naira with ₦ and separators; dates as Thu 19 Nov; times as 4:08 pm; phones as +234 803 123 4567.", "Unicode CLDR en-NG"],
  ["CNT-04", "SHOULD", "Content", "Every string passes pseudo-localisation at 40% longer before release.", "Internationalisation practice"],
];
function renderRules() {
  const cats = ["All", ...new Set(RULES.map((r) => r[2]))];
  let on = "All";
  const draw = () => {
    $("#rule-filters").innerHTML = cats.map((c) => `<button class="chip" aria-pressed="${c === on}" data-c="${c}">${c}${c === "All" ? ` · ${RULES.length}` : ""}</button>`).join("");
    $("#rules").innerHTML = `<table class="tbl"><thead><tr><th>ID</th><th>Level</th><th>Rule</th><th>Source</th></tr></thead><tbody>${RULES.filter((r) => on === "All" || r[2] === on).map((r) => `<tr><td><span class="rid">${r[0]}</span></td><td><span class="lv ${r[1] === "MUST" ? "must" : ""}">${r[1]}</span></td><td style="font-weight:400;color:var(--text)">${r[3]}</td><td class="src">${r[4]}</td></tr>`).join("")}</tbody></table>`;
  };
  $("#rule-filters").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) { on = b.dataset.c; draw(); } });
  draw();
}

/* ================= foundations from tokens ================= */
const lum = (hex) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const hexOf = (alias) => { const [f, s] = alias.split("."); return T.primitives[f][s]; };
function renderTokens() {
  $("#scales").innerHTML = ["indigo", "neutral", "graphite", "laterite", "green", "amber", "orange", "red", "teal"].map((f) => `<h4 style="text-transform:capitalize">${f}</h4><div class="scale">${Object.entries(T.primitives[f]).map(([k, h]) => { const w = ratio(h, "#ffffff"), d = ratio(h, "#16171a"), best = Math.max(w, d); return `<div class="sw"><div class="c" style="background:${h}"></div><div class="l"><b>${k}</b><span>${h.toUpperCase()}</span><div class="mono" style="font-size:10px">${best.toFixed(1)}:1 ${w >= d ? "on white" : "on graphite"}</div></div></div>`; }).join("")}</div>`).join("");
  $("#tok-sem").innerHTML = `<table class="tbl"><thead><tr><th>Semantic token</th><th>CSS</th><th>Light</th><th>Dark</th><th>Use</th></tr></thead><tbody>${T.semantic.map((s) => `<tr><td class="mono" style="font-size:12.5px">${s.token}</td><td class="mono src">${s.css}</td><td><span class="dot"><i style="background:${s.lightHex};box-shadow:0 0 0 1px var(--line-2)"></i><span class="mono" style="font-size:12px">${s.light}</span></span></td><td><span class="dot"><i style="background:${s.darkHex};box-shadow:0 0 0 1px var(--line-2)"></i><span class="mono" style="font-size:12px">${s.dark}</span></span></td><td>${s.desc}</td></tr>`).join("")}</tbody></table>`;
  const fg = ["text.primary", "text.secondary", "text.tertiary", "text.quaternary", "action.primary", "status.success", "status.warning", "status.danger", "alarm.p1", "alarm.p2", "alarm.p3", "alarm.p4"], bg = ["bg.canvas", "bg.surface", "bg.sunken"];
  const S = Object.fromEntries(T.semantic.map((s) => [s.token, s]));
  const cell = (r) => `<td class="mono r" style="font-size:12px;color:${r >= 4.5 ? "var(--text)" : "var(--bad)"}">${r.toFixed(2)}${r >= 4.5 ? "" : " ✕"}</td>`;
  $("#contrast").innerHTML = `<table class="tbl"><thead><tr><th>Foreground</th>${bg.map((b) => `<th class="r">${b}, light</th>`).join("")}${bg.map((b) => `<th class="r">${b}, dark</th>`).join("")}</tr></thead><tbody>${fg.map((f) => `<tr><td class="mono" style="font-size:12.5px">${f}</td>${bg.map((b) => cell(ratio(S[f].lightHex, S[b].lightHex))).join("")}${bg.map((b) => cell(ratio(S[f].darkHex, S[b].darkHex))).join("")}</tr>`).join("")}</tbody></table>`;
  const plat = { web: "Web (Geist)", windows: "Windows (Segoe UI Variable)", ios: "iOS (SF Pro)", android: "Android (Roboto)" };
  $("#type-ramps").innerHTML = Object.entries(plat).map(([p, name]) => `<div class="panel"><h4>${name}</h4>${Object.entries(T.type).filter(([k]) => k.startsWith(p + ".")).map(([k, t]) => `<div style="display:flex;align-items:baseline;gap:12px;padding:8px 0;border-top:1px solid var(--line)"><span style="font-family:var(--f-${t.family});font-size:${Math.min(t.size, 28)}px;line-height:1.2;font-weight:${t.weight};flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${{ "title-1": "Today", "title-2": "Needs attention", body: "Patrol arrives in 1 min", label: "Visitors inside", mono: "482 913", subtitle: "Panic alarm", "body-strong": "Iroko Street 7", caption: "Raised 4:08 pm", "large-title": "Home", headline: "Chinedu Eze", footnote: "Once only", "headline-medium": "Good afternoon", "title-medium": "Chinedu Eze", "body-large": "Today, 4 to 6 pm", "label-large": "New pass" }[k.split(".")[1]] || k}</span><span class="mono src" style="white-space:nowrap">${k.split(".")[1]} · ${t.size}/${t.line} · ${t.weight}</span></div>`).join("")}</div>`).join("");
  $("#space").innerHTML = T.space.map((v) => `<div class="space-row"><span class="mono" style="width:36px;color:var(--muted)">${v}</span><i style="width:${v * 3}px"></i><span class="muted">${{ 4: "Icon to label", 8: "Inside controls", 12: "Between rows", 16: "Card padding, phone margins", 24: "Between cards", 32: "Section padding", 48: "Between sections", 64: "Page top" }[v]}</span></div>`).join("");
}

/* ================= components: state matrix ================= */
function renderComponents() {
  const st = ["Default", "Hover", "Pressed", "Focus", "Disabled", "Loading"], cls = ["", " hov", " prs", " foc", " dis", ""];
  const kinds = [["p", "Primary", "Let in"], ["s", "Secondary", "Call host"], ["g", "Ghost", "Cancel"], ["d", "Danger", "Revoke pass"]];
  $("#comp-buttons").innerHTML = `<table class="tbl"><thead><tr><th>Button</th>${st.map((s) => `<th>${s}</th>`).join("")}</tr></thead><tbody>${kinds.map(([k, n, l]) => `<tr><td>${n}</td>${st.map((s, i) => `<td><span class="b ${k} sm${cls[i]}" aria-hidden="true">${s === "Loading" ? `<span class="spin"></span>` : ""}${l}</span></td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const inp = [["Default", "", "Chinedu Eze", ""], ["Focus", " foc", "Chinedu Eze", ""], ["Error", " err", "LND 48", "A plate has 3 letters, 3 digits, 2 letters"], ["Disabled", " dis", "Set by the estate", ""], ["Read-only", " ro", "Rose Close 14", ""]];
  $("#comp-inputs").innerHTML = inp.map(([n, c, v, e]) => `<div><div style="font-size:12px;color:var(--muted);margin-bottom:6px">${n}</div><div style="font-size:12.5px;font-weight:550;color:var(--text-2);margin-bottom:4px">Visitor's name</div><span class="inp${c}">${v}</span><div style="font-size:12px;margin-top:4px;color:${e ? "var(--bad)" : "var(--muted)"}">${e || "As on their ID"}</div></div>`).join("");
  $("#comp-misc").innerHTML = `<div class="panel"><h4>Checkbox, switch, segmented</h4><div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><span class="cb" aria-hidden="true"><i></i></span><span class="cb on" aria-hidden="true"><i>${ic("check", 12, 3)}</i></span><span class="sw-t" aria-hidden="true"></span><span class="sw-t on" aria-hidden="true"></span><span class="seg"><span class="on">Live</span><span>Dues</span><span>Power</span></span></div></div>
    <div class="panel"><h4>Status</h4><div style="display:flex;gap:16px;flex-wrap:wrap"><span class="dot"><i style="background:var(--ok)"></i>Entered</span><span class="dot"><i style="background:var(--warn)"></i>Expires soon</span><span class="dot"><i style="background:var(--bad)"></i>Refused</span><span class="dot"><i style="background:var(--faint)"></i>Used</span></div></div>
    <div class="panel"><h4>Alarm priority</h4><div style="display:flex;gap:16px;flex-wrap:wrap">${[1, 2, 3, 4].map((n) => `<span class="dot">${prio(n, 22)}P${n} ${PRIO[n]}</span>`).join("")}</div></div>
    <div class="panel"><h4>Toast and loading</h4><div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center"><span class="toast">${ic("check", 16, 2.25)}Chinedu Eze let in. Ada has been told.</span><span style="display:flex;flex-direction:column;gap:6px;width:180px"><span class="skel" style="height:10px"></span><span class="skel" style="height:10px;width:70%"></span></span></div></div>`;
}

/* ================= screens: web Admin ================= */
const ANAV = [["Today", [["Today", "house"], ["Live estate", "map"], ["Insights", "chart"]]], ["Security", [["Gate log", "gate"], ["Passes", "pass"], ["Incidents", "alarm", 1], ["Patrols and guards", "patrol", 1]]], ["Residents", [["Residents", "people", 3], ["Domestic staff", "person"]]], ["Money", [["Dues and levies", "money"], ["Power", "power", 14]]], ["Community", [["Notices and votes", "vote"]]], ["Admin", [["All estates", "building"], ["Privacy centre", "shield"], ["Audit log", "audit"], ["Settings", "sliders"]]]];
function adminSide(active) {
  return `<div class="org">${mark(28)}<div><b style="font-size:14px">Palmgrove Estate</b><div style="font-size:12px;color:var(--muted)">Sentinel Guards · Lekki</div></div></div>` + ANAV.map(([g, items]) => `<div class="grp">${g}</div>` + items.map(([t, i, n]) => `<a href="#" tabindex="-1" class="${t === active ? "on" : ""}">${ic(i, 16)}${t}${n ? `<span class="n${t === "Incidents" ? " hot" : ""}">${n}</span>` : ""}</a>`).join("")).join("");
}
const RES = [
  ["Ada Obi", "Rose Close 14", 4, "Active", 0, 0, "Today, 4:12 pm", true], ["Yetunde Balogun", "Iroko Street 7", 3, "Active", 0, 0, "Today, 3:51 pm", true],
  ["Musa Danjuma", "Baobab Crescent 5", 5, "Active", 90000, 64, "Yesterday", true], ["Femi Adewale", "Rose Close 9", 2, "Active", 45000, 34, "Today, 9:02 am", true],
  ["Halima Yusuf", "Baobab Crescent 1", 6, "Active", 45000, 12, "Today, 7:40 am", true], ["Tobi Afolabi", "Palm Avenue 12", 2, "Pending approval", 0, 0, "Not yet", true],
  ["Kunle Ojo", "Iroko Street 3", 4, "Active", 0, 0, "Today, 1:15 pm", true], ["Ngozi Eze", "Rose Close 2", 3, "Active", 0, 0, "Mon 16 Nov", false],
  ["Chiamaka Nwosu", "Palm Avenue 4", 2, "Active", 0, 0, "Today, 11:20 am", true], ["Ifeanyi Okeke", "Palm Avenue 8", 5, "Active", 0, 0, "Today, 8:05 am", true],
];
const naira = (n) => n ? "₦" + n.toLocaleString("en-NG") : "—";
function resTable() {
  const rows = [...RES].sort((a, b) => b[4] - a[4]), sel = new Set(["Musa Danjuma", "Femi Adewale", "Halima Yusuf"]);
  return `<table class="dt"><thead><tr><th style="width:44px"><span class="cb on" role="checkbox" aria-checked="mixed" aria-label="Select all"><i>${ic("min", 12, 3)}</i></span></th><th>Household</th><th>House</th><th class="r">People</th><th>Status</th><th class="r" aria-sort="descending">Dues owed ${ic("down", 12, 2)}</th><th class="r">Overdue</th><th>Last gate entry</th><th>ID check</th><th style="width:44px"></th></tr></thead><tbody>${rows.map((r) => `<tr class="${sel.has(r[0]) ? "sel" : ""}"><td><span class="cb${sel.has(r[0]) ? " on" : ""}" role="checkbox" aria-checked="${sel.has(r[0])}" aria-label="Select ${r[0]}"><i>${sel.has(r[0]) ? ic("check", 12, 3) : ""}</i></span></td><td><span style="display:flex;align-items:center;gap:10px">${face(r[0], 28)}<b style="font-weight:550">${r[0]}</b></span></td><td>${r[1]}</td><td class="r tnum">${r[2]}</td><td><span class="dot"><i style="background:${r[3] === "Active" ? "var(--ok)" : "var(--warn)"}"></i>${r[3]}</span></td><td class="r tnum" style="${r[4] ? "font-weight:600" : "color:var(--muted)"}">${naira(r[4])}</td><td class="r tnum" style="color:${r[5] > 60 ? "var(--bad)" : "var(--text-2)"}">${r[5] ? r[5] + " days" : "—"}</td><td style="color:var(--text-2)">${r[6]}</td><td>${r[7] ? `<span class="dot"><i style="background:var(--ok)"></i>NIN checked</span>` : `<span class="dot"><i style="background:var(--warn)"></i>Not checked</span>`}</td><td><button class="b g sm" style="width:32px;padding:0" aria-label="More for ${r[0]}">${ic("more", 18, 2.6)}</button></td></tr>`).join("")}</tbody></table>`;
}
function resCompact() {
  return [...RES].sort((a, b) => b[4] - a[4]).slice(0, 6).map((r) => `<div style="display:flex;align-items:center;gap:12px;padding:12px 16px;border-top:1px solid var(--line);min-height:64px">${face(r[0], 36)}<div style="flex:1;min-width:0"><div style="font-weight:600;font-size:14px">${r[0]}</div><div style="font-size:12.5px;color:var(--muted)">${r[1]} · ${r[2]} people</div></div><div style="text-align:right"><div class="tnum" style="font-size:13.5px;${r[4] ? "font-weight:600" : "color:var(--muted)"}">${naira(r[4])}</div><div style="font-size:12px;color:${r[5] > 60 ? "var(--bad)" : "var(--muted)"}">${r[5] ? r[5] + " days" : r[3] === "Active" ? "Paid up" : "Pending"}</div></div></div>`).join("");
}
function roleEditor() {
  const role = 4; // Estate manager
  return PERMS.map(([g, rows]) => `<div style="padding:4px 0 10px"><div style="font-size:11.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);padding:10px 0 4px">${g}</div>${rows.map(([p, v]) => { const c = v[role]; return `<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line)"><span style="flex:1">${p}</span>${c === "4" ? `<span class="tag">${ic("people", 12)}Needs a second approver</span>` : c === "P" ? `<span class="tag">Own estate only</span>` : ""}<span class="sw-t${c !== "-" ? " on" : ""}" role="switch" aria-checked="${c !== "-"}" aria-label="${p}"></span></div>`; }).join("")}</div>`).join("");
}

/* ================= screens: Gate tablet states ================= */
const GATE = {
  admit: { bg: "#1F8F64", ink: "#04140D", word: "Admit", icon: "check", checks: [[1, "Signature valid"], [1, "Inside its time window, 4 to 6 pm"], [1, "Not used before"], [1, "Camera read LND 482 KJ: matches"]], acts: [["Let in", "p"], ["Call Ada", "s"]], online: true },
  refuse: { bg: "#C0392B", ink: "#FFFFFF", word: "Refuse", icon: "x", checks: [[1, "Signature valid"], [0, "Expired at 6:00 pm, 41 min ago"], [1, "Not used before"], [1, "Camera read LND 482 KJ: matches"]], acts: [["Call Ada", "p"], ["Refuse and log", "s"]], online: true, note: "Ada can send a new pass from her phone. The guard cannot extend it." },
  used: { bg: "#E6B450", ink: "#1B1500", word: "Already used", icon: "warning", checks: [[1, "Signature valid"], [1, "Inside its time window"], [0, "Used at 4:12 pm at Gate A"], [1, "Camera read LND 482 KJ"]], acts: [["Call Ada", "p"], ["Refuse and log", "s"]], online: true, note: "Once-only passes work one time. Ada can send another." },
  offline: { bg: "#3B3C42", ink: "#ECECEE", word: "Admit, checked offline", icon: "check", checks: [[1, "Signature valid, checked on this tablet"], [1, "Inside its time window"], [1, "Not used on this tablet"], [2, "Camera check needs internet"]], acts: [["Let in", "p"], ["Call Ada by SMS", "s"]], online: false, note: "3 entries wait to sync. Nothing is lost." },
};
function gateScreen(k) {
  const g = GATE[k], ck = (s) => s === 1 ? `<span style="color:var(--ok);display:inline-flex">${ic("check", 18, 2.25)}</span>` : s === 0 ? `<span style="color:var(--bad);display:inline-flex">${ic("x", 18, 2.25)}</span>` : `<span style="color:var(--muted);display:inline-flex">${ic("offline", 18, 2)}</span>`;
  return `<div class="tablet" data-theme="dark"><div class="tab-in">
    <div class="tab-top">${mark(26)}<b style="font-size:17px">Gate A</b><span class="muted">Palmgrove Estate</span><span style="margin-left:auto;display:flex;align-items:center;gap:8px;color:var(--text-2)"><span style="width:8px;height:8px;border-radius:4px;background:${g.online ? "var(--ok)" : "var(--warn)"}"></span>${g.online ? "Online" : "Offline · 3 to sync"}</span><span style="color:var(--text-2)">Musa Ibrahim · 2 pm to 10 pm</span></div>
    <div class="tab-body"><div class="tpane" style="display:flex;flex-direction:column;overflow:hidden">
      <div class="verdict" style="background:${g.bg};color:${g.ink}">${ic(g.icon, 34, 3)}<b>${g.word}</b><span class="mono" style="margin-left:auto;font-size:16px;font-weight:600">482 913</span></div>
      <div style="padding:20px 24px;display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:22px;flex:1">
        <div><div style="font-size:28px;font-weight:500;line-height:34px">Chinedu Eze</div><div style="color:var(--text-2);font-size:16px;margin-top:2px">Guest of Ada Obi · Rose Close 14</div>
          <div style="margin-top:16px">${g.checks.map(([s, t]) => `<div class="chk">${ck(s)}${t}</div>`).join("")}</div>${g.note ? `<div style="margin-top:12px;font-size:14px;color:var(--text-2)">${g.note}</div>` : ""}</div>
        <div>${face("Chinedu Eze", 150, false)}<div style="color:var(--muted);font-size:12px;text-align:center;margin-top:6px">${g.online ? "Face matches the pass" : "Photo saved on the tablet"}</div></div></div>
      <div style="display:grid;grid-template-columns:2fr 1fr;gap:12px;padding:0 24px 22px">${g.acts.map(([t, v]) => `<button style="height:60px;border-radius:14px;${v === "p" ? "border:none;background:var(--text);color:var(--bg)" : "border:1px solid var(--line-2);background:var(--raised);color:var(--text)"};font:500 18px var(--f-android)">${t}</button>`).join("")}</div></div>
      <div class="tpane" style="padding:16px;display:flex;flex-direction:column;gap:10px"><div class="muted" style="font-size:13px">Code on the pass</div><div class="mono" style="height:58px;border-radius:12px;background:var(--bg);border:1px solid var(--line-2);display:grid;place-items:center;font-size:28px;font-weight:600;letter-spacing:.12em">482 913</div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${"123456789".split("").concat(["Clear", "0", "Delete"]).map((n) => `<button class="key" style="${n.length > 1 ? "font-size:14px" : ""}">${n}</button>`).join("")}</div>
        <button style="height:56px;border-radius:12px;border:none;background:var(--indigo-100);color:var(--indigo-900);font:500 16px var(--f-android)">Scan a QR code</button>
        <div style="margin-top:auto;font-size:12.5px;color:var(--muted);display:flex;gap:8px;align-items:center">${ic("phone", 14)}No tablet? Dial *347*code# from any phone.</div></div>
    </div></div></div>`;
}

/* ================= the Command app: a working ISA-18.2 alarm queue ================= */
const SOP = {
  panic: ["Call the household", "Send the nearest patrol", "Tell the estate manager", "Patrol confirms it is on scene", "Close with the resident's PIN"],
  gate: ["Look at the Gate B camera", "Call the Gate B guard", "Send a patrol to Gate B", "Confirm the gate is secured", "Record the cause"],
  patrol: ["Message patrol team 2", "Confirm the team is safe", "Record why the tap was missed"],
  device: ["Check power at the gate", "Move the guard to USSD checks", "Record when it is back"],
};
const t0 = 16 * 3600 + 11 * 60 + 40;
const hms = (s) => `${Math.floor(s / 3600) % 12 || 12}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")} ${s >= 43200 ? "pm" : "am"}`;
const mmss = (s) => s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor(s / 60) % 60} min` : `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const CM = {
  now: t0, sel: "A-2291", tab: "active", shelving: null,
  alarms: [
    { id: "A-2291", p: 1, type: "panic", title: "Panic alarm", estate: "Palmgrove", place: "Iroko Street 7", who: "Yetunde Balogun · 3 people", src: "Resident app, held 2 s", raised: t0 - 192, state: "ack", owner: "You", steps: [1, 1, 1, 0, 0], eta: t0 + 66,
      log: [[t0 - 192, "Raised from the resident app"], [t0 - 189, "Acknowledged by Funmi Bakare"], [t0 - 187, "Claimed by Funmi Bakare"], [t0 - 170, "Step 1 done: household answered"], [t0 - 151, "Step 2 done: Patrol 1 sent, 2 min 40 s away"], [t0 - 150, "Step 3 done: estate manager told"]] },
    { id: "A-2292", p: 1, type: "panic", title: "Panic alarm", estate: "Palmgrove", place: "Rose Close 14", who: "Ada Obi · 4 people", src: "Resident app, held 2 s", raised: t0 - 8, state: "unack", owner: null, steps: [0, 0, 0, 0, 0], log: [[t0 - 8, "Raised from the resident app"]] },
    { id: "A-2290", p: 2, type: "gate", title: "Gate forced open", estate: "Lekki Gardens", place: "Gate B", who: "Barrier sensor, no pass scanned", src: "Gate B barrier sensor", raised: t0 - 100, state: "unack", owner: null, steps: [0, 0, 0, 0, 0], log: [[t0 - 100, "Raised by the Gate B barrier sensor"]] },
    { id: "A-2286", p: 3, type: "patrol", title: "Checkpoint missed", estate: "Palmgrove", place: "Baobab Crescent end", who: "Patrol team 2 · due every 60 min", src: "Patrol round 2", raised: t0 - 540, state: "ack", owner: "Emeka Nwosu", steps: [1, 0, 0], log: [[t0 - 540, "Raised: no tap for 69 min"], [t0 - 500, "Acknowledged by Emeka Nwosu"], [t0 - 498, "Claimed by Emeka Nwosu"], [t0 - 470, "Step 1 done: team messaged"]] },
    { id: "A-2281", p: 4, type: "device", title: "Gate tablet offline", estate: "Ikota Villa", place: "Gate A", who: "Guard moved to USSD · 3 entries queued", src: "Device heartbeat", raised: t0 - 1320, state: "ack", owner: null, steps: [1, 1, 0], log: [[t0 - 1320, "Raised: no heartbeat for 2 min"], [t0 - 1300, "Acknowledged by Emeka Nwosu"]] },
    { id: "A-2270", p: 4, type: "device", title: "Camera 4 image dark", estate: "Palmgrove", place: "Clubhouse", who: "Lens covered or failed", src: "Camera health", raised: t0 - 5400, state: "shelved", until: t0 + 6500, reason: "Repair booked", owner: null, steps: [0, 0, 0], log: [[t0 - 5400, "Raised by camera health"], [t0 - 5100, "Shelved by Emeka Nwosu until 6:00 pm: repair booked"]] },
    { id: "A-2268", p: 3, type: "gate", title: "Gate held open 90 s", estate: "Ikota Villa", place: "Gate A", who: "Delivery lorry", src: "Gate A barrier sensor", raised: t0 - 900, state: "shelved", until: t0 + 1100, reason: "Known cause: delivery", owner: null, steps: [0, 0, 0, 0, 0], log: [[t0 - 900, "Raised by the Gate A barrier sensor"], [t0 - 880, "Shelved by Funmi Bakare for 30 min: known cause"]] },
  ],
};
const A = (id) => CM.alarms.find((a) => a.id === id);
const visible = () => CM.alarms.filter((a) => (CM.tab === "active" ? a.state !== "shelved" && a.state !== "resolved" : a.state === "shelved")).sort((x, y) => x.p - y.p || (y.state === "unack") - (x.state === "unack") || x.raised - y.raised);
function cmRow(a) {
  const st = a.state === "unack" ? "Unacknowledged" : a.state === "shelved" ? `Shelved until ${hms(a.until).replace(/:\d\d (am|pm)/, " $1")}` : a.owner ? `Acknowledged · ${a.owner === "You" ? "yours" : a.owner}` : "Acknowledged";
  return `<div class="cm-row${a.state === "unack" ? " unack" : ""}" role="option" id="opt-${a.id}" aria-selected="${a.id === CM.sel}" data-id="${a.id}">${prio(a.p, 24, a.state === "unack")}<div style="min-width:0"><div class="t">${a.title}</div><div class="w">${a.estate} · ${a.place}</div><div class="stt">${a.state === "unack" ? `<b style="color:var(--text)">${st}</b>` : st}</div></div><div class="tm" data-since="${a.raised}">${mmss(CM.now - a.raised)}</div></div>`;
}
function cmQueue() {
  const act = CM.alarms.filter((a) => a.state !== "shelved" && a.state !== "resolved"), sh = CM.alarms.filter((a) => a.state === "shelved");
  $("#cm-counts").innerHTML = [1, 2, 3, 4].map((n) => { const c = act.filter((a) => a.p === n).length; return `<span style="display:inline-flex;align-items:center;gap:4px;font:500 12.5px var(--f-mono);color:${c ? "var(--text)" : "var(--faint)"}">${prio(n, 16)}${c}</span>`; }).join("");
  $("#cm-tabs").innerHTML = `<button role="tab" aria-selected="${CM.tab === "active"}" data-tab="active">Active · ${act.length}</button><button role="tab" aria-selected="${CM.tab === "shelved"}" data-tab="shelved">Shelved · ${sh.length}</button><button role="tab" aria-selected="false" disabled style="opacity:.5">History</button>`;
  const list = visible();
  $("#cm-list").innerHTML = list.map(cmRow).join("") || `<div style="padding:40px 20px;text-align:center;color:var(--muted)">Nothing ${CM.tab === "shelved" ? "shelved" : "needs you"} right now.</div>`;
  $("#cm-list").setAttribute("aria-activedescendant", list.some((a) => a.id === CM.sel) ? `opt-${CM.sel}` : "");
  $("#cm-rail-badge").textContent = act.filter((a) => a.state === "unack").length || "";
  $("#cm-rail-badge").style.display = act.filter((a) => a.state === "unack").length ? "" : "none";
}
function cmDetail() {
  const a = A(CM.sel); if (!a) { $("#cm-det").innerHTML = ""; return; }
  const steps = SOP[a.type], allDone = a.steps.every(Boolean), canShelve = a.p >= 3;
  const phase = a.state === "resolved" ? 4 : a.steps[3] ? 3 : a.owner ? 2 : a.state !== "unack" ? 1 : 0;
  const life = ["Raised", "Acknowledged", "Claimed", "On scene", "Resolved"].map((t, i) => `<span class="${i < phase ? "done" : i === phase ? "now" : ""}">${t}</span>`).join("");
  $("#cm-det").innerHTML = `
    <div class="cm-sec"><div style="display:flex;align-items:center;gap:10px">${prio(a.p, 30, a.state === "unack")}<div><div style="font-size:12px;color:var(--muted)">Priority ${a.p} · ${PRIO[a.p]} · <span class="mono">${a.id}</span></div><div style="font-size:20px;line-height:28px;font-weight:600">${a.title}</div></div></div>
      <div style="margin-top:6px;color:var(--text-2)">${a.estate} · ${a.place}</div><div style="color:var(--muted);font-size:13px">${a.who}</div>
      <div style="display:flex;gap:16px;margin-top:10px;font-size:13px"><span class="muted">Raised ${hms(a.raised)}</span><span>Open for <b class="mono" data-since="${a.raised}">${mmss(CM.now - a.raised)}</b></span>${a.eta ? `<span>Patrol 1 arrives in <b class="mono" data-eta="${a.eta}">${mmss(Math.max(0, a.eta - CM.now))}</b></span>` : ""}</div>
      <div class="lifecycle" aria-label="Alarm progress">${life}</div></div>
    <div class="cm-sec"><div class="cm-acts">
      ${a.state === "unack" ? `<button class="b p" data-do="ack">Acknowledge <span class="kbd" style="color:inherit;border-color:currentColor;background:transparent">A</span></button>` : `<button class="b s" data-do="claim">${a.owner === "You" ? "Release" : "Claim"} <span class="kbd">C</span></button>`}
      <button class="b s" data-do="shelve" ${canShelve && a.state !== "shelved" ? "" : "disabled"} title="${canShelve ? "Shelve with a reason" : "P1 and P2 alarms cannot be shelved (ALM-05)"}">${a.state === "shelved" ? "Shelved" : "Shelve"} <span class="kbd">S</span></button>
      <button class="b s" data-do="call">${ic("phone", 15)}Call ${a.type === "panic" ? "household" : a.type === "gate" ? "Gate B guard" : a.type === "patrol" ? "patrol" : "gate"}</button>
      ${a.type === "panic" ? `<button class="b d">Call police, 112</button>` : `<button class="b s">${ic("send", 15)}Send patrol</button>`}
      <button class="b p" data-do="resolve" style="grid-column:1/-1" ${allDone && a.state !== "unack" ? "" : "disabled"} title="${allDone ? "" : "Finish every step first"}">Resolve</button></div>
      ${!canShelve ? `<div class="note" style="margin-top:8px">P${a.p} alarms cannot be shelved (rule ALM-05).</div>` : ""}
      <div class="shelve${CM.shelving === a.id ? " open" : ""}" id="cm-shelve"><b style="font-size:13px">Shelve ${a.title.toLowerCase()}</b><div class="opts" data-group="reason">${["Repair booked", "Known cause", "Nuisance: raise a ticket"].map((r) => `<button aria-pressed="${CM.reason === r}" data-reason="${r}">${r}</button>`).join("")}</div><div class="opts" data-group="dur">${["30 min", "1 h", "4 h"].map((d) => `<button aria-pressed="${CM.dur === d}" data-dur="${d}">${d}</button>`).join("")}</div><div style="display:flex;gap:8px"><button class="b p sm" data-do="shelve-go" ${CM.reason && CM.dur ? "" : "disabled"}>Shelve</button><button class="b g sm" data-do="shelve-cancel">Cancel</button><span class="note" style="margin:0 0 0 auto;align-self:center">Returns by itself. Max 4 h.</span></div></div>
      ${a.state === "shelved" ? `<button class="b s sm" style="margin-top:10px" data-do="unshelve">Unshelve now</button>` : ""}</div>
    <div class="cm-sec"><h5>Response procedure · ${a.type === "panic" ? "Panic alarm, v3" : a.type === "gate" ? "Forced gate, v2" : a.type === "patrol" ? "Missed checkpoint, v2" : "Device offline, v1"}</h5><ol class="sop">${steps.map((s, i) => `<li class="${a.steps[i] ? "done" : ""}"><button data-step="${i}" role="checkbox" aria-checked="${!!a.steps[i]}" aria-label="${s}">${a.steps[i] ? ic("check", 14, 3) : ""}</button><span class="t">${i + 1}. ${s}</span><small>${a.steps[i] ? (a.log.find((l) => l[1].startsWith(`Step ${i + 1} done`)) ? hms(a.log.find((l) => l[1].startsWith(`Step ${i + 1} done`))[0]).replace(/ (am|pm)/, "") : "done") : ""}</small></li>`).join("")}</ol></div>
    ${a.type === "panic" ? `<div class="cm-sec"><h5>People</h5><div style="display:flex;gap:10px;align-items:center;padding:4px 0">${face(a.who.split(" · ")[0], 34)}<div style="flex:1"><b style="font-weight:600">${a.who.split(" · ")[0]}</b><div class="muted" style="font-size:12.5px">${a.place} · +234 ••• ••• ${a.id === "A-2291" ? "2239" : "7713"}</div></div></div><div style="display:flex;gap:10px;align-items:center;padding:6px 0 0">${face("Tunde Bello", 34)}<div style="flex:1"><b style="font-weight:600">Patrol 1 · Tunde and Sola</b><div class="muted" style="font-size:12.5px">${a.eta ? "On the way, radio app" : "At Gate A"}</div></div></div></div>` : ""}
    <div class="cm-sec" style="border-bottom:none"><h5>Activity · sealed in the audit log</h5><div class="audit-mini">${a.log.slice().reverse().map(([t, s]) => `<div><span style="color:var(--text-2)">${hms(t).replace(/ (am|pm)/, "")}</span>  ${esc(s)}</div>`).join("")}</div></div>`;
}
function cmRender() { cmQueue(); cmDetail(); }
function cmLog(a, text) { a.log.push([CM.now, text]); }
function cmDo(what, arg) {
  const a = A(CM.sel); if (!a) return;
  if (what === "ack" && a.state === "unack") { a.state = "ack"; cmLog(a, "Acknowledged by Funmi Bakare"); }
  else if (what === "claim" && a.state !== "unack") { if (a.owner === "You") { a.owner = null; cmLog(a, "Released by Funmi Bakare"); } else { const prev = a.owner; a.owner = "You"; cmLog(a, prev ? `Claimed by Funmi Bakare from ${prev}` : "Claimed by Funmi Bakare"); } }
  else if (what === "shelve" && a.p >= 3 && a.state !== "shelved") { CM.shelving = CM.shelving === a.id ? null : a.id; CM.reason = null; CM.dur = null; }
  else if (what === "shelve-cancel") { CM.shelving = null; }
  else if (what === "shelve-go" && CM.reason && CM.dur) { const s = { "30 min": 1800, "1 h": 3600, "4 h": 14400 }[CM.dur]; a.state = "shelved"; a.until = CM.now + s; a.reason = CM.reason; cmLog(a, `Shelved by Funmi Bakare for ${CM.dur}: ${CM.reason.toLowerCase()}`); CM.shelving = null; CM.tab = "shelved"; }
  else if (what === "unshelve" && a.state === "shelved") { a.state = "ack"; cmLog(a, "Unshelved by Funmi Bakare"); CM.tab = "active"; }
  else if (what === "step") { if (a.state === "unack") { a.state = "ack"; cmLog(a, "Acknowledged by Funmi Bakare"); } a.steps[arg] = a.steps[arg] ? 0 : 1; cmLog(a, a.steps[arg] ? `Step ${arg + 1} done: ${SOP[a.type][arg].toLowerCase()}` : `Step ${arg + 1} undone`); }
  else if (what === "resolve" && a.steps.every(Boolean)) { a.state = "resolved"; cmLog(a, "Resolved by Funmi Bakare"); const next = visible()[0]; CM.sel = next ? next.id : null; }
  else if (what === "call") { cmLog(a, "Call placed from Command"); }
  cmRender();
}
function cmInit() {
  const root = $("#cmd"); if (!root) return;
  cmRender();
  root.addEventListener("click", (e) => {
    const row = e.target.closest(".cm-row"); if (row) { CM.sel = row.dataset.id; CM.shelving = null; cmRender(); $("#cm-list").focus({ preventScroll: true }); return; }
    const tab = e.target.closest("[data-tab]"); if (tab) { CM.tab = tab.dataset.tab; const v = visible(); if (v.length && !v.some((a) => a.id === CM.sel)) CM.sel = v[0].id; cmRender(); return; }
    const r = e.target.closest("[data-reason]"); if (r) { CM.reason = r.dataset.reason; cmDetail(); return; }
    const d = e.target.closest("[data-dur]"); if (d) { CM.dur = d.dataset.dur; cmDetail(); return; }
    const st = e.target.closest("[data-step]"); if (st) { cmDo("step", +st.dataset.step); return; }
    const b = e.target.closest("[data-do]"); if (b && !b.disabled) cmDo(b.dataset.do);
  });
  root.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest("input,textarea")) return;
    const list = visible(), i = list.findIndex((a) => a.id === CM.sel);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (!list.length) return; e.preventDefault(); CM.sel = list[Math.max(0, Math.min(list.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))].id; CM.shelving = null; cmRender(); $("#cm-list").focus({ preventScroll: true }); }
    else if (e.key === "a" || e.key === "A") { e.preventDefault(); cmDo("ack"); }
    else if (e.key === "c" || e.key === "C") { e.preventDefault(); cmDo("claim"); }
    else if (e.key === "s" || e.key === "S") { e.preventDefault(); cmDo("shelve"); }
  });
  setInterval(() => {
    CM.now++;
    for (const el of $$("[data-since]", root)) el.textContent = mmss(CM.now - +el.dataset.since);
    for (const el of $$("[data-eta]", root)) el.textContent = mmss(Math.max(0, +el.dataset.eta - CM.now));
    $("#cm-clock").textContent = hms(CM.now);
  }, 1000);
}

/* ================= document behaviour ================= */
function fitAll() {
  for (const f of $$(".fit")) {
    const inner = f.firstElementChild; inner.style.zoom = 1;
    const need = inner.scrollWidth, avail = f.clientWidth - 4, min = +(f.dataset.min || .5);
    let k = Math.min(1, avail / need); if (k < min) k = min;
    if (document.documentElement.classList.contains("pdf")) k = Math.min(k, 660 / inner.scrollHeight); // a heading and its screen share one PDF page
    inner.style.zoom = k; inner.dataset.k = k;
  }
  if (document.body.classList.contains("inspecting")) drawRedlines();
}
const TARGETS = "button, a, [role=button], [role=option], [role=checkbox], [role=switch], [role=tab], .tabbar > div, .nav3 > div, .cell";
const TARGET = (el) => el.closest(".tablet") ? 56 : el.closest(".ios") && !el.closest(".webframe") ? (el.matches(".cell, .tabbar > div, button, .navbar .l") ? 44 : 24) : el.closest(".and") ? (el.matches("button, .nav3 > div, .ib") ? 48 : 24) : 24;
function drawRedlines() {
  $$(".redline").forEach((r) => r.remove());
  if (!document.body.classList.contains("inspecting")) return;
  for (const scope of $$(".fit-in")) {
    const k = +scope.dataset.k || 1, base = scope.getBoundingClientRect(); scope.style.position = "relative";
    for (const el of $$(TARGETS, scope)) {
      if (el.closest(".states")) continue; const r = el.getBoundingClientRect(); if (!r.width) continue;
      const w = r.width / k, h = r.height / k, need = TARGET(el), ok = Math.min(w, h) >= need - .5;
      const d = document.createElement("div"); d.className = "redline" + (ok ? " ok" : "");
      Object.assign(d.style, { left: `${(r.left - base.left) / k}px`, top: `${(r.top - base.top) / k}px`, width: `${w}px`, height: `${h}px` });
      d.innerHTML = `<span>${Math.round(w)}×${Math.round(h)}</span>`; scope.appendChild(d);
    }
  }
}
function buildToc() {
  const out = [];
  for (const s of $$("section.sec")) {
    const n = s.querySelector(".sh .sn").textContent, t = s.querySelector(".sh h2").textContent;
    out.push(`<a href="#${s.id}" data-for="${s.id}"><span class="n">${n}</span>${t}</a>`);
    for (const h of $$(".sub-h[id]", s)) out.push(`<a class="sub" href="#${h.id}" data-for="${h.id}"><span class="n">${h.querySelector(".sn").textContent}</span>${h.querySelector("h3").textContent}</a>`);
  }
  $("#toc").innerHTML = `<div class="tl">Contents</div>` + out.join("");
  const links = new Map($$("#toc a").map((a) => [a.dataset.for, a]));
  const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { $$("#toc a.on").forEach((a) => a.classList.remove("on")); const a = links.get(e.target.id); if (a) { a.classList.add("on"); const t = $("#toc"); if (a.offsetTop < t.scrollTop || a.offsetTop > t.scrollTop + t.clientHeight - 40) t.scrollTop = a.offsetTop - t.clientHeight / 3; } } }, { rootMargin: "-80px 0px -75% 0px" });
  for (const id of links.keys()) { const el = document.getElementById(id); if (el) io.observe(el); }
}
function paint() {
  $$("[data-mark]").forEach((el) => { el.innerHTML = mark(+el.dataset.mark || 28); });
  $$("[data-ic]").forEach((el) => { el.innerHTML = ic(el.dataset.ic, +el.dataset.s || 20, +el.dataset.w || 1.75); });
  $$("[data-sys]").forEach((el) => { el.innerHTML = SYS[el.dataset.sys]; });
  $$("[data-face]").forEach((el) => { el.innerHTML = face(el.dataset.face, +el.dataset.s || 40, !el.hasAttribute("data-sq")); });
  $$("[data-qr]").forEach((el) => { el.innerHTML = qr(482913, +el.dataset.qr || 104); });
  $$("[data-prio]").forEach((el) => { el.innerHTML = prio(+el.dataset.prio, +el.dataset.s || 24, el.hasAttribute("data-blink")); });
  $$("[data-adire]").forEach((el) => { el.innerHTML = adire(el.dataset.adire); });
  $$("[data-cam]").forEach((el) => { el.innerHTML = cam(el.dataset.cam); });
  drawIso();
}
function drawIso() { $$("[data-iso]").forEach((el) => { el.innerHTML = ISO[el.dataset.iso](); }); }

function init() {
  const saved = store.get("enu-spec-theme"); if (saved) document.documentElement.dataset.theme = saved;
  const tb = $("#theme"); const label = () => { const d = document.documentElement.dataset.theme === "dark"; tb.innerHTML = `${ic(d ? "sun" : "moon", 15)}<span class="hide-s">${d ? "Light" : "Dark"}</span>`; tb.setAttribute("aria-pressed", String(d)); };
  tb.addEventListener("click", () => { const d = document.documentElement.dataset.theme === "dark"; document.documentElement.dataset.theme = d ? "light" : "dark"; store.set("enu-spec-theme", d ? "light" : "dark"); label(); drawIso(); });
  label();
  $("#side-today").innerHTML = adminSide("Today"); $("#side-res").innerHTML = adminSide("Residents"); $("#side-roles").innerHTML = adminSide("Settings"); $("#side-sec").innerHTML = adminSide("Settings");
  $("#res-table").innerHTML = resTable(); $("#res-compact").innerHTML = resCompact(); $("#res-medium").innerHTML = resCompact(); $("#role-editor").innerHTML = roleEditor();
  $("#gate-main").innerHTML = gateScreen("admit");
  $("#gate-states").innerHTML = ["refuse", "used", "offline"].map((k) => `<div>${gateScreen(k)}<div class="dev-cap">${{ refuse: "Refuse: expired pass", used: "Already used: once-only pass", offline: "Offline: checked on the tablet" }[k]}</div></div>`).join("");
  paint(); renderScore(); renderRBAC(); renderRules(); renderTokens(); renderComponents(); cmInit(); buildToc();
  $("#inspect").addEventListener("click", (e) => { const on = document.body.classList.toggle("inspecting"); e.currentTarget.setAttribute("aria-pressed", String(on)); e.currentTarget.lastChild.textContent = on ? "Hide target sizes" : "Show target sizes"; drawRedlines(); });
  fitAll(); addEventListener("resize", fitAll); if (document.fonts) document.fonts.ready.then(fitAll);
}
document.addEventListener("DOMContentLoaded", init);
