'use strict';

const STORAGE_KEY = 'cable-tray-calculator.v1';
const PALETTE = ['#2563eb', '#dc2626', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#65a30d', '#ea580c', '#4f46e5'];
const NUMBER_FIELDS = new Set(['cores', 'size', 'trays', 'depth', 'manualWidth', 'manualSets']);

const CABLE_TYPES = [['multicore', 'Multicore'], ['single', 'Single-core']];
const FORMATIONS = [['trefoil', 'Trefoil'], ['flat', 'Flat']];
const CONDUCTORS = [['Cu', 'Cu'], ['Al', 'Al']];
const INSULATIONS = [['XLPE', 'XLPE (90 °C)'], ['PVC', 'PVC (70/75 °C)'], ['X110', 'X-HF-110 (110 °C)']];
const INSULATION_TEMP = { PVC: 70, XLPE: 90, X110: 110 };
const INSULATION_SHORT = { PVC: 'PVC', XLPE: 'XLPE', X110: 'X-HF-110' };
const TRAY_TYPES = [['perforated', 'Perforated tray'], ['unperforated', 'Unperforated (solid) tray'], ['ladder', 'Cable ladder']];
const ARRANGEMENTS = [['touching', 'Touching'], ['spaced', 'Spaced (1D)'], ['spaced2', 'Spaced (≤2D)']];
// Clearance between cables used for tray width, as a multiple of the larger cable diameter (De).
const ARRANGEMENT_GAP = { touching: 0, spaced: 1, spaced2: 2 };
// Both spaced options use the spaced (clearance ≥ De) derating tables.
const isSpacedArr = a => a === 'spaced' || a === 'spaced2';
const arrangementGap = a => ARRANGEMENT_GAP[a] ?? 0;
const LAYERINGS = [['single', 'Single layer'], ['multi', 'Multi-layer (fill ratio)']];
const WIDTH_MODES = [['auto', 'Auto — smallest adequate'], ['manual', 'Manual — check a width']];
const NEUTRAL_OPTIONS = [['no', 'No — balanced 3-phase'], ['yes', 'Yes — harmonics / unbalanced']];
const STANDARD_KEYS = Object.keys(DATA.standards);
const STANDARDS = STANDARD_KEYS.map(k => [k, DATA.standards[k].name]);
const IZ_SOURCES = [['standard', 'Standard tables'], ['brand', 'Cable datasheet (brand)']];
const OVERRIDE_KEYS = [...STANDARD_KEYS, 'BRAND'];
const EARTH_MODES = [['none', 'None / in cable'], ['separate', 'Separate cable']];
const EARTH_COLOR = '#3f9c35';
// CSV rating column → library rating key.
const CSV_RATINGS = {
  iz_air: 'air', iz_ground: 'ground', iz_air_trefoil: 'airTrefoil', iz_air_flat: 'airFlat',
  iz_ground_trefoil: 'groundTrefoil', iz_ground_flat: 'groundFlat', iz_spaced: 'spaced', iz_spaced_surface: 'spacedSurface',
  iz_touching: 'touching', iz_spaced_trefoil: 'spacedTrefoil', iz_buried: 'buried', iz_duct: 'duct',
};
const CSV_COLUMNS = [
  'brand', 'country', 'product', 'construction', 'insulation', 'max_temp_c', 'conductor', 'standard',
  'rating_ambient_c', 'rating_note', 'source_url', 'derating_table', 'cores', 'size_mm2', 'variant', 'od_mm', 'weight_kg_km',
  ...Object.keys(CSV_RATINGS),
];

let LIB_BRANDS, LIB_LIST, LIB_PRODUCTS, LIB_ITEMS;
let libraryMessage = null;
const MASTER_MSG_KEY = 'cable-tray-calculator.masterMessage';
let masterMessage = (() => {
  try {
    const m = JSON.parse(sessionStorage.getItem(MASTER_MSG_KEY));
    sessionStorage.removeItem(MASTER_MSG_KEY);
    return m;
  } catch {
    return null;
  }
})();

function itemsOf(p) {
  return p.tables.flatMap(t => t.rows.map(([size, variant, od, weight, ...ratings]) => ({
    key: `${t.cores}x${size}${variant ? `-${variant}` : ''}`, cores: t.cores, size, variant, od, weight,
    iz: Object.fromEntries(t.columns.map((col, i) => [col, ratings[i] ?? null])),
  })));
}

function rebuildLibrary(userProducts = []) {
  LIB_BRANDS = { ...CABLE_LIBRARY.brands };
  userProducts.forEach(p => { LIB_BRANDS[p.brand] ??= { ...p.brandInfo, company: p.brandInfo.name, user: true }; });
  LIB_LIST = [...CABLE_LIBRARY.products, ...userProducts];
  LIB_PRODUCTS = Object.fromEntries(LIB_LIST.map(p => [p.id, p]));
  LIB_ITEMS = Object.fromEntries(LIB_LIST.map(p => [p.id, itemsOf(p)]));
}

rebuildLibrary();

const view = document.getElementById('view');
let nextId = 1;
let state = load();
rebuildLibrary(state.userLibrary);

// ---------- helpers ----------

function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function num(v) {
  if (v === '' || v == null) return null;
  const n = Number(String(v).trim().replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function int(v) {
  const n = num(v);
  return n == null ? 0 : Math.max(0, Math.floor(n));
}

function fmt(v, digits = 2) {
  if (v == null || !Number.isFinite(v)) return '—';
  return v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function input(key, value, { mode = 'decimal', cls = '', placeholder = '', title = '' } = {}) {
  return `<input type="text" inputmode="${mode}" autocomplete="off" data-key="${esc(key)}" value="${esc(value)}" class="${cls}" placeholder="${esc(placeholder)}"${title ? ` title="${esc(title)}"` : ''}>`;
}

function select(key, value, options, disabled = false) {
  const opts = options.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(value) ? ' selected' : ''}>${esc(l)}</option>`);
  return `<select data-key="${esc(key)}"${disabled ? ' disabled' : ''}>${opts.join('')}</select>`;
}

function field(label, control, hint = '') {
  return `<label class="field"><span>${label}</span>${control}${hint ? `<small>${hint}</small>` : ''}</label>`;
}

function notesList(notes) {
  return notes.length ? `<ul class="notes">${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : '';
}

function pill(status, text) {
  const defaultText = { ok: 'OK', fail: 'FAIL', input: 'Input required', warn: '' }[status];
  return `<span class="pill ${status}">${esc(text ?? defaultText)}</span>`;
}

function kpi(label, value, sub = '', highlight = false) {
  return `<div class="kpi${highlight ? ' highlight' : ''}"><span>${label}</span><strong>${value}</strong>${sub ? `<small>${sub}</small>` : ''}</div>`;
}

// ---------- model ----------

function perStandard() {
  return Object.fromEntries(OVERRIDE_KEYS.map(k => [k, '']));
}

function blankCable() {
  return {
    tag: '', product: '', item: '', ratingCol: '', type: 'multicore', formation: 'trefoil', cores: 4, size: 95,
    conductor: 'Cu', insulation: 'XLPE', od: '', weight: '', runs: '1', ib: '',
    earth: { mode: 'none', size: 16, od: '', weight: '', qty: '1' },
    iz0Ovr: perStandard(), cgOvr: perStandard(),
    man: { iz0: '', ca: '1', cg: '1', cx: '1' },
  };
}

function newCable(props = {}) {
  const c = { ...blankCable(), ...props, id: nextId++ };
  if (c.od === '') c.od = String(libraryOd(c) ?? '');
  return c;
}

function exampleCables() {
  const fromLibrary = (props, product, item) => {
    const c = newCable({ ...props, product, item });
    applyLibraryItem(c);
    return c;
  };
  return [
    fromLibrary({ tag: 'SMDB-01', ib: '180' }, 'supreme-n2xy', '4x95-rm'),
    fromLibrary({ tag: 'SMDB-02', ib: '120' }, 'jembo-nyy', '4x50-sm'),
    fromLibrary({ tag: 'PP-01', ib: '55' }, 'kmi-n2xy-frc', '4x16'),
    newCable({ tag: 'LP-01', size: 6, ib: '28', runs: '2' }),
    fromLibrary({ tag: 'MDB-INC', formation: 'trefoil', cores: 4, ib: '700', runs: '2' }, 'prysmian-xhf110-sdi', '1x240'),
  ];
}

function defaults() {
  return {
    tab: 'config',
    cables: exampleCables(),
    install: { trayType: 'perforated', arrangement: 'touching' },
    derating: { mode: 'auto', standard: 'IEC', izSource: 'standard', ambient: '40', trays: 1, necNeutral: 'no', cx: '1' },
    tray: {
      layering: 'single', depth: 100, fill: '40', spare: '25', widths: DATA.trayWidths.join(', '), maxLoad: '',
      widthMode: 'auto', manualWidth: 400, manualSets: 1, edge: '0', view: '2d', angle: '35', length: '400',
    },
    library: { country: '', brand: '', q: '', selected: CABLE_LIBRARY.products[0].id },
    userLibrary: [],
    guideLang: 'id',
  };
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.cables)) {
      const d = defaults();
      nextId = 1;
      return {
        tab: ['config', 'derating', 'tray', 'library', 'report', 'guide'].includes(saved.tab) ? saved.tab : d.tab,
        guideLang: USER_GUIDE[saved.guideLang] ? saved.guideLang : d.guideLang,
        library: { ...d.library, ...saved.library },
        userLibrary: Array.isArray(saved.userLibrary) ? saved.userLibrary.filter(p => p && Array.isArray(p.tables) && p.brandInfo) : [],
        install: { ...d.install, ...saved.install },
        derating: { ...d.derating, ...saved.derating },
        tray: { ...d.tray, ...saved.tray },
        cables: saved.cables.map(c => {
          const blank = blankCable();
          // Older saves stored a single IEC-based override string.
          const overrides = v => (typeof v === 'string' ? { IEC: v } : v);
          return {
            ...blank, ...c,
            iz0Ovr: { ...blank.iz0Ovr, ...overrides(c.iz0Ovr) },
            cgOvr: { ...blank.cgOvr, ...overrides(c.cgOvr) },
            earth: { ...blank.earth, ...c.earth },
            man: { ...blank.man, ...c.man },
            id: nextId++,
          };
        }),
      };
    }
  } catch {
    // Corrupt or unavailable storage: fall back to defaults.
  }
  return defaults();
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
}

function coreOptions(c) {
  return c.type === 'single' ? [1, 2, 3, 4] : [2, 3, 4, 5];
}

function perSet(c) {
  return c.type === 'single' ? Number(c.cores) : 1;
}

function libraryOd(c) {
  const i = DATA.sizes.indexOf(Number(c.size));
  if (i < 0) return null;
  if (c.type === 'single') return DATA.od.single[i] ?? null;
  return Number(c.cores) === 4 ? DATA.od.fourCore[i] ?? null : null;
}

function libraryEntry(c) {
  const product = LIB_PRODUCTS[c.product];
  const item = product && LIB_ITEMS[product.id].find(it => it.key === c.item);
  return item ? { product, item, brand: LIB_BRANDS[product.brand] } : null;
}

function earthAuto(c) {
  const size = Number(c.earth.size);
  const lib = libraryEntry(c);
  if (lib) {
    const family = [lib.product, ...LIB_LIST.filter(p => p.brand === lib.product.brand && p !== lib.product)];
    for (const p of family) {
      const it = LIB_ITEMS[p.id].find(i => i.cores === 1 && i.size === size && i.od != null);
      if (it) return { od: it.od, weight: it.weight };
    }
  }
  const od = DATA.od.single[DATA.sizes.indexOf(size)];
  return od != null ? { od, weight: null } : null;
}

function applyEarthAuto(c) {
  const e = earthAuto(c);
  c.earth.od = e ? String(e.od) : '';
  c.earth.weight = e?.weight != null ? String(e.weight / 1000) : '';
}

function earthOf(c) {
  if (c.earth?.mode !== 'separate') return null;
  const d = num(c.earth.od), qty = int(c.earth.qty);
  return d > 0 && qty >= 1 ? { d, qty, weight: num(c.earth.weight) } : null;
}

function itemLabel(it) {
  return `${it.cores}C × ${it.size} mm²${it.variant ? ` ${it.variant}` : ''}`;
}

function pickItem(c) {
  const items = LIB_ITEMS[c.product] || [];
  const cores = c.type === 'single' ? 1 : Number(c.cores);
  const match = items.find(it => it.cores === cores && it.size === Number(c.size)) || items.find(it => it.cores === cores) || items[0];
  return match ? match.key : '';
}

function applyLibraryItem(c) {
  const lib = libraryEntry(c);
  if (!lib) return;
  const { product, item } = lib;
  c.size = item.size;
  c.insulation = product.insulation;
  c.conductor = product.conductor;
  if (item.cores === 1) {
    c.type = 'single';
    if (!coreOptions(c).includes(c.cores)) c.cores = 3;
  } else {
    c.type = 'multicore';
    c.cores = item.cores;
  }
  c.od = item.od != null ? String(item.od) : '';
  c.weight = item.weight != null ? String(item.weight / 1000) : '';
}

function productSelect(key, value) {
  const groups = Object.entries(LIB_BRANDS).map(([id, b]) => {
    const opts = LIB_LIST.filter(p => p.brand === id)
      .map(p => `<option value="${esc(p.id)}"${p.id === value ? ' selected' : ''}>${esc(`${b.name} — ${p.name}`)}</option>`);
    return `<optgroup label="${esc(`${b.country} · ${b.name}`)}">${opts.join('')}</optgroup>`;
  });
  return `<select data-key="${esc(key)}"><option value=""${value ? '' : ' selected'}>Generic (manual)</option>${groups.join('')}</select>`;
}

function label(c, idx) {
  return c.tag.trim() || `Row ${idx + 1}`;
}

function cableDesc(c) {
  const lib = libraryEntry(c);
  const brand = lib ? `${lib.brand.name} ${lib.product.name} · ` : '';
  const ins = INSULATION_SHORT[c.insulation] ?? c.insulation;
  const e = c.earth?.mode === 'separate' ? ` + ${int(c.earth.qty) > 1 ? `${int(c.earth.qty)} × ` : ''}E ${c.earth.size} mm²` : '';
  return brand + (c.type === 'multicore'
    ? `${c.cores}C × ${c.size} mm² ${c.conductor}/${ins}`
    : `${c.cores} × 1C × ${c.size} mm² ${c.conductor}/${ins} (${c.formation})`) + e;
}

// ---------- derating ----------

function activeStandard() {
  return DATA.standards[state.derating.standard] ? state.derating.standard : 'IEC';
}

function ambientFactor(std, insulation, t) {
  const spec = DATA.standards[std];
  const formula = (tc, ref) => (t >= tc ? null : { k: Math.round(Math.sqrt((tc - t) / (tc - ref)) * 100) / 100, t, tc, ref });
  if (spec.ambient === 'formula40') return formula(spec.conductorTemp[insulation] ?? INSULATION_TEMP[insulation], 40);
  const table = spec.ambient === 'nec' ? DATA.necAmbient : DATA.ambient;
  // Insulations not tabulated by the standard (e.g. 110 °C) use the square-root basis of the tables.
  if (!table[insulation]) return formula(INSULATION_TEMP[insulation], 30);
  const i = table.temps.findIndex(x => x >= t);
  const k = i < 0 ? null : table[insulation][i];
  return k == null ? null : { k, t: table.temps[i] };
}

function currentCarrying(c) {
  const cores = Number(c.cores);
  return cores <= 3 ? cores : 3 + (state.derating.necNeutral === 'yes' ? 1 : 0);
}

function necAdjust(n) {
  return DATA.necAdjust.find(([max]) => n <= max)[1];
}

function groupingFactor(trayType, arrangement, trays, n) {
  const notes = [];
  let table = DATA.grouping[trayType][isSpacedArr(arrangement) ? 'spaced' : 'touching'];
  if (!table) {
    table = DATA.grouping[trayType].touching;
    notes.push('Spaced arrangement is not tabulated for this tray type in the grouping table; touching values used.');
  }
  const trayKeys = Object.keys(table).map(Number).sort((a, b) => a - b);
  let tk = trayKeys.find(k => k >= trays);
  if (tk == null) {
    tk = trayKeys[trayKeys.length - 1];
    notes.push(`${trays} trays exceeds the grouping table for this arrangement; ${tk}-tray row used — verify.`);
  }
  const row = table[tk];
  const cols = DATA.grouping.cables;
  let i = cols.findIndex(col => col >= n);
  if (i < 0) i = cols.length - 1;
  while (row[i] == null) i--;
  if (cols[i] < n) notes.push(`${n} cables per tray exceeds the grouping table range; ${cols[i]}-cable value used — verify.`);
  return { k: row[i], trays: tk, cables: cols[i], notes };
}

function singleCoreGrouping(spec, c, n) {
  const ins = state.install;
  if (spec.grouping === 'ccc') {
    const s = DATA.necSingle, size = Number(c.size);
    if (size < s.minSize) return null;
    const k = isSpacedArr(ins.arrangement) ? s.spaced : size >= s.largeSize ? s.touchingLarge : s.touching;
    return { k, src: `${spec.name} ${spec.refs.singleCore}` };
  }
  const T = DATA.groupingSingle;
  const table = (T[ins.trayType] ?? T.perforated)[isSpacedArr(ins.arrangement) ? 'trefoil' : 'touching'];
  const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
  const tk = keys.find(k => k >= Number(state.derating.trays)) ?? keys[keys.length - 1];
  const i = Math.min(Math.max(1, n), T.circuits.length) - 1;
  return { k: table[tk][i], src: `${spec.name} ${spec.refs.singleCore} (${T.circuits[i]} circuit(s), ${tk} tray(s))` };
}

function baseIz0(c) {
  if (c.type !== 'multicore' || c.conductor !== 'Cu') return null;
  const i = DATA.sizes.indexOf(Number(c.size));
  if (i < 0) return null;
  return DATA.izMethodE[c.insulation]?.[Number(c.cores) === 2 ? 'two' : 'three'][i] ?? null;
}

function defaultRatingColumn(c, lib) {
  const has = k => lib.item.iz[k] != null;
  const unenclosed = isSpacedArr(state.install.arrangement) ? 'spaced' : 'touching';
  const prefs = c.type === 'single'
    ? (c.formation === 'trefoil'
      ? ['airTrefoil', unenclosed, 'spacedTrefoil', 'airFlat', 'air']
      : ['airFlat', unenclosed, 'air', 'airTrefoil'])
    : [unenclosed, 'air', 'spaced'];
  return prefs.find(has) ?? null;
}

function brandAmbient(product, t) {
  const cat = CABLE_LIBRARY.derating[product.derating];
  const table = cat?.air;
  if (table?.[product.insulation]) {
    const i = table.temps.findIndex(x => x >= t);
    const k = i < 0 ? null : table[product.insulation][i];
    return k == null ? null : { k, src: `${cat.name} air-temperature table (${table.temps[i]} °C)` };
  }
  const tc = product.maxTemp, ref = product.rating.ambient;
  if (t >= tc) return null;
  return { k: Math.round(Math.sqrt((tc - t) / (tc - ref)) * 100) / 100, src: `√((θc − θa)/(θc − ${ref})), θc ${tc} °C` };
}

// Catalogue "troughs" restrict air circulation (solid tray); "racks" are open (perforated tray / ladder).
function brandGrouping(product, c, n) {
  const cat = CABLE_LIBRARY.derating[product.derating];
  if (!cat) return null;
  const spaced = isSpacedArr(state.install.arrangement);
  const support = state.install.trayType === 'unperforated' ? 'troughs' : 'racks';
  let table, cols;
  if (c.type === 'multicore') {
    table = cat.multicore?.[spaced ? 'spaced' : 'touching']?.[support];
    cols = cat.multicore?.cables;
  } else if (spaced) {
    table = cat.singleCore?.[c.formation === 'trefoil' ? 'trefoil' : 'flat']?.[support];
    cols = cat.singleCore?.systems;
  }
  if (!table || !cols?.length || !Object.keys(table).length) return null;
  const trays = Number(state.derating.trays);
  const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
  const tk = keys.find(k => k >= trays) ?? keys[keys.length - 1];
  let i = cols.findIndex(x => x >= n);
  if (i < 0) i = cols.length - 1;
  while (i > 0 && table[tk][i] == null) i--;
  if (table[tk][i] == null) return null;
  return { k: table[tk][i], src: `${cat.name}: ${support}, ${tk} tier(s), ${cols[i]} cable(s)`, beyond: cols[i] < n || tk < trays };
}

function computeDerating() {
  const d = state.derating;
  const std = activeStandard();
  const spec = DATA.standards[std];
  const auto = d.mode === 'auto';
  const circuits = state.cables.reduce((s, c) => s + int(c.runs), 0);
  const amb = num(d.ambient);
  const g = spec.grouping === 'tray'
    ? groupingFactor(state.install.trayType, state.install.arrangement, Number(d.trays), Math.max(1, circuits))
    : null;
  const brandMode = auto && d.izSource === 'brand';
  const ovKey = brandMode ? 'BRAND' : std;

  const rows = state.cables.map(c => {
    let iz0, ca, cg, cx, iz0Auto = null, cgAuto = null;
    let lib = null, col = null, caSrc = '', cgSrc = '', beyond = false;
    if (auto) {
      lib = brandMode ? libraryEntry(c) : null;
      const standardCa = () => (amb == null ? null : ambientFactor(std, c.insulation, amb)?.k ?? null);
      const standardCg = () => (c.type === 'multicore'
        ? { k: g ? g.k : necAdjust(currentCarrying(c)), src: `${spec.name} ${spec.refs.grouping}` }
        : singleCoreGrouping(spec, c, Math.max(1, circuits)));
      if (lib) {
        col = c.ratingCol && lib.item.iz[c.ratingCol] != null ? c.ratingCol : defaultRatingColumn(c, lib);
        iz0Auto = col ? lib.item.iz[col] : null;
        const a = amb == null ? null : brandAmbient(lib.product, amb);
        ca = a?.k ?? null;
        caSrc = a?.src ?? '';
        const bg = brandGrouping(lib.product, c, Math.max(1, circuits));
        if (bg) {
          cgAuto = bg.k; cgSrc = bg.src; beyond = bg.beyond;
        } else {
          const s = standardCg();
          cgAuto = s?.k ?? null; cgSrc = `${s?.src ?? spec.name} (no catalogue table)`;
        }
      } else {
        iz0Auto = spec.iz0 === 'methodE' ? baseIz0(c) : null;
        ca = standardCa();
        const s = standardCg();
        cgAuto = s?.k ?? null;
        caSrc = spec.name; cgSrc = s?.src ?? spec.name;
      }
      iz0 = num(c.iz0Ovr[ovKey]) ?? iz0Auto;
      cg = num(c.cgOvr[ovKey]) ?? cgAuto;
      cx = num(d.cx);
    } else {
      iz0 = num(c.man.iz0);
      ca = num(c.man.ca);
      cg = num(c.man.cg);
      cx = num(c.man.cx);
    }
    const runs = int(c.runs);
    const ib = num(c.ib);
    const k = ca != null && cg != null && cx != null ? ca * cg * cx : null;
    const iz = iz0 != null && k != null ? iz0 * k : null;
    const izTot = iz != null ? iz * runs : null;
    let status = 'input';
    if (izTot != null && ib != null && runs > 0) status = izTot >= ib ? 'ok' : 'fail';
    return {
      c, lib, col, caSrc, cgSrc, beyond, iz0, iz0Auto, ca, cg, cgAuto, cx, k, iz, izTot, ib, runs,
      util: izTot && ib != null ? ib / izTot : null, status,
    };
  });

  return { auto, brandMode, ovKey, std, spec, amb, circuits, g, rows };
}

// ---------- tray section ----------

function groupShape(c, d, earth = null) {
  const r = d / 2;
  const n = perSet(c);
  let shape;
  if (c.type === 'single' && c.formation === 'trefoil' && n >= 3) {
    const circles = [{ x: r, y: r }, { x: 3 * r, y: r }, { x: 2 * r, y: r + d * Math.sqrt(3) / 2 }];
    for (let k = 3; k < n; k++) circles.push({ x: 2 * d + (k - 3) * d + r, y: r });
    shape = { w: 2 * d + (n - 3) * d, h: d * (1 + Math.sqrt(3) / 2), circles };
  } else {
    shape = { w: n * d, h: d, circles: Array.from({ length: n }, (_, k) => ({ x: k * d + r, y: r })) };
  }
  shape.circles.forEach(p => { p.r = r; });
  if (earth) {
    const er = earth.d / 2;
    for (let k = 0; k < earth.qty; k++) shape.circles.push({ x: shape.w + k * earth.d + er, y: er, r: er, earth: true });
    shape.w += earth.qty * earth.d;
    shape.h = Math.max(shape.h, earth.d);
  }
  return shape;
}

function parseWidths(text) {
  return [...new Set(String(text).split(/[,;\s]+/).map(Number).filter(n => n > 0))].sort((a, b) => a - b);
}

function packGroups(groups, width, spaced) {
  const placed = [];
  let x = 0, y = 0, rowH = 0, rows = groups.length ? 1 : 0, prev = null;
  for (const g of groups) {
    let gap = prev && spaced ? spaced * Math.max(prev.d, g.d) : 0;
    if (prev && x + gap + g.w > width + 1e-6) {
      y += rowH; x = 0; rowH = 0; gap = 0; rows++;
    }
    x += gap;
    placed.push({ g, x, y });
    x += g.w;
    rowH = Math.max(rowH, g.h);
    prev = g;
  }
  return { placed, height: y + rowH, rows };
}

// Gap between split trays in the drawing, as a fraction of the tray width.
const TRAY_GAP = 0.15;

// Fills the trays in order: cables go into Tray 1 until its limits are reached, the rest go into the next tray.
function fillTrays(groups, fits) {
  const buckets = [[]];
  for (const g of groups) {
    const cur = buckets[buckets.length - 1];
    if (cur.length && !fits([...cur, g])) buckets.push([g]);
    else cur.push(g);
  }
  return buckets;
}

// Packs each tray separately and places the trays side by side for the drawing.
function packTrays(buckets, width, spaced, edge = 0) {
  const pitch = width * (1 + TRAY_GAP);
  const placed = [], info = [];
  let height = 0, rows = 0;
  buckets.forEach((b, k) => {
    const p = packGroups(b, Math.max(1, width - 2 * edge), spaced);
    const x0 = k * pitch;
    p.placed.forEach(pl => placed.push({ ...pl, x: pl.x + x0 + edge, tray: k }));
    info.push({ x0, height: p.height, rows: p.rows, count: b.length });
    height = Math.max(height, p.height);
    rows = Math.max(rows, p.rows);
  });
  return { placed, height, rows, trays: info };
}

function computeTray() {
  const t = state.tray;
  const spaced = arrangementGap(state.install.arrangement); // gap multiplier: 0, 1 or 2 × De
  const single = t.layering === 'single';
  const depth = Number(t.depth);
  const fill = num(t.fill);
  const spare = num(t.spare) ?? 0;
  const warnings = [];
  const groups = [];
  let area = 0, weight = 0, cables = 0, maxOd = 0, weighed = 0;

  state.cables.forEach((c, idx) => {
    const d = num(c.od);
    const runs = int(c.runs);
    if (!(d > 0) || runs < 1) {
      warnings.push(`${label(c, idx)}: OD and no. of set are required — excluded from tray sizing.`);
      return;
    }
    const n = perSet(c);
    const earth = earthOf(c);
    if (c.earth?.mode === 'separate' && !earth) warnings.push(`${label(c, idx)}: separate earth needs OD and quantity — earth excluded.`);
    const shape = groupShape(c, d, earth);
    const gArea = n * Math.PI * d * d / 4 + (earth ? earth.qty * Math.PI * earth.d * earth.d / 4 : 0);
    for (let run = 0; run < runs; run++) groups.push({ idx, run, runs, d, area: gArea, ...shape });
    area += runs * n * Math.PI * d * d / 4;
    cables += runs * n;
    maxOd = Math.max(maxOd, d);
    const w = num(c.weight);
    if (w != null) { weight += runs * n * w; weighed += runs * n; }
    if (earth) {
      area += runs * earth.qty * Math.PI * earth.d * earth.d / 4;
      cables += runs * earth.qty;
      maxOd = Math.max(maxOd, earth.d);
      if (earth.weight != null) { weight += runs * earth.qty * earth.weight; weighed += runs * earth.qty; }
    }
  });

  const layerWidth = groups.reduce((s, g, i) => s + g.w + (spaced && i > 0 ? spaced * Math.max(g.d, groups[i - 1].d) : 0), 0);
  const factor = 1 + spare / 100;
  // Clear distance kept between the outer cables and each side rail (single and multi-layer).
  const edge = Math.max(0, num(t.edge) ?? 0);
  const edges = 2 * edge;
  const widthBySingleLayer = layerWidth * factor + edges;
  // Fill ratio is checked against the usable width (tray width minus edge clearance on both sides).
  const widthByFill = fill > 0 ? area * factor / (fill / 100 * depth) + edges : null;
  if (!(fill > 0)) warnings.push('Max fill ratio must be greater than 0.');

  const required = !groups.length ? null : single ? Math.max(widthBySingleLayer, widthByFill ?? 0) : widthByFill;
  const governing = single && widthBySingleLayer >= (widthByFill ?? 0) ? 'Single-layer width' : 'Fill ratio';
  // Ratio of usable capacity to installed cables; spare available = ratio − 1.
  // n = number of trays side by side; edge clearance is deducted on every tray.
  const capacity = (w, n = 1) => {
    const byFill = fill > 0 ? n * Math.max(0, w - edges) * (fill / 100) * depth / area : Infinity;
    return single ? Math.min(n * Math.max(0, w - edges) / layerWidth, byFill) : byFill;
  };

  const widths = parseWidths(t.widths);
  if (!widths.length) warnings.push('Enter at least one standard tray width.');
  // True when a set of cable groups meets all limits (single layer, fill ratio, spare) in one tray of width w.
  const fitsIn = w => list => {
    const lw = list.reduce((sum, g, i) => sum + g.w + (spaced && i > 0 ? spaced * Math.max(g.d, list[i - 1].d) : 0), 0);
    const a = list.reduce((sum, g) => sum + g.area, 0);
    if (single && lw * factor > w - edges + 1e-9) return false;
    if (fill > 0 && a * factor > (fill / 100) * (w - edges) * depth + 1e-9) return false;
    return true;
  };
  let autoW = null, autoTrays = 1, buckets = [groups];
  if (widths.length && required != null) {
    autoW = widths.find(w => w >= required - 1e-9) ?? null;
    if (autoW == null) {
      autoW = widths[widths.length - 1];
      buckets = fillTrays(groups, fitsIn(autoW));
      autoTrays = buckets.length;
      warnings.push(`Required width exceeds the largest standard tray: ${autoTrays} × ${autoW} mm trays needed (filled in order).`);
    }
  }

  const manual = t.widthMode === 'manual';
  const manualW = num(t.manualWidth);
  const selW = manual ? (manualW > 0 ? manualW : null) : autoW;
  const manualSets = Math.max(1, Math.floor(Number(t.manualSets) || 1));
  // Number of trays needed when cables are filled in order into trays of width w.
  const setsFor = w => {
    const b = fillTrays(groups, fitsIn(w));
    return { n: b.length, buckets: b, possible: b.every(fitsIn(w)) };
  };
  const trays = manual ? manualSets : autoTrays;
  let manualFill = null;
  if (manual && selW && groups.length) {
    manualFill = setsFor(selW);
    buckets = manualFill.buckets.slice(0, trays);
    // Cables that do not fit in the selected number of trays are shown overflowing in the last tray.
    if (manualFill.n > trays) buckets[trays - 1] = manualFill.buckets.slice(trays - 1).flat();
    while (buckets.length < trays) buckets.push([]);
  }

  const totalW = selW && groups.length ? selW * trays : null;
  const usable = w => Math.max(1e-9, w - edges);
  const fillPct = totalW ? area / (usable(selW) * trays * depth) * 100 : null;
  const spareAvail = totalW ? (capacity(selW, trays) - 1) * 100 : null;
  const maxLoad = num(t.maxLoad);
  const loadOk = maxLoad != null && weighed ? weight <= maxLoad : null;
  const pack = totalW ? packTrays(trays > 1 || manual ? buckets : [groups], selW, spaced, edge) : null;

  let verdict = null;
  if (manual && totalW && required != null && manualFill) {
    if (!manualFill.possible) {
      verdict = { status: 'fail', label: 'UNDERSIZED', text: 'a single cable group does not fit in this tray width' };
    } else if (manualFill.n > trays) {
      verdict = { status: 'fail', label: 'UNDERSIZED', text: `${manualFill.n} × ${selW} mm trays needed — ${trays} set(s) selected` };
    } else if (manualFill.n < trays) {
      verdict = { status: 'warn', label: 'OVERSIZED', text: `only ${manualFill.n} tray(s) needed at ${selW} mm` };
    } else if (trays === 1 && autoTrays === 1 && autoW != null && autoW < selW) {
      verdict = { status: 'warn', label: 'OVERSIZED', text: `${autoW} mm is the smallest adequate standard width` };
    } else {
      verdict = { status: 'ok', label: 'ADEQUATE', text: `${trays} × ${selW} mm meets the limits incl. spare (filled in order)` };
    }
  } else if (totalW && required != null) {
    if (totalW < required - 1e-9) {
      const reason = single && totalW < layerWidth + edges ? 'cables do not fit in a single layer'
        : fill > 0 && fillPct > fill ? 'fill ratio limit exceeded'
        : `spare capacity below the required ${fmt(spare, 0)}%`;
      verdict = { status: 'fail', label: 'UNDERSIZED', text: reason };
    } else if (manual && autoTrays === 1 && autoW != null && autoW < selW) {
      verdict = { status: 'warn', label: 'OVERSIZED', text: `${autoW} mm is the smallest adequate standard width` };
    } else {
      verdict = { status: 'ok', label: 'ADEQUATE', text: selW === autoW ? 'smallest adequate standard width' : 'meets required width incl. spare' };
    }
  }

  const checkWidths = manual && selW && !widths.includes(selW) ? [...widths, selW].sort((a, b) => a - b) : widths;
  const comparison = required == null ? [] : checkWidths.map(w => {
    const f = setsFor(w);
    const sets = f.possible ? f.n : null;
    const ok = sets != null && (!manual || sets <= manualSets);
    return { w, sets, fillPct: area / (usable(w) * (sets ?? 1) * depth) * 100, spare: (capacity(w, sets ?? 1) - 1) * 100, ok };
  });

  if (maxOd > depth) warnings.push(`Largest cable OD (${fmt(maxOd, 1)} mm) exceeds tray depth (${depth} mm).`);
  if (weighed && weighed < cables) warnings.push('Weight not entered for some cables — total weight is incomplete.');
  if (loadOk === false) warnings.push(`Cable weight ${fmt(weight, 1)} kg/m exceeds tray load rating ${fmt(maxLoad, 1)} kg/m.`);
  if (single && pack && pack.rows > 1) warnings.push('Cables do not fit in a single layer at the selected width — overflow is shown stacked.');
  if (!single) {
    warnings.push('Multi-layer laying: tray grouping factors assume a single layer — use Manual derating with bunched-cable factors.');
    if (pack && pack.height > depth) warnings.push('Indicative arrangement exceeds side rail height — consider a deeper or wider tray.');
  }
  if (activeStandard() === 'NEC') warnings.push('NEC selected: tray fill per NEC 392.22 is not evaluated — the generic fill-ratio method is used.');

  return {
    groups, area, weight, weighed, cables, maxOd, edge, edges, layerWidth, widthBySingleLayer, widthByFill, required, governing,
    autoW, autoTrays, manual, manualSets, selW, trays, totalW, depth, fill, spare, fillPct, spareAvail, verdict, comparison,
    maxLoad, loadOk, pack, single, warnings,
  };
}

// ---------- views ----------

function renderConfig() {
  const rows = state.cables.map((c, i) => {
    const k = `c.${c.id}`;
    const libOd = libraryOd(c);
    const lib = libraryEntry(c);
    const locked = Boolean(lib);
    const itemCell = c.product
      ? select(`${k}.item`, c.item, (LIB_ITEMS[c.product] || []).map(it => [it.key, itemLabel(it)]))
      : '<span class="muted">—</span>';
    return `<tr>
      <td class="num muted">${i + 1}</td>
      <td>${input(`${k}.tag`, c.tag, { mode: 'text', cls: 'w-tag' })}</td>
      <td>${productSelect(`${k}.product`, c.product)}</td>
      <td>${itemCell}</td>
      <td>${select(`${k}.type`, c.type, CABLE_TYPES, locked)}</td>
      <td>${c.type === 'single' ? select(`${k}.formation`, c.formation, FORMATIONS) : '<span class="muted">—</span>'}</td>
      <td>${input(`${k}.runs`, c.runs, { mode: 'numeric', cls: int(c.runs) >= 1 ? '' : 'invalid' })}</td>
      <td>${select(`${k}.cores`, c.cores, coreOptions(c).map(n => [n, n]), locked && c.type !== 'single')}</td>
      <td>${select(`${k}.size`, c.size, (DATA.sizes.includes(Number(c.size)) ? DATA.sizes : [...DATA.sizes, Number(c.size)].sort((a, b) => a - b)).map(s => [s, s]), locked)}</td>
      <td>${select(`${k}.conductor`, c.conductor, CONDUCTORS, locked)}</td>
      <td>${select(`${k}.insulation`, c.insulation, INSULATIONS, locked)}</td>
      <td>${input(`${k}.od`, c.od, { cls: num(c.od) > 0 ? '' : 'invalid', placeholder: lib ? 'not in datasheet' : libOd ? String(libOd) : 'enter' })}</td>
      <td>${input(`${k}.weight`, c.weight, { placeholder: 'optional' })}</td>
      <td><div class="earth-cell">${select(`${k}.earth.mode`, c.earth.mode, EARTH_MODES)}${c.earth.mode === 'separate' ? `
        ${select(`${k}.earth.size`, c.earth.size, DATA.sizes.filter(s => s <= 300).map(s => [s, `${s} mm²`]))}
        ${input(`${k}.earth.od`, c.earth.od, { cls: num(c.earth.od) > 0 ? '' : 'invalid', placeholder: 'OD mm', title: 'Earth cable OD (mm)' })}
        ${input(`${k}.earth.weight`, c.earth.weight, { placeholder: 'kg/m', title: 'Earth cable weight (kg/m)' })}
        ${input(`${k}.earth.qty`, c.earth.qty, { mode: 'numeric', cls: `w-qty${int(c.earth.qty) >= 1 ? '' : ' invalid'}`, title: 'Earth cables per set' })}` : ''}</div></td>
      <td>${input(`${k}.ib`, c.ib)}</td>
      <td><button class="icon-btn" data-action="delete" data-id="${c.id}" title="Remove cable" aria-label="Remove cable">×</button></td>
    </tr>`;
  }).join('');

  const r = computeTray();
  return `<section class="card">
    <div class="card-head">
      <h2>Cable Schedule/list</h2>
      <div class="toolbar">
        <button class="btn primary" data-action="add">+ Add cable</button>
        <button class="btn" data-action="example">Load example</button>
        <button class="btn" data-action="clear">Clear all</button>
      </div>
    </div>
    <div class="table-wrap"><table>
      <thead><tr>
        <th class="num">#</th><th>Tag</th><th>Datasheet (brand — product)</th><th>Item</th><th>Type</th><th>Formation</th><th>No. of set</th><th>Cores / set</th><th>Size (mm²)</th>
        <th>Cond.</th><th>Insulation</th><th>OD (mm)</th><th>Weight (kg/m)</th><th>Earth (size · OD · kg/m · qty/set)</th><th>Ib (A)</th><th></th>
      </tr></thead>
      <tbody>${rows || '<tr><td colspan="16" class="empty">No cables. Click “+ Add cable”.</td></tr>'}</tbody>
    </table></div>
    <div class="summary">
      <span>Circuits: <strong>${r.groups.length}</strong></span>
      <span>Physical cables: <strong>${r.cables}</strong></span>
      <span>Total cable area: <strong>${fmt(r.area, 0)} mm²</strong></span>
      <span>Total weight: <strong>${r.weighed ? `${fmt(r.weight, 1)} kg/m` : '—'}</strong></span>
    </div>
    <p class="hint">
      <b>Cores / set</b>: conductors in a multicore cable, or number of single-core cables per circuit (e.g. 3 phases + N = 4).
      <b>No. of set</b>: parallel cables/sets per circuit. <b>Ib</b>: total design current of the circuit. <b>Weight</b>: per cable.
      <b>Earth</b>: choose “Separate cable” when the protective earth runs as its own cable (size may differ from the phase conductors); it is included in tray width, fill and weight but not in derating. OD/weight auto-fill from the same brand where available.
      Select a <b>datasheet</b> to fill OD, weight, insulation and (in Derating) Iz0 from the manufacturer — browse them in the <b>Cable Data Sheet Library</b> tab. “Generic” uses indicative ODs (0.6/1 kV Cu XLPE, single-core and 4-core) — replace with manufacturer data.
    </p>
  </section>`;
}

function renderLibrary() {
  const L = state.library;
  const brands = LIB_BRANDS;
  const q = L.q.trim().toLowerCase();
  const products = LIB_LIST.filter(p => {
    const b = brands[p.brand];
    if (L.country && b.country !== L.country) return false;
    if (L.brand && p.brand !== L.brand) return false;
    return !q || `${b.name} ${p.name} ${p.construction} ${p.standard} ${INSULATION_SHORT[p.insulation]}`.toLowerCase().includes(q);
  });
  const countries = [...new Set(Object.values(brands).map(b => b.country))];
  const brandOpts = Object.entries(brands).filter(([, b]) => !L.country || b.country === L.country).map(([id, b]) => [id, b.name]);
  const itemCount = LIB_LIST.reduce((s, p) => s + LIB_ITEMS[p.id].length, 0);

  const rows = products.map(p => {
    const b = brands[p.brand];
    const items = LIB_ITEMS[p.id];
    const sizes = items.map(it => it.size);
    const cores = [...new Set(items.map(it => `${it.cores}C`))].join(', ');
    const hasIz = items.some(it => Object.values(it.iz).some(v => v != null));
    return `<tr class="${p.id === L.selected ? 'selected' : ''}">
      <td><span class="tag">${esc(b.country)}</span></td>
      <td><strong>${esc(b.name)}</strong>${p.user ? ' <span class="tag imported">Imported</span>' : ''}</td>
      <td>${esc(p.name)}<br><small class="muted">${esc(p.construction)}</small></td>
      <td>${esc(INSULATION_SHORT[p.insulation])} · ${p.maxTemp} °C</td>
      <td>${esc(cores)} · ${Math.min(...sizes)}–${Math.max(...sizes)} mm²</td>
      <td>${hasIz ? pill('ok', `Iz0 @ ${p.rating.ambient} °C`) : pill('warn', 'No ratings')}</td>
      <td>${p.derating ? pill('ok', 'Ca / Cg tables') : '<span class="muted">Standard</span>'}</td>
      <td><button class="btn small" data-action="libview" data-id="${esc(p.id)}">View</button>${p.user ? ` <button class="icon-btn" data-action="libdelete" data-id="${esc(p.id)}" title="Remove imported datasheet" aria-label="Remove imported datasheet">×</button>` : ''}</td>
    </tr>`;
  }).join('');

  return `<div class="kpis">
      ${kpi('Brands', Object.keys(brands).length, countries.join(' · '))}
      ${kpi('Products', LIB_LIST.length, `${state.userLibrary.length} imported`)}
      ${kpi('Cable items', itemCount, 'sizes × core configurations')}
      ${kpi('Catalogue derating tables', Object.keys(CABLE_LIBRARY.derating).length, Object.values(CABLE_LIBRARY.derating).map(d => d.name).join(' · '))}
    </div>
    <section class="card">
      <div class="card-head">
        <h2>Datasheets</h2>
        <div class="toolbar filters">
          ${select('library.country', L.country, [['', 'All countries'], ...countries.map(c => [c, c])])}
          ${select('library.brand', L.brand, [['', 'All brands'], ...brandOpts])}
          ${input('library.q', L.q, { mode: 'search', placeholder: 'Search product, insulation, standard…' })}
        </div>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>Country</th><th>Brand</th><th>Product</th><th>Insulation</th><th>Range</th><th>Current ratings</th><th>Derating</th><th></th></tr></thead>
        <tbody>${rows || '<tr><td colspan="8" class="empty">No datasheets match the filters.</td></tr>'}</tbody>
      </table></div>
    </section>
    ${masterCard()}
    ${importCard()}
    ${libraryDetail(LIB_PRODUCTS[L.selected])}`;
}

function masterCard() {
  const m = masterMessage, meta = MASTER_META;
  const msg = !m ? '' : `<div class="import-msg ${m.ok ? 'ok' : 'fail'}">${esc(m.text)}${m.errors?.length ? `<ul>${m.errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}</div>`;
  const status = meta
    ? `${pill('ok', 'Excel data bank')} <strong>${esc(meta.file)}</strong> · imported ${esc(new Date(meta.importedAt).toLocaleString('en-GB'))}
       · ${meta.brands} brands · ${meta.products} products · ${meta.items} cable items
       ${meta.groupTables?.length ? `<br><small class="muted">Group derating tables: ${esc(meta.groupTables.join(', '))}</small>` : ''}`
    : `${pill('warn', 'Built-in data')} The app uses its built-in library. Link <code>Cable-Data-Bank.xlsx</code> to use the Excel data bank.`;
  return `<section class="card">
    <div class="card-head">
      <h2>Excel cable data bank</h2>
      <div class="toolbar">
        <a class="btn" href="Cable-Data-Bank.xlsx" download>Data bank template</a>
        ${meta ? '<button class="btn" data-action="xlsxreset">Use built-in data</button>' : ''}
        ${MASTER_HANDLE ? `<button class="btn" data-action="xlsxreload" title="Re-read ${esc(MASTER_HANDLE.name)}">Reload linked Excel</button>` : ''}
        <button class="btn primary" data-action="xlsxlink">Link / import Excel</button>
        <input type="file" id="xlsx-file" accept=".xlsx,${XL_MIME}" hidden>
      </div>
    </div>
    ${msg}
    <p>${status}</p>
    <p class="hint">
      One tab per brand (cable type, OD, weight, ratings) + <b>Group_Derating</b> (main derating reference) + <b>Ambient_Derating</b> (assessment).
      Add a brand by copying the “_New Brand Template” tab; add a cable type by typing below the last row of the brand tab.
      After saving in Excel, click <b>Reload linked Excel</b> (Edge / Chrome remember the file) or <b>Link / import Excel</b> again.
      Keep the header names unchanged. The data is stored in this browser.
    </p>
  </section>`;
}

function importCard() {
  const m = libraryMessage;
  const msg = !m ? '' : `<div class="import-msg ${m.ok ? 'ok' : 'fail'}">${esc(m.text)}${m.errors?.length ? `<ul>${m.errors.map(e => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}</div>`;
  return `<section class="card">
    <div class="card-head">
      <h2>Quick import (CSV)</h2>
      <div class="toolbar">
        <button class="btn" data-action="csvtemplate">Download template</button>
        <label class="btn">Import CSV<input type="file" id="csv-file" accept=".csv,text/csv" hidden></label>
      </div>
    </div>
    ${msg}
    <p class="hint">
      One row per cable item; rows with the same <b>brand</b> + <b>product</b> form one datasheet (re-importing replaces it).
      Required: <code>brand, product, insulation (PVC | XLPE | X110), cores, size_mm2</code>. Optional: <code>od_mm, weight_kg_km</code>, ratings in A
      (<code>${Object.keys(CSV_RATINGS).join(', ')}</code>), <code>rating_ambient_c</code> (default 30), <code>derating_table</code> (${Object.keys(CABLE_LIBRARY.derating).join(' | ')}),
      <code>source_url</code>. Comma or semicolon separated; decimal comma accepted. Imported datasheets are stored in this browser.
    </p>
  </section>`;
}

// ---------- CSV ----------

function parseCsv(text) {
  text = text.replace(/^\uFEFF/, '');
  const firstLine = text.split(/\r?\n/, 1)[0];
  const delim = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += ch;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.some(v => v.trim() !== ''));
}

function slug(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
}

function normInsulation(v) {
  const s = String(v).toUpperCase().replace(/[\s_]/g, '');
  if (['PVC', 'V-75', 'V75', 'V-90', 'V90', 'NYY'].includes(s)) return 'PVC';
  if (['XLPE', 'X-90', 'X90', 'XLPE90', 'N2XY'].includes(s)) return 'XLPE';
  if (['X110', 'X-110', 'X-HF-110', 'XHF110', 'XLPE110', 'XLPE-110'].includes(s)) return 'X110';
  return null;
}

function importCsv(text) {
  const rows = parseCsv(text);
  if (rows.length < 2) return { ok: false, text: 'The file has no data rows.' };
  const head = rows[0].map(h => h.trim().toLowerCase());
  const col = name => head.indexOf(name);
  const missing = ['brand', 'product', 'insulation', 'cores', 'size_mm2'].filter(n => col(n) < 0);
  if (missing.length) return { ok: false, text: `Missing required column(s): ${missing.join(', ')}. Use “Download template” for the expected header.` };

  const errors = [];
  const groups = new Map();
  rows.slice(1).forEach((r, i) => {
    const line = i + 2;
    const get = name => (col(name) < 0 ? '' : (r[col(name)] ?? '').trim());
    const brand = get('brand'), product = get('product');
    const insulation = normInsulation(get('insulation'));
    const cores = int(get('cores')), size = num(get('size_mm2'));
    if (!brand || !product) return errors.push(`Row ${line}: brand and product are required.`);
    if (!insulation) return errors.push(`Row ${line}: insulation “${get('insulation')}” not recognised (use PVC, XLPE or X110).`);
    if (cores < 1 || cores > 5) return errors.push(`Row ${line}: cores must be 1–5.`);
    if (!(size > 0)) return errors.push(`Row ${line}: size_mm2 must be a positive number.`);
    const key = `${brand.toLowerCase()}|${product.toLowerCase()}`;
    if (!groups.has(key)) {
      const url = get('source_url');
      const ambient = num(get('rating_ambient_c')) ?? 30;
      const derating = get('derating_table').toLowerCase();
      groups.set(key, {
        brandName: brand, country: get('country') || '—', name: product, construction: get('construction') || product,
        insulation, maxTemp: num(get('max_temp_c')) ?? INSULATION_TEMP[insulation], conductor: get('conductor') === 'Al' ? 'Al' : 'Cu',
        standard: get('standard') || '—', source: /^https?:\/\//i.test(url) ? url : '',
        rating: { ambient, stated: true, note: get('rating_note') || `Ratings at ${ambient} °C (imported)` },
        derating: CABLE_LIBRARY.derating[derating] ? derating : null, rows: [],
      });
    }
    const ratings = {};
    Object.entries(CSV_RATINGS).forEach(([csvName, k]) => { ratings[k] = num(get(csvName)); });
    groups.get(key).rows.push({ cores, size, variant: get('variant') || null, od: num(get('od_mm')), weight: num(get('weight_kg_km')), ratings });
  });

  const imported = [...groups.values()].map(g => {
    const builtIn = Object.entries(CABLE_LIBRARY.brands).find(([, b]) => b.name.toLowerCase() === g.brandName.toLowerCase() || b.name.toLowerCase().startsWith(`${g.brandName.toLowerCase()} `));
    const brand = builtIn ? builtIn[0] : `u-${slug(g.brandName)}`;
    const tables = [...new Set(g.rows.map(r => r.cores))].sort((a, b) => a - b).map(cores => {
      const rs = g.rows.filter(r => r.cores === cores);
      const columns = Object.values(CSV_RATINGS).filter(k => rs.some(r => r.ratings[k] != null));
      return { cores, columns, rows: rs.map(r => [r.size, r.variant, r.od, r.weight, ...columns.map(k => r.ratings[k])]) };
    });
    return {
      id: `user-${slug(g.brandName)}-${slug(g.name)}`, user: true, brand, brandInfo: { name: g.brandName, country: g.country },
      name: g.name, construction: g.construction, insulation: g.insulation, maxTemp: g.maxTemp, conductor: g.conductor,
      standard: g.standard, source: g.source, sourceNote: 'Imported from CSV', rating: g.rating, derating: g.derating, tables,
    };
  });

  if (imported.length) {
    const ids = new Set(imported.map(p => p.id));
    state.userLibrary = [...state.userLibrary.filter(p => !ids.has(p.id)), ...imported];
    rebuildLibrary(state.userLibrary);
    state.library.selected = imported[0].id;
  }
  const items = imported.reduce((s, p) => s + p.tables.reduce((t, tb) => t + tb.rows.length, 0), 0);
  return {
    ok: imported.length > 0,
    text: imported.length ? `Imported ${imported.length} datasheet(s), ${items} cable item(s).${errors.length ? ` ${errors.length} row(s) skipped:` : ''}` : 'Nothing imported.',
    errors: errors.slice(0, 12),
  };
}

function csvCell(v) {
  let s = v == null ? '' : String(v);
  // Neutralise spreadsheet formula injection in text cells.
  if (/^[=+\-@]/.test(s) && !/^-?\d/.test(s)) s = `'${s}`;
  return /[",;\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function libraryCsv(products, rowFilter = () => true) {
  const lines = [CSV_COLUMNS.join(',')];
  products.forEach(p => {
    const b = LIB_BRANDS[p.brand];
    LIB_ITEMS[p.id].filter(it => rowFilter(p, it)).forEach(it => {
      const rec = {
        brand: b.name, country: b.country, product: p.name, construction: p.construction, insulation: p.insulation,
        max_temp_c: p.maxTemp, conductor: p.conductor, standard: p.standard, rating_ambient_c: p.rating.ambient,
        rating_note: p.rating.note, source_url: p.source, derating_table: p.derating ?? '', cores: it.cores, size_mm2: it.size,
        variant: it.variant ?? '', od_mm: it.od, weight_kg_km: it.weight,
      };
      Object.entries(CSV_RATINGS).forEach(([csvName, k]) => { rec[csvName] = it.iz[k]; });
      lines.push(CSV_COLUMNS.map(c => csvCell(rec[c])).join(','));
    });
  });
  return lines.join('\r\n');
}

function downloadText(name, text) {
  downloadBlob(name, new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' }));
}

function downloadBlob(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---------- Excel master data ----------

function showMasterMessage(m) {
  masterMessage = m;
  state.tab = 'library';
  render();
}

async function importMasterFile(file) {
  try {
    if (file.size > 20e6) throw new Error('File is larger than 20 MB.');
    const { master, errors } = parseMaster(await readXlsx(await file.arrayBuffer()), file.name);
    try {
      localStorage.setItem(MASTER_KEY, JSON.stringify(master));
    } catch {
      throw new Error('Browser storage is full — the workbook could not be saved.');
    }
    const { brands, products, items, groupTables } = master.meta;
    sessionStorage.setItem(MASTER_MSG_KEY, JSON.stringify({
      ok: true,
      text: `Linked ${file.name}: ${brands} brands, ${products} products, ${items} cable items, ${groupTables.length} group derating tables.${errors.length ? ` ${errors.length} warning(s):` : ''}`,
      errors: errors.slice(0, 20),
    }));
    state.tab = 'library';
    save();
    location.reload();
  } catch (err) {
    showMasterMessage({ ok: false, text: `Excel import failed: ${err.message}` });
  }
}

async function linkMaster() {
  if (!window.showOpenFilePicker) {
    document.getElementById('xlsx-file')?.click();
    return;
  }
  let handle;
  try {
    [handle] = await window.showOpenFilePicker({ types: [{ description: 'Excel workbook', accept: { [XL_MIME]: ['.xlsx'] } }] });
  } catch (err) {
    if (err.name !== 'AbortError') document.getElementById('xlsx-file')?.click();
    return;
  }
  await saveMasterHandle(handle);
  try {
    await importMasterFile(await handle.getFile());
  } catch (err) {
    showMasterMessage({ ok: false, text: `Could not read ${handle.name}: ${err.message}` });
  }
}

async function reloadMaster() {
  const h = MASTER_HANDLE;
  if (!h) return;
  try {
    if ((await h.queryPermission({ mode: 'read' })) !== 'granted' && (await h.requestPermission({ mode: 'read' })) !== 'granted') {
      throw new Error('permission to read the file was not granted.');
    }
    await importMasterFile(await h.getFile());
  } catch (err) {
    showMasterMessage({ ok: false, text: `Could not reload ${h.name}: ${err.message} If the file was moved or renamed, use Link / import Excel.` });
  }
}

function libraryDetail(p) {
  if (!p) return '';
  const b = LIB_BRANDS[p.brand];
  const tables = p.tables.map(t => {
    const head = t.columns.map(col => `<th class="num">${esc(CABLE_LIBRARY.columnLabels[col])} (A)</th>`).join('');
    const rows = LIB_ITEMS[p.id].filter(it => it.cores === t.cores).map(it => `<tr>
      <td class="num">${it.size}</td><td>${esc(it.variant ?? '')}</td>
      <td class="num">${fmt(it.od, 1)}</td><td class="num">${it.weight != null ? fmt(it.weight, 0) : '—'}</td>
      ${t.columns.map(col => `<td class="num">${it.iz[col] ?? '—'}</td>`).join('')}
    </tr>`).join('');
    return `<h3>${t.cores === 1 ? 'Single core' : `${t.cores} cores`}</h3>
      <div class="table-wrap"><table>
        <thead><tr><th class="num">Size (mm²)</th><th>Variant</th><th class="num">OD (mm)</th><th class="num">Weight (kg/km)</th>${head}</tr></thead>
        <tbody>${rows}</tbody>
      </table></div>`;
  }).join('');
  const cat = p.derating ? CABLE_LIBRARY.derating[p.derating] : null;
  return `<section class="card">
    <div class="card-head">
      <div>
        <span class="eyebrow">${esc(b.country)} · ${esc(b.company)}</span>
        <h2 class="title-lg">${esc(b.name)} — ${esc(p.name)}</h2>
      </div>
      ${p.source ? `<a class="btn" href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">Open datasheet ↗</a>` : ''}
    </div>
    <div class="kpis">
      ${kpi('Construction', esc(p.construction))}
      ${kpi('Insulation', `${esc(INSULATION_SHORT[p.insulation])} · ${p.maxTemp} °C`, esc(p.conductor))}
      ${kpi('Standard', esc(p.standard))}
      ${kpi('Rating basis', `${p.rating.ambient} °C`, esc(p.rating.note))}
      ${kpi('Derating tables', cat ? esc(cat.name) : 'Standard', cat ? esc(cat.source) : 'no catalogue Ca / Cg tables')}
    </div>
    ${tables}
    <p class="hint">Source: ${esc(p.sourceNote)}. Values transcribed from the manufacturer datasheet — verify against the latest issue before use.</p>
  </section>`;
}

function deratingNotes(res) {
  const ins = state.install, spec = res.spec;
  const caX = res.amb == null ? null : ambientFactor(res.std, 'XLPE', res.amb);
  const caP = res.amb == null ? null : ambientFactor(res.std, 'PVC', res.amb);
  const has = pred => state.cables.some(pred);
  const notes = res.g ? [...res.g.notes] : [];
  if (res.amb == null) notes.push('Enter the ambient air temperature.');
  else {
    if (!caP && has(c => c.insulation === 'PVC')) notes.push(`Ambient temperature is outside the ${spec.refs.ambient} range for PVC.`);
    if (!caX && has(c => c.insulation === 'XLPE')) notes.push(`Ambient temperature is outside the ${spec.refs.ambient} range for XLPE.`);
  }
  if (spec.iz0 !== 'methodE') {
    if (!res.brandMode || res.rows.some(r => !r.lib)) notes.push(`${res.brandMode ? 'Cables without a datasheet' : 'Every cable'}: enter Iz0 — ${spec.refs.iz0}.`);
  } else {
    if (ins.trayType === 'unperforated') notes.push('Unperforated tray: reference method is C — verify the Iz0 basis (auto Iz0 uses method E).');
    if (has(c => c.conductor === 'Al')) notes.push('Aluminium conductors: enter Iz0 manually.');
  }
  if (res.g && state.tray.layering === 'multi') notes.push('Multi-layer laying is selected in Tray Section — tray grouping factors assume a single layer.');
  if (res.brandMode) {
    const used = [...new Set(res.rows.filter(r => r.lib).map(r => r.lib.product))];
    used.forEach(p => notes.push(`${LIB_BRANDS[p.brand].name} ${p.name}: Iz0 from datasheet — ${p.rating.note}. ${p.derating ? `Ca / Cg from the ${CABLE_LIBRARY.derating[p.derating].name} derating tables.` : `Ca by √((θc − θa)/(θc − ${p.rating.ambient})); Cg from ${spec.name} (no catalogue table).`}`));
    if (res.rows.some(r => !r.lib)) notes.push(`Cables without a datasheet use ${spec.name}.`);
    if (res.rows.some(r => r.lib && r.lib.product.derating && r.c.type === 'single' && !isSpacedArr(ins.arrangement))) notes.push(`Catalogue tables cover spaced single-core systems only — touching single-core circuits use ${spec.name} ${spec.refs.singleCore}.`);
    if (res.rows.some(r => r.beyond)) notes.push('Some circuits exceed the catalogue grouping table range — the last tabulated value is used; verify.');
  } else if (has(c => c.type === 'single') && spec.iz0 === 'methodE') {
    notes.push(`Single-core circuits: enter Iz0 (${spec.refs.singleCore} reference method F) or use Cable datasheet (brand) as the Iz0 source.`);
  }
  if (has(c => c.type === 'single')) {
    if (spec.grouping === 'ccc') {
      if (has(c => c.type === 'single' && Number(c.size) < DATA.necSingle.minSize)) notes.push(`${spec.refs.singleCore}: single conductors smaller than 1/0 AWG (≈ 50 mm²) are not covered — enter Cg.`);
      notes.push(`${spec.refs.singleCore}: Cg = ${isSpacedArr(ins.arrangement) ? '1.00 (spaced ≥ one diameter)' : '0.65 (1/0–500 kcmil) / 0.75 (≥ 600 kcmil)'} of the Table 310.17 free-air ampacity — Iz0 must be a free-air rating.`);
    } else {
      if (ins.trayType === 'unperforated') notes.push(`${spec.refs.singleCore} covers perforated trays and ladders only — perforated values used for the unperforated tray; verify.`);
      if (Number(state.derating.trays) > 3) notes.push(`${spec.refs.singleCore}: more than 3 trays not tabulated — 3-tray row used; verify.`);
      if (res.circuits > 3) notes.push(`${spec.refs.singleCore}: ${res.circuits} circuits exceed the table range — 3-circuit value used; verify.`);
      if (isSpacedArr(ins.arrangement) && has(c => c.type === 'single' && c.formation === 'flat')) notes.push(`${spec.refs.singleCore}: spaced flat single-core circuits use the spaced trefoil values; verify.`);
    }
  }
  notes.push(...spec.notes);
  return notes;
}

function autoPanel(res) {
  const d = state.derating, ins = state.install, spec = res.spec;
  const caX = res.amb == null ? null : ambientFactor(res.std, 'XLPE', res.amb);
  const caP = res.amb == null ? null : ambientFactor(res.std, 'PVC', res.amb);
  const notes = deratingNotes(res);

  const caSub = r => {
    if (!r) return '';
    if (spec.ambient === 'formula40') return `θc ${r.tc} °C, reference 40 °C`;
    return spec.ambient === 'nec' ? `${r.t} °C band` : `at ${r.t} °C`;
  };
  const groupingField = res.g
    ? field('Number of trays (vertical stack)', select('derating.trays', d.trays, [1, 2, 3, 4, 5, 6].map(n => [n, n])))
    : field('Neutral counted as current-carrying', select('derating.necNeutral', d.necNeutral, NEUTRAL_OPTIONS), 'NEC 310.15(E)');
  const groupingKpi = res.g
    ? kpi(`Cg multicore · ${spec.refs.grouping}`, fmt(res.g.k), `${res.g.trays} tray(s), ${res.g.cables}-cable column`)
    : kpi(`Cg multicore · ${spec.refs.grouping}`, 'per cable', 'from current-carrying conductors in each cable');

  return `<div class="grid">
      ${field('Iz0 / Cg source', select('derating.izSource', d.izSource, IZ_SOURCES), 'Datasheet: cables with a selected brand product')}
      ${field(res.brandMode ? 'Fallback standard' : 'Standard', select('derating.standard', res.std, STANDARDS))}
      ${field('Ambient air temperature (°C)', input('derating.ambient', d.ambient))}
      ${field('Tray type', select('install.trayType', ins.trayType, TRAY_TYPES))}
      ${field('Cable arrangement', select('install.arrangement', ins.arrangement, ARRANGEMENTS))}
      ${groupingField}
      ${field('Additional factor Cx', input('derating.cx', d.cx), 'e.g. solar radiation, covered tray')}
    </div>
    <div class="kpis spaced">
      ${kpi('Circuits on tray (n)', res.circuits)}
      ${kpi(`Ca XLPE · ${spec.refs.ambient}`, caX ? fmt(caX.k) : '—', caSub(caX))}
      ${kpi(`Ca PVC · ${spec.refs.ambient}`, caP ? fmt(caP.k) : '—', caSub(caP))}
      ${groupingKpi}
    </div>
    ${notesList(notes)}`;
}

function renderDerating() {
  const res = computeDerating();
  const auto = res.auto, ov = res.ovKey;

  const rows = res.rows.map((r, i) => {
    const c = r.c, k = `c.${c.id}`;
    let basis = '';
    if (auto) {
      basis = r.lib
        ? `<td>${select(`${k}.ratingCol`, c.ratingCol, [
          ['', `Auto: ${r.col ? CABLE_LIBRARY.columnLabels[r.col] : 'none'}`],
          ...Object.keys(r.lib.item.iz).filter(col => r.lib.item.iz[col] != null).map(col => [col, `${CABLE_LIBRARY.columnLabels[col]} (${r.lib.item.iz[col]} A)`]),
        ])}</td>`
        : `<td class="muted">${esc(res.spec.name)}</td>`;
    }
    const factorCells = auto
      ? `<td>${input(`${k}.iz0Ovr.${ov}`, c.iz0Ovr[ov], { placeholder: r.iz0Auto != null ? String(r.iz0Auto) : 'enter', cls: r.iz0 == null ? 'invalid' : '' })}</td>
         <td class="num" title="${esc(r.caSrc)}">${fmt(r.ca)}</td>
         <td title="${esc(r.cgSrc)}">${input(`${k}.cgOvr.${ov}`, c.cgOvr[ov], { placeholder: r.cgAuto != null ? fmt(r.cgAuto) : 'enter', cls: r.cg == null ? 'invalid' : '' })}</td>
         <td class="num">${fmt(r.cx)}</td>`
      : `<td>${input(`${k}.man.iz0`, c.man.iz0, { placeholder: 'enter', cls: r.iz0 == null ? 'invalid' : '' })}</td>
         <td>${input(`${k}.man.ca`, c.man.ca, { cls: r.ca == null ? 'invalid' : '' })}</td>
         <td>${input(`${k}.man.cg`, c.man.cg, { cls: r.cg == null ? 'invalid' : '' })}</td>
         <td>${input(`${k}.man.cx`, c.man.cx, { cls: r.cx == null ? 'invalid' : '' })}</td>`;
    return `<tr>
      <td>${esc(label(c, i))}</td>
      <td>${esc(cableDesc(c))}</td>
      <td class="num">${r.runs}</td>
      <td class="num">${fmt(r.ib, 1)}</td>
      ${basis}
      ${factorCells}
      <td class="num">${fmt(r.k, 3)}</td>
      <td class="num">${fmt(r.iz, 1)}</td>
      <td class="num">${fmt(r.izTot, 1)}</td>
      <td class="num">${r.util != null ? `${fmt(r.util * 100, 0)}%` : '—'}</td>
      <td>${pill(r.status)}</td>
    </tr>`;
  }).join('');

  const count = s => res.rows.filter(r => r.status === s).length;

  return `<section class="card">
      <div class="card-head">
        <h2>Derating mode</h2>
        <div class="segmented">
          <button data-action="mode" data-value="auto" class="${auto ? 'active' : ''}">Auto</button>
          <button data-action="mode" data-value="manual" class="${auto ? '' : 'active'}">Manual</button>
        </div>
      </div>
      ${auto ? autoPanel(res) : '<p class="muted">Enter the base current rating Iz0 (from manufacturer data or standard) and the correction factors for each cable.</p>'}
    </section>
    <section class="card">
      <div class="card-head">
        <h2>Derated current-carrying capacity</h2>
        <div class="toolbar">${pill('ok')} ${count('ok')} &nbsp; ${pill('fail')} ${count('fail')} &nbsp; ${pill('input')} ${count('input')}</div>
      </div>
      <div class="table-wrap"><table>
        <thead><tr>
          <th>Tag</th><th>Cable</th><th class="num">No. of set</th><th class="num">Ib (A)</th>${auto ? '<th>Iz0 basis</th>' : ''}
          <th>Iz0 (A)</th><th class="num">Ca</th><th>Cg</th><th class="num">Cx</th>
          <th class="num">k total</th><th class="num">Iz / set (A)</th><th class="num">Iz total (A)</th><th class="num">Ib / Iz</th><th>Status</th>
        </tr></thead>
        <tbody>${rows || '<tr><td colspan="14" class="empty">No cables — add them in Cable Schedule/list.</td></tr>'}</tbody>
      </table></div>
      <p class="hint">
        Iz = Iz0 × Ca × Cg × Cx; Iz total = Iz × no. of set; check Iz total ≥ Ib. Hover Ca / Cg to see their source.
        ${auto ? `${res.brandMode ? 'Datasheet mode: Iz0 from the selected rating column of each brand product.' : `Auto per ${esc(res.spec.name)}: ${res.spec.iz0 === 'methodE' ? `Iz0 = Cu multicore, ${esc(res.spec.refs.iz0)}.` : `Iz0 — ${esc(res.spec.refs.iz0)}.`}`}
        Leave Iz0 / Cg blank to use the calculated value; type a value to override (overrides are stored per standard / datasheet mode).` : ''}
      </p>
    </section>`;
}

function groupLabel(g) {
  const name = label(state.cables[g.idx], g.idx);
  return g.runs > 1 ? `${name} #${g.run + 1}` : name;
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = s => {
    const v = (n >> s) & 255;
    return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f);
  };
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

// Vertical callouts below the tray, spread so neighbouring labels never overlap.
function labelLayout(r, span, fs) {
  const gap = fs * 1.25;
  const items = r.pack.placed
    .map(({ g, x }) => ({ g, cx: x + g.w / 2, text: groupLabel(g) }))
    .sort((a, b) => a.cx - b.cx);
  items.forEach((it, i) => { it.lx = i ? Math.max(it.cx, items[i - 1].lx + gap) : it.cx; });
  for (let i = items.length - 1; i >= 0; i--) {
    const limit = i === items.length - 1 ? Math.max(span, items[i].cx) : items[i + 1].lx - gap;
    items[i].lx = Math.min(items[i].lx, limit);
  }
  const xs = items.map(it => it.lx);
  const longest = Math.max(0, ...items.map(it => it.text.length));
  return { items, minX: Math.min(0, ...xs), maxX: Math.max(0, ...xs), height: fs * 2 + longest * fs * 0.62 };
}

function traySvg(r, mode) {
  const is3d = mode === '3d';
  const W = r.selW, H = r.depth;
  const trayList = r.pack.trays ?? [{ x0: 0 }];
  const split = trayList.length > 1;
  const drawnW = trayList[trayList.length - 1].x0 + W;
  const span = split ? drawnW : Math.max(W, r.required ?? 0, r.layerWidth);
  const fs = Math.max(6, span * 0.022);
  const contentH = Math.max(H, r.pack.height);
  const angle = Math.min(80, Math.max(10, num(state.tray.angle) ?? 35)) * Math.PI / 180;
  const L = is3d ? Math.min(3000, Math.max(50, num(state.tray.length) ?? 400)) : 0;
  // Cabinet oblique projection: depth recedes up-right at half scale.
  const kx = 0.5 * Math.cos(angle), ky = 0.5 * Math.sin(angle);
  const topY = fs * 3.2 + L * ky;
  const baseY = topY + contentH;
  const sx = (x, z = 0) => x + z * kx;
  const sy = (y, z = 0) => baseY - y - z * ky;
  const pt = (x, y, z = 0) => `${sx(x, z).toFixed(2)},${sy(y, z).toFixed(2)}`;
  const ns = 'vector-effect="non-scaling-stroke"';
  const labels = labelLayout(r, span, fs);
  const markers = [];
  // Width markers describe the total width, so they are only shown for a single tray.
  if (!split) {
    if (r.single) markers.push({ x: r.layerWidth + r.edges / 2, text: `Cables ${fmt(r.layerWidth, 0)} mm`, color: '#475569', row: 1 });
    if (r.required != null) markers.push({ x: r.required, text: `Required ${fmt(r.required, 0)} mm`, color: '#dc2626', row: 0 });
  }
  const captionHalf = m => m.text.length * fs * 0.85 * 0.3;
  const x0 = Math.min(-fs * 2, labels.minX - fs * 1.5, ...markers.map(m => m.x - captionHalf(m) - fs));
  const x1 = Math.max(span + L * kx + fs * 2, labels.maxX + fs * 1.5, ...markers.map(m => m.x + captionHalf(m) + fs));
  const height = baseY + labels.height + fs * 3;
  const circles = r.pack.placed.flatMap(({ g, x, y, tray = 0 }) => g.circles.map(p => ({
    g, tray, cx: x + p.x, cy: y + p.y, rad: p.r, earth: p.earth,
    color: p.earth ? EARTH_COLOR : PALETTE[g.idx % PALETTE.length], ci: p.earth ? 'E' : g.idx % PALETTE.length,
  })));
  const tip = ci => {
    const c = state.cables[ci.g.idx];
    return `<title>${esc(groupLabel(ci.g))} – ${ci.earth ? `earth ${esc(c.earth.size)} mm², OD ${fmt(ci.rad * 2, 1)} mm` : `${esc(cableDesc(c))}, OD ${fmt(ci.g.d, 1)} mm`}</title>`;
  };
  const frontOf = list => list.map(ci =>
    `<circle cx="${sx(ci.cx)}" cy="${sy(ci.cy)}" r="${ci.rad}" fill="${ci.color}" fill-opacity="${is3d ? 1 : 0.8}" stroke="${ci.earth ? '#facc15' : '#fff'}" stroke-width="${ci.earth ? 2 : 1}" ${ns}>${tip(ci)}</circle>`).join('');
  const edges = (a, b) => `<path d="M${pt(a, H)} L${pt(a, 0)} L${pt(b, 0)} L${pt(b, H)}" fill="none" stroke="#334155" stroke-width="3" ${ns}/>`;
  const parts = [];
  if (is3d) {
    const nx = Math.sin(angle), ny = Math.cos(angle);
    const gradient = (id, col) => `<linearGradient id="cyl${id}" x1="${0.5 - nx / 2}" y1="${0.5 - ny / 2}" x2="${0.5 + nx / 2}" y2="${0.5 + ny / 2}">
      <stop offset="0" stop-color="${shade(col, 0.35)}"/><stop offset="0.5" stop-color="${col}"/><stop offset="1" stop-color="${shade(col, -0.5)}"/></linearGradient>`;
    const defs = PALETTE.map((col, i) => gradient(i, col)).join('') + gradient('E', EARTH_COLOR);
    const trayType = state.install.trayType;
    const plateFill = { perforated: '#e2e8f0', unperforated: '#cbd5e1', ladder: 'none' }[trayType];
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    parts.push(`<defs>${defs}</defs>`);
    // Draw each tray separately, left to right.
    trayList.forEach((tr, k) => {
      const a = tr.x0, b = tr.x0 + W;
      const own = circles.filter(ci => ci.tray === k);
      parts.push(`<polygon points="${pt(a, 0, 0)} ${pt(b, 0, 0)} ${pt(b, 0, L)} ${pt(a, 0, L)}" fill="${plateFill}" stroke="#64748b" stroke-width="1" ${ns}/>`);
      if (trayType === 'ladder') {
        const n = Math.max(2, Math.round(L / 300));
        for (let i = 0; i < n; i++) {
          const z = L * (i + 0.5) / n;
          parts.push(`<polyline points="${pt(a, 0, z)} ${pt(b, 0, z)}" stroke="#64748b" stroke-width="5" ${ns}/>`);
        }
      } else if (trayType === 'perforated') {
        const n = Math.max(3, Math.round(L / 80));
        for (let i = 0; i < n; i++) {
          const z = L * (i + 0.5) / n;
          parts.push(`<polyline points="${pt(a + W * 0.04, 0, z)} ${pt(a + W * 0.96, 0, z)}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 6" ${ns}/>`);
        }
      }
      parts.push(`<polygon points="${pt(a, 0, 0)} ${pt(a, H, 0)} ${pt(a, H, L)} ${pt(a, 0, L)}" fill="#94a3b8" stroke="#475569" stroke-width="1" ${ns}/>`);
      [...own].sort((p, q) => (p.cx * cosA + p.cy * sinA) - (q.cx * cosA + q.cy * sinA)).forEach(ci => {
        const fx = sx(ci.cx), fy = sy(ci.cy), bx = sx(ci.cx, L), by = sy(ci.cy, L);
        const ox = nx * ci.rad, oy = ny * ci.rad;
        parts.push(`<circle cx="${bx}" cy="${by}" r="${ci.rad}" fill="${shade(ci.color, -0.5)}"/>`,
          `<polygon points="${fx + ox},${fy + oy} ${bx + ox},${by + oy} ${bx - ox},${by - oy} ${fx - ox},${fy - oy}" fill="url(#cyl${ci.ci})"/>`);
      });
      parts.push(`<polygon points="${pt(b, 0, 0)} ${pt(b, H, 0)} ${pt(b, H, L)} ${pt(b, 0, L)}" fill="#94a3b8" fill-opacity="0.45" stroke="#475569" stroke-width="1" ${ns}/>`);
      parts.push(frontOf(own), edges(a, b));
    });
  } else {
    const baseDash = { perforated: ' stroke-dasharray="8 5"', ladder: ' stroke-dasharray="3 12"', unperforated: '' }[state.install.trayType];
    trayList.forEach(tr => {
      const a = tr.x0, b = tr.x0 + W;
      parts.push(`<path d="M${pt(a, H)} L${pt(a, 0)} M${pt(b, 0)} L${pt(b, H)}" fill="none" stroke="#334155" stroke-width="3" ${ns}/>`,
        `<polyline points="${pt(a, 0)} ${pt(b, 0)}" stroke="#334155" stroke-width="3"${baseDash} ${ns}/>`);
    });
    parts.push(frontOf(circles));
  }
  if (split) {
    trayList.forEach((tr, k) => parts.push(
      `<text x="${sx(tr.x0 + W / 2)}" y="${sy(contentH) - fs * 0.6}" font-size="${fs * 0.85}" font-weight="600" fill="#334155" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="${fs * 0.3}">Tray ${k + 1}</text>`));
  }
  markers.forEach(m => {
    const yTop = sy(contentH) - fs * (0.6 + m.row * 1.3);
    parts.push(`<polyline points="${sx(m.x)},${baseY} ${sx(m.x)},${yTop + fs * 0.3}" stroke="${m.color}" stroke-dasharray="5 4" ${ns}/>`,
      `<text x="${sx(m.x)}" y="${yTop}" font-size="${fs * 0.85}" fill="${m.color}" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="${fs * 0.3}">${m.text}</text>`);
  });
  labels.items.forEach(it => {
    const color = PALETTE[it.g.idx % PALETTE.length];
    const y1 = baseY + fs * 0.3, y2 = baseY + fs * 0.8, y3 = baseY + fs * 1.6;
    parts.push(`<polyline points="${it.cx},${y1} ${it.cx},${y2} ${it.lx},${y3}" fill="none" stroke="${color}" stroke-width="1.5" ${ns}/>`,
      `<text x="${it.lx}" y="${y3 + fs * 0.2}" font-size="${fs}" fill="#1f2933" dominant-baseline="middle" transform="rotate(90 ${it.lx} ${y3 + fs * 0.2})">${esc(it.text)}</text>`);
  });
  const sizeText = `${split ? `${trayList.length} × ` : ''}${W} × ${H} mm tray${split ? 's (split)' : ''}${is3d ? ` · ${L} mm length shown` : ''}`;
  parts.push(`<text x="${span / 2}" y="${height - fs}" text-anchor="middle" font-size="${fs}" fill="#334155">${sizeText}</text>`);
  return `<svg viewBox="${x0} 0 ${x1 - x0} ${height}" role="img" aria-label="Cable tray ${is3d ? '3D view' : 'cross-section'}">${parts.join('')}</svg>`;
}

function widthCheckTable(r) {
  if (!r.comparison.length) return '';
  const rows = r.comparison.map(row => {
    const isSel = row.w === r.selW;
    const tags = [isSel ? 'Selected' : '', row.w === r.autoW ? 'Minimum adequate' : ''].filter(Boolean).join(' · ');
    const result = row.sets == null ? pill('fail', 'Not possible')
      : row.ok ? pill('ok', row.sets > 1 ? `Adequate — ${row.sets} sets` : 'Adequate')
      : pill('fail', `Undersized — ${row.sets} sets needed`);
    return `<tr class="${isSel ? 'selected' : ''}">
      <td class="num">${row.w}</td>
      <td class="num">${row.sets ?? '—'}</td>
      <td class="num">${row.sets ? `${row.sets} × ${row.w}` : '—'}</td>
      <td class="num">${fmt(row.fillPct, 1)}</td>
      <td class="num">${fmt(row.spare, 0)}</td>
      <td>${result}</td>
      <td class="muted">${tags}</td>
    </tr>`;
  }).join('');
  return `<h3>Tray width check</h3>
    <div class="table-wrap"><table>
      <thead><tr><th class="num">Width (mm)</th><th class="num">Sets required</th><th class="num">Set of tray</th><th class="num">Fill ratio (%)</th><th class="num">Spare available (%)</th><th>Result</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <p class="hint">Sets required = number of trays needed when cables are filled in order (Tray 1 first, then Tray 2, ...) until the single-layer, fill-ratio and ${fmt(r.spare, 0)}% spare limits are reached. Fill ratio and spare are for the full set.${r.manual ? ` Manual check: ${r.manualSets} set(s) selected.` : ''}</p>`;
}

function scheduleTable(r) {
  const der = computeDerating();
  const drawn = new Set(r.groups.map(g => g.idx));
  const rows = state.cables.map((c, i) => {
    if (!drawn.has(i)) return '';
    const dr = der.rows[i];
    return `<tr>
      <td class="nw"><i class="dot" style="background:${PALETTE[i % PALETTE.length]}"></i>${esc(label(c, i))}</td>
      <td>${esc(cableDesc(c))}</td>
      <td class="num">${int(c.runs)}</td>
      <td class="num">${int(c.runs) * perSet(c)}</td>
      <td class="num">${fmt(num(c.od), 1)}</td>
      <td>${c.earth?.mode === 'separate' ? `${int(c.earth.qty)} × ${esc(c.earth.size)} mm² (OD ${fmt(num(c.earth.od), 1)})` : '<span class="muted">—</span>'}</td>
      <td class="num">${fmt(dr.ib, 1)}</td>
      <td class="num">${fmt(dr.izTot, 1)}</td>
      <td>${pill(dr.status)}</td>
    </tr>`;
  }).join('');
  return `<h3>Circuit reference</h3>
    <div class="table-wrap"><table>
      <thead><tr>
        <th>Circuit ref.</th><th>Cable</th><th class="num">No. of set</th><th class="num">Cables</th>
        <th class="num">OD (mm)</th><th>Earth / set</th><th class="num">Ib (A)</th><th class="num">Iz total (A)</th><th>Derating</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <p class="hint">Derating: ${der.auto ? `auto per ${esc(der.spec.name)}` : 'manual factors'}. “#n” in the drawing denotes parallel set n of a circuit. Hover a cable for details.</p>`;
}

function drawingCard(r) {
  const t = state.tray, is3d = t.view === '3d';
  const controls = is3d
    ? `<label class="inline">Angle <input type="range" min="10" max="80" step="1" data-key="tray.angle" value="${esc(t.angle)}"></label>
       <label class="inline">Length <input type="range" min="100" max="2000" step="50" data-key="tray.length" value="${esc(t.length)}"></label>`
    : '';
  return `<section class="card drawing">
    <div class="card-head">
      <h2>Indicative cross-section</h2>
      <div class="toolbar">
        ${controls}
        <div class="segmented">
          <button data-action="view" data-value="2d" class="${is3d ? '' : 'active'}">2D section</button>
          <button data-action="view" data-value="3d" class="${is3d ? 'active' : ''}">3D view</button>
        </div>
      </div>
    </div>
    <div id="tray-svg">${traySvg(r, t.view)}</div>
    ${scheduleTable(r)}
  </section>`;
}

function renderTray() {
  const t = state.tray, ins = state.install;
  const r = computeTray();
  const widthOptions = parseWidths(t.widths);
  const manualW = num(t.manualWidth);
  if (manualW > 0 && !widthOptions.includes(manualW)) widthOptions.push(manualW);
  widthOptions.sort((a, b) => a - b);

  const inputs = `<section class="card">
    <h2>Tray parameters</h2>
    <div class="grid">
      ${field('Tray type', select('install.trayType', ins.trayType, TRAY_TYPES))}
      ${field('Cable arrangement', select('install.arrangement', ins.arrangement, ARRANGEMENTS))}
      ${field('Laying', select('tray.layering', t.layering, LAYERINGS))}
      ${field('Tray depth / side rail (mm)', select('tray.depth', t.depth, DATA.trayDepths.map(v => [v, v])))}
      ${field('Max fill ratio (%)', input('tray.fill', t.fill))}
      ${field('Spare capacity (%)', input('tray.spare', t.spare))}
      ${field('Edge clearance each side (mm)', input('tray.edge', t.edge ?? '0'), 'Clear gap from side rail to outer cable · single & multi-layer')}
      ${field('Standard tray widths (mm)', input('tray.widths', t.widths, { mode: 'text' }), 'Comma-separated')}
      ${field('Tray load rating (kg/m)', input('tray.maxLoad', t.maxLoad, { placeholder: 'optional' }))}
      ${field('Tray width selection', select('tray.widthMode', t.widthMode, WIDTH_MODES))}
      ${t.widthMode === 'manual' ? field('Tray width to check (mm)', select('tray.manualWidth', t.manualWidth, widthOptions.map(w => [w, w]))) : ''}
      ${t.widthMode === 'manual' ? field('Set of tray (qty)', select('tray.manualSets', t.manualSets ?? 1, Array.from({ length: 10 }, (_, i) => [i + 1, i + 1])), 'Number of trays side by side') : ''}
    </div>
  </section>`;

  if (!r.groups.length) {
    return `${inputs}<section class="card"><p class="empty">No valid cables — enter OD and no. of set in Cable Schedule/list.</p>${notesList(r.warnings)}</section>`;
  }

  return `${inputs}
    <section class="card">
      <div class="card-head">
        <h2>Result</h2>
        <button class="btn primary" data-action="pdf" data-value="tray">Export PDF</button>
      </div>
      ${trayResult(r)}
    </section>
    ${r.pack ? drawingCard(r) : ''}`;
}

function traySizeText(r) {
  return r.selW ? `${r.trays > 1 ? `${r.trays} × ` : ''}${r.selW} × ${r.depth} mm` : '—';
}

function trayResult(r) {
  const ins = state.install;
  const fillStatus = r.fillPct == null || !(r.fill > 0) ? '' : pill(r.fillPct <= r.fill + 1e-9 ? 'ok' : 'fail');
  const sizeText = traySizeText(r);
  const weightSub = r.loadOk == null ? (r.maxLoad != null ? 'enter cable weights to check' : '') : `rating ${fmt(r.maxLoad, 1)} kg/m · ${r.loadOk ? 'OK' : 'EXCEEDED'}`;

  return `<div class="kpis">
        ${kpi('Selected cable tray (W × H)', sizeText, `${r.manual ? 'manual' : 'auto'} · ${optLabel(ARRANGEMENTS, ins.arrangement)} · ${r.single ? 'single layer' : 'multi-layer'}`, true)}
        ${kpi('Width check', r.verdict ? pill(r.verdict.status, r.verdict.label) : '—', r.verdict ? esc(r.verdict.text) : '')}
        ${kpi('Required width incl. spare & edge clearance', `${fmt(r.required, 0)} mm`, `governed by ${r.governing.toLowerCase()}`)}
        ${r.single ? kpi('Single-layer cable width', `${fmt(r.layerWidth, 0)} mm`, `× ${fmt(1 + r.spare / 100)} spare${r.edges ? ` + 2 × ${fmt(r.edge, 0)} edge` : ''} = ${fmt(r.widthBySingleLayer, 0)} mm`) : ''}
        ${kpi('Width by fill ratio', `${fmt(r.widthByFill, 0)} mm`, `at ${fmt(r.fill, 0)}% fill incl. spare${r.edges ? ` + 2 × ${fmt(r.edge, 0)} edge` : ''}`)}
        ${kpi('Fill ratio at selected width', `${fmt(r.fillPct, 1)}% ${fillStatus}`, `limit ${fmt(r.fill, 0)}%${r.edges ? ' · on usable width' : ''}`)}
        ${kpi('Spare capacity available', `${fmt(r.spareAvail, 0)}%`, `required ${fmt(r.spare, 0)}%`)}
        ${kpi('Circuits / physical cables', `${r.groups.length} / ${r.cables}`, `total cable area ${fmt(r.area, 0)} mm²`)}
        ${kpi('Cable weight', r.weighed ? `${fmt(r.weight, 1)} kg/m` : '—', weightSub)}
      </div>
      ${notesList(r.warnings)}
      ${widthCheckTable(r)}`;
}

// ---------- reports, PDF & user guide ----------

function optLabel(list, v) {
  return list.find(([k]) => String(k) === String(v))?.[1] ?? String(v ?? '—');
}

function kvList(rows) {
  return `<div class="kv">${rows.map(([k, v]) => `<div><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}</div>`;
}

function basisChips() {
  const d = state.derating;
  const source = d.mode === 'manual' ? 'Manual derating' : d.izSource === 'brand' ? 'Datasheet derating' : DATA.standards[activeStandard()].name;
  return [source, `Ambient ${d.ambient || '—'} °C`, optLabel(TRAY_TYPES, state.install.trayType), `${state.cables.length} cable rows`];
}

function reportHeader(title, sub) {
  return `<header class="report-head">
    <div><span class="eyebrow">Cable Tray Section Calculator</span><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>
    <div class="report-meta">Generated ${esc(new Date().toLocaleString('en-GB'))}</div>
  </header>`;
}

function reportSummary(r, der) {
  const count = s => der.rows.filter(x => x.status === s).length;
  return `<section class="card">
    <h2>Summary</h2>
    <div class="kpis">
      ${kpi('Selected cable tray (W × H)', r.groups.length ? traySizeText(r) : '—', r.groups.length ? `${r.manual ? 'manual' : 'auto'} · ${r.single ? 'single layer' : 'multi-layer'}` : '', true)}
      ${kpi('Width check', r.verdict ? pill(r.verdict.status, r.verdict.label) : '—', r.verdict ? esc(r.verdict.text) : '')}
      ${kpi('Derating status', `${count('ok')} OK · ${count('fail')} FAIL`, `${count('input')} input required`)}
      ${kpi('Circuits / physical cables', `${r.groups.length} / ${r.cables}`, `total cable area ${fmt(r.area, 0)} mm²`)}
      ${kpi('Cable weight', r.weighed ? `${fmt(r.weight, 1)} kg/m` : '—')}
      ${kpi('Design basis', esc(basisChips()[0]), esc(basisChips().slice(1, 3).join(' · ')))}
    </div>
  </section>`;
}

function reportConfig(n) {
  const rows = state.cables.map((c, i) => {
    const lib = libraryEntry(c);
    return `<tr>
      <td class="num">${i + 1}</td>
      <td class="nw">${esc(label(c, i))}</td>
      <td>${lib ? `${esc(lib.brand.name)} — ${esc(lib.product.name)}` : '<span class="muted">Generic</span>'}</td>
      <td>${esc(cableDesc(c))}</td>
      <td class="num">${fmt(num(c.od), 1)}</td>
      <td class="num">${num(c.weight) != null ? fmt(num(c.weight), 2) : '—'}</td>
      <td>${c.earth?.mode === 'separate' ? `${int(c.earth.qty)} × ${esc(c.earth.size)} mm² · OD ${fmt(num(c.earth.od), 1)}` : '<span class="muted">—</span>'}</td>
      <td class="num">${int(c.runs)}</td>
      <td class="num">${fmt(num(c.ib), 1)}</td>
    </tr>`;
  }).join('');
  return `<section class="card">
    <h2>${n}Cable Schedule/list</h2>
    <div class="table-wrap"><table>
      <thead><tr><th class="num">#</th><th>Tag</th><th>Datasheet</th><th>Cable</th><th class="num">OD (mm)</th><th class="num">Weight (kg/m)</th><th>Earth / set</th><th class="num">No. of set</th><th class="num">Ib (A)</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="9" class="empty">No cables.</td></tr>'}</tbody>
    </table></div>
  </section>`;
}

function reportDerating(res, n) {
  const d = state.derating, ins = state.install;
  const settings = [['Mode', res.auto ? 'Auto' : 'Manual']];
  if (res.auto) {
    settings.push(
      ['Iz0 / Cg source', optLabel(IZ_SOURCES, d.izSource)],
      [res.brandMode ? 'Fallback standard' : 'Standard', res.spec.name],
      ['Ambient air temperature', `${d.ambient || '—'} °C`],
      ['Tray type', optLabel(TRAY_TYPES, ins.trayType)],
      ['Cable arrangement', optLabel(ARRANGEMENTS, ins.arrangement)],
      res.g ? ['Number of trays (vertical stack)', String(d.trays)] : ['Neutral counted as current-carrying', optLabel(NEUTRAL_OPTIONS, d.necNeutral)],
      ['Additional factor Cx', d.cx || '—'],
    );
  }
  const rows = res.rows.map((r, i) => {
    const basis = !res.auto ? 'Manual' : r.lib ? (r.col ? CABLE_LIBRARY.columnLabels[r.col] : '—') : res.spec.name;
    return `<tr>
      <td class="nw">${esc(label(r.c, i))}</td>
      <td>${esc(cableDesc(r.c))}</td>
      <td class="num">${r.runs}</td>
      <td class="num">${fmt(r.ib, 1)}</td>
      <td>${esc(basis)}</td>
      <td class="num">${fmt(r.iz0, 0)}</td>
      <td class="num">${fmt(r.ca)}</td>
      <td class="num">${fmt(r.cg)}</td>
      <td class="num">${fmt(r.cx)}</td>
      <td class="num">${fmt(r.k, 3)}</td>
      <td class="num">${fmt(r.iz, 1)}</td>
      <td class="num">${fmt(r.izTot, 1)}</td>
      <td class="num">${r.util != null ? `${fmt(r.util * 100, 0)}%` : '—'}</td>
      <td>${pill(r.status)}</td>
    </tr>`;
  }).join('');
  return `<section class="card">
    <h2>${n}Cable Group Derating</h2>
    ${kvList(settings)}
    <div class="table-wrap spaced"><table>
      <thead><tr><th>Tag</th><th>Cable</th><th class="num">No. of set</th><th class="num">Ib (A)</th><th>Iz0 basis</th><th class="num">Iz0 (A)</th><th class="num">Ca</th><th class="num">Cg</th><th class="num">Cx</th><th class="num">k total</th><th class="num">Iz / set (A)</th><th class="num">Iz total (A)</th><th class="num">Ib / Iz</th><th>Status</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="14" class="empty">No cables.</td></tr>'}</tbody>
    </table></div>
    ${res.auto ? notesList(deratingNotes(res)) : ''}
    <p class="hint">Iz = Iz0 × Ca × Cg × Cx; Iz total = Iz × no. of set; check Iz total ≥ Ib.</p>
  </section>`;
}

function reportTray(r, n) {
  const t = state.tray, ins = state.install;
  const params = kvList([
    ['Tray type', optLabel(TRAY_TYPES, ins.trayType)],
    ['Cable arrangement', optLabel(ARRANGEMENTS, ins.arrangement)],
    ['Laying', optLabel(LAYERINGS, t.layering)],
    ['Tray depth / side rail', `${t.depth} mm`],
    ['Max fill ratio', `${t.fill || '—'} %`],
    ['Spare capacity', `${t.spare || '—'} %`],
    ['Edge clearance each side', `${t.edge || 0} mm`],
    ['Standard tray widths', `${t.widths} mm`],
    ['Tray load rating', t.maxLoad ? `${t.maxLoad} kg/m` : '—'],
    ['Tray width selection', t.widthMode === 'manual' ? `Manual — ${t.manualSets ?? 1} × ${t.manualWidth} mm` : 'Auto — smallest adequate'],
  ]);
  const body = !r.groups.length
    ? `<p class="empty">No valid cables — enter OD and no. of set in Cable Schedule/list.</p>${notesList(r.warnings)}`
    : `<h3>Result</h3>${trayResult(r)}
      ${r.pack ? `<div class="drawing keep"><h3>Indicative cross-section (${state.tray.view === '3d' ? '3D view' : '2D section'})</h3>${traySvg(r, state.tray.view)}</div>${scheduleTable(r)}` : ''}`;
  return `<section class="card page-break">
    <h2>${n}Cable Tray Section</h2>
    <h3>Tray parameters</h3>
    ${params}
    ${body}
  </section>`;
}

function reportSources(n) {
  const used = new Map();
  state.cables.forEach(c => { const lib = libraryEntry(c); if (lib) used.set(lib.product.id, lib); });
  const rows = [...used.values()].map(({ brand, product: p }) => `<tr>
    <td>${esc(brand.name)}${p.user ? ' <span class="tag imported">Imported</span>' : ''}</td>
    <td>${esc(p.name)}<br><small class="muted">${esc(p.construction)}</small></td>
    <td>${esc(p.standard)}</td>
    <td>${p.rating.ambient} °C<br><small class="muted">${esc(p.rating.note)}</small></td>
    <td class="wrap">${p.source ? `<a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">${esc(p.source)}</a>` : '<span class="muted">—</span>'}</td>
  </tr>`).join('');
  return `<section class="card">
    <h2>${n}Datasheet References</h2>
    ${rows ? `<div class="table-wrap"><table>
      <thead><tr><th>Brand</th><th>Product</th><th>Standard</th><th>Rating basis</th><th>Source</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>` : '<p class="muted">No manufacturer datasheets selected — generic / manual data used.</p>'}
    <p class="hint">Values transcribed from manufacturer datasheets — verify against the latest issue and the applicable standard edition before use.</p>
  </section>`;
}

function fullReport() {
  const r = computeTray(), der = computeDerating();
  return reportSummary(r, der) + reportConfig('1. ') + reportDerating(der, '2. ') + reportTray(r, '3. ') + reportSources('4. ');
}

function renderReport() {
  return `<section class="card">
      <div class="card-head">
        <div>
          <h2>Export full report</h2>
          <p class="muted">Cable schedule/list, group derating assessment, tray section (with drawing) and datasheet references in one document.</p>
        </div>
        <button class="btn primary" data-action="pdf" data-value="report">Export PDF</button>
      </div>
    </section>
    ${fullReport()}`;
}

function guideLang() {
  return USER_GUIDE[state.guideLang] ? state.guideLang : 'id';
}

function renderGuide() {
  const lang = guideLang();
  return `<section class="card">
    <div class="card-head">
      <div class="segmented">
        ${Object.entries(USER_GUIDE).map(([k, g]) => `<button data-action="lang" data-value="${k}" class="${k === lang ? 'active' : ''}">${esc(g.label)}</button>`).join('')}
      </div>
      <button class="btn primary" data-action="pdf" data-value="guide">Export PDF</button>
    </div>
    <article class="guide-body">${USER_GUIDE[lang].html}</article>
  </section>`;
}

function exportPdf(kind) {
  const g = USER_GUIDE[guideLang()];
  const basis = basisChips().slice(0, 3).join(' · ');
  const docs = {
    tray: ['Cable Tray Section Report', () => reportHeader('Cable Tray Section Report', basis) + reportTray(computeTray(), '')],
    report: ['Full Report', () => reportHeader('Full Report', basis) + fullReport()],
    guide: [`User Guide (${g.label})`, () => reportHeader(g.title, g.label) + `<section class="card guide-body">${g.html}</section>`],
  };
  const doc = docs[kind];
  if (!doc) return;
  view.innerHTML = `<div class="print-doc${kind === 'guide' ? ' print-guide' : ''}">${doc[1]()}</div>`;
  document.body.classList.add('printing');
  printTitle = document.title;
  document.title = `Cable Tray Calculator - ${doc[0]} - ${new Date().toISOString().slice(0, 10)}`;
  window.print();
}

let printTitle = null;
window.addEventListener('afterprint', () => {
  if (!document.body.classList.contains('printing')) return;
  document.body.classList.remove('printing');
  document.title = printTitle;
  render();
});

const RENDERERS = { config: renderConfig, derating: renderDerating, tray: renderTray, library: renderLibrary, report: renderReport, guide: renderGuide };
const PAGES = {
  config: ['Cable Schedule/list', 'Define circuits, pick cables from manufacturer datasheets and set design currents.'],
  derating: ['Cable Group Derating', 'Assessment only — group derating (Cg) is the main reference; current ratings and ambient factors support the check.'],
  tray: ['Cable Tray Section', 'Tray sizing, width check and cross-section with circuit references.'],
  library: ['Cable Data Sheet Library', 'Manufacturer datasheets for Indonesia and Australia — dimensions, ratings and derating tables.'],
  report: ['Export full report', 'All results in one document — export to PDF via the browser print dialog.'],
  guide: ['User Guide', 'Step-by-step guide · Panduan langkah demi langkah (Bahasa Indonesia / English).'],
};

function renderTopbar() {
  const [title, sub] = PAGES[state.tab] || PAGES.config;
  const chips = basisChips();
  document.getElementById('topbar').innerHTML = `<div>
      <span class="eyebrow">Electrical · LV distribution</span>
      <h1>${esc(title)}</h1>
      <p>${esc(sub)}</p>
    </div>
    <div class="chips">${chips.map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div>`;
}

function render() {
  const active = document.activeElement;
  const focusKey = active?.dataset?.key;
  const caret = active?.type === 'text' ? [active.selectionStart, active.selectionEnd] : null;

  document.querySelectorAll('#tabs [data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === state.tab));
  renderTopbar();
  view.innerHTML = (RENDERERS[state.tab] || renderConfig)();

  if (focusKey) {
    const el = view.querySelector(`[data-key="${CSS.escape(focusKey)}"]`);
    if (el) {
      el.focus();
      if (caret && el.type === 'text') el.setSelectionRange(caret[0], caret[1]);
    }
  }
}

// ---------- events ----------

function resolve(key) {
  const parts = key.split('.');
  let obj = state, cable = null;
  if (parts[0] === 'c') {
    cable = state.cables.find(c => c.id === Number(parts[1]));
    obj = cable;
    parts.splice(0, 2);
  }
  while (obj && parts.length > 1) obj = obj[parts.shift()];
  return { obj, field: parts[0], cable };
}

document.addEventListener('input', e => {
  const key = e.target.dataset?.key;
  if (!key) return;
  const { obj, field, cable } = resolve(key);
  if (!obj || !Object.prototype.hasOwnProperty.call(obj, field)) return;
  obj[field] = NUMBER_FIELDS.has(field) ? Number(e.target.value) : e.target.value;

  if (key === 'library.country') state.library.brand = '';
  const path = cable ? key.split('.').slice(2).join('.') : '';
  if (path === 'product' || path === 'item') {
    if (path === 'product') cable.item = pickItem(cable);
    cable.ratingCol = '';
    applyLibraryItem(cable);
    if (cable.earth.mode === 'separate') applyEarthAuto(cable);
  } else if (path === 'earth.size' || (path === 'earth.mode' && cable.earth.mode === 'separate' && !cable.earth.od)) {
    applyEarthAuto(cable);
  } else if (cable && !cable.product && ['type', 'cores', 'size'].includes(path)) {
    if (field === 'type' && !coreOptions(cable).includes(cable.cores)) cable.cores = cable.type === 'single' ? 3 : 4;
    cable.od = String(libraryOd(cable) ?? '');
  }
  save();
  // Re-rendering the whole view would interrupt a slider drag, so only redraw the drawing.
  if (e.target.type === 'range') {
    const holder = document.getElementById('tray-svg');
    if (holder) holder.innerHTML = traySvg(computeTray(), state.tray.view);
    return;
  }
  render();
});

document.addEventListener('change', async e => {
  if (e.target.id === 'xlsx-file' && e.target.files?.length) {
    const file = e.target.files[0];
    e.target.value = '';
    await importMasterFile(file);
    return;
  }
  if (e.target.id !== 'csv-file' || !e.target.files?.length) return;
  const file = e.target.files[0];
  libraryMessage = file.size > 5e6
    ? { ok: false, text: 'File is larger than 5 MB.' }
    : importCsv(await file.text());
  if (libraryMessage.ok) Object.assign(state.library, { country: '', brand: '', q: '' });
  save();
  render();
});

document.addEventListener('click', e => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  switch (btn.dataset.action) {
    case 'tab':
      state.tab = btn.dataset.tab;
      break;
    case 'add':
      state.cables.push(newCable({ tag: `C-${String(state.cables.length + 1).padStart(2, '0')}` }));
      break;
    case 'delete':
      state.cables = state.cables.filter(c => c.id !== Number(btn.dataset.id));
      break;
    case 'example':
      if (state.cables.length && !confirm('Replace the current cables with the example set?')) return;
      state.cables = exampleCables();
      break;
    case 'clear':
      if (!confirm('Remove all cables?')) return;
      state.cables = [];
      break;
    case 'mode':
      state.derating.mode = btn.dataset.value === 'manual' ? 'manual' : 'auto';
      break;
    case 'view':
      state.tray.view = btn.dataset.value === '3d' ? '3d' : '2d';
      break;
    case 'libview':
      if (LIB_PRODUCTS[btn.dataset.id]) state.library.selected = btn.dataset.id;
      break;
    case 'libdelete': {
      const id = btn.dataset.id;
      if (!confirm('Remove this imported datasheet? Cables using it revert to generic.')) return;
      state.userLibrary = state.userLibrary.filter(p => p.id !== id);
      state.cables.forEach(c => { if (c.product === id) { c.product = ''; c.item = ''; c.ratingCol = ''; } });
      rebuildLibrary(state.userLibrary);
      if (!LIB_PRODUCTS[state.library.selected]) state.library.selected = LIB_LIST[0].id;
      libraryMessage = null;
      break;
    }
    case 'csvtemplate': {
      const sample = LIB_LIST.filter(p => ['supreme-n2xy', 'prysmian-xhf110-sdi'].includes(p.id));
      downloadText('cable-library-template.csv', sample.length
        ? libraryCsv(sample, (p, it) => (p.id === 'supreme-n2xy' ? [95, 120].includes(it.size) && it.variant === 'rm' : it.size === 240))
        : libraryCsv(LIB_LIST.slice(0, 1), (p, it) => LIB_ITEMS[p.id].indexOf(it) < 2));
      return;
    }
    case 'xlsxlink':
      linkMaster();
      return;
    case 'xlsxreload':
      reloadMaster();
      return;
    case 'xlsxreset':
      if (!confirm('Stop using the Excel master data and return to the built-in library? CSV-imported datasheets are kept.')) return;
      localStorage.removeItem(MASTER_KEY);
      sessionStorage.setItem(MASTER_MSG_KEY, JSON.stringify({ ok: true, text: 'Built-in data restored.' }));
      location.reload();
      return;
    case 'pdf':
      exportPdf(btn.dataset.value);
      return;
    case 'lang':
      if (USER_GUIDE[btn.dataset.value]) state.guideLang = btn.dataset.value;
      break;
    default:
      return;
  }
  save();
  render();
});

render();
masterHandleReady.then(() => { if (MASTER_HANDLE && state.tab === 'library') render(); });
