'use strict';

// Excel cable data bank (Cable-Data-Bank.xlsx), read natively without external libraries.
// One tab per brand + Group_Derating (main reference) + Ambient_Derating (assessment).
// The parsed workbook is stored in localStorage and applied over DATA / CABLE_LIBRARY before app.js runs.

const MASTER_KEY = 'cable-tray-calculator.bank.v1';
const XL_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const XL_SKIP = new Set(['readme', 'group_derating', 'ambient_derating', 'lists']);
const XL_N = [1, 2, 3, 4, 6, 9];
const XL_TEMPS = Array.from({ length: 16 }, (_, i) => 10 + 5 * i);
const XL_RATINGS = [
  ['iz_air', 'air'], ['iz_ground', 'ground'], ['iz_air_trefoil', 'airTrefoil'], ['iz_air_flat', 'airFlat'],
  ['iz_ground_trefoil', 'groundTrefoil'], ['iz_ground_flat', 'groundFlat'], ['iz_spaced', 'spaced'],
  ['iz_spaced_surface', 'spacedSurface'], ['iz_touching', 'touching'], ['iz_spaced_trefoil', 'spacedTrefoil'],
  ['iz_buried', 'buried'], ['iz_duct', 'duct'],
];
// Header cell (label or key) → field. Matching ignores case, spaces and punctuation.
const XL_BRAND_COLS = [
  ['product_id', 'Product ID'], ['product_name', 'Product'], ['construction', 'Construction'], ['insulation', 'Insulation'],
  ['conductor', 'Conductor'], ['max_temp_c', 'Max temp (°C)'], ['cores', 'Cores'], ['size_mm2', 'Size (mm²)'], ['variant', 'Variant'],
  ['od_mm', 'OD (mm)'], ['weight_kg_km', 'Weight (kg/km)'], ['rating_ambient_c', 'Rating ambient (°C)'], ['standard', 'Standard'],
  ['rating_note', 'Rating note'], ['group_derating', 'Group derating table'], ['source_url', 'Source URL'], ['source_note', 'Source note'],
  ...XL_RATINGS.map(([c, k]) => [c, `Iz ${CABLE_LIBRARY.columnLabels[k]} (A)`]),
];
const XL_GROUP_COLS = [
  ['table_id', 'Table ID'], ['source', 'Source'], ['cable_type', 'Cable type'], ['formation', 'Formation'], ['arrangement', 'Arrangement'],
  ['support', 'Tray / support'], ['trays', 'Trays (tiers)'], ...XL_N.map(n => [`n_${n}`, `n = ${n}`]),
];
const XL_AMBIENT_COLS = [['table_id', 'Table ID'], ['source', 'Source'], ['insulation', 'Insulation'], ...XL_TEMPS.map(t => [`t_${t}`, `${t} °C`])];

const xs = v => (v == null ? '' : String(v).trim());
const xkey = v => xs(v).toLowerCase().replace(/²/g, '2').replace(/[^a-z0-9]/g, '');
function xnum(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const t = xs(v).replace(',', '.');
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

// ---------- .xlsx reader ----------

async function unzip(buf) {
  const dv = new DataView(buf), u8 = new Uint8Array(buf), dec = new TextDecoder();
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Not a valid .xlsx file.');
  const files = {};
  let p = dv.getUint32(eocd + 16, true);
  for (let k = dv.getUint16(eocd + 10, true); k > 0; k--) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('The .xlsx file is damaged.');
    const nlen = dv.getUint16(p + 28, true);
    files[dec.decode(u8.subarray(p + 46, p + 46 + nlen))] = {
      method: dv.getUint16(p + 10, true), size: dv.getUint32(p + 20, true), off: dv.getUint32(p + 42, true),
    };
    p += 46 + nlen + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true);
  }
  return async name => {
    const f = files[name];
    if (!f) return null;
    const start = f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true);
    const data = u8.subarray(start, start + f.size);
    if (f.method === 0) return dec.decode(data);
    if (f.method !== 8) throw new Error(`Unsupported compression in ${name}.`);
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  };
}

function xmlDoc(text) {
  const d = new DOMParser().parseFromString(text, 'application/xml');
  if (d.getElementsByTagName('parsererror').length) throw new Error('The workbook contains invalid XML.');
  return d;
}

const xtags = (node, name) => [...node.getElementsByTagNameNS('*', name)];

function colIndex(ref) {
  let n = 0;
  for (const ch of ref.replace(/\d+$/, '')) n = n * 26 + ch.charCodeAt(0) - 64;
  return n - 1;
}

function sheetRows(doc, shared) {
  const rows = [];
  for (const r of xtags(doc, 'row')) {
    const row = [];
    let ci = 0;
    for (const c of xtags(r, 'c')) {
      const ref = c.getAttribute('r');
      if (ref) ci = colIndex(ref);
      const type = c.getAttribute('t'), v = xtags(c, 'v')[0]?.textContent;
      let val = null;
      if (type === 's') val = shared[Number(v)] ?? null;
      else if (type === 'inlineStr') val = xtags(c, 't').map(t => t.textContent).join('');
      else if (type === 'str') val = v ?? null;
      else if (type === 'b') val = v === '1';
      else if (type !== 'e' && v != null && v !== '') val = Number(v);
      row[ci++] = val;
    }
    rows[r.getAttribute('r') ? Number(r.getAttribute('r')) - 1 : rows.length] = row;
  }
  return rows;
}

// Returns sheets in workbook order: [{ name, rows }].
async function readXlsx(buf) {
  const read = await unzip(buf);
  const wbText = await read('xl/workbook.xml');
  const relText = await read('xl/_rels/workbook.xml.rels');
  if (!wbText || !relText) throw new Error('Not an Excel workbook (.xlsx).');
  const target = Object.fromEntries(xtags(xmlDoc(relText), 'Relationship').map(r => [r.getAttribute('Id'), r.getAttribute('Target')]));
  const ssText = await read('xl/sharedStrings.xml');
  const shared = ssText
    ? xtags(xmlDoc(ssText), 'si').map(si => xtags(si, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join(''))
    : [];
  const sheets = [];
  for (const s of xtags(xmlDoc(wbText), 'sheet')) {
    if (s.getAttribute('state') === 'hidden' || s.getAttribute('state') === 'veryHidden') continue;
    const rid = [...s.attributes].find(a => a.localName === 'id' && a.prefix)?.value;
    const t = target[rid];
    if (!t) continue;
    const text = await read(t.startsWith('/') ? t.slice(1) : `xl/${t.replace(/^\.\//, '')}`);
    if (text) sheets.push({ name: s.getAttribute('name'), rows: sheetRows(xmlDoc(text), shared) });
  }
  return sheets;
}

// Locates the header row (any title rows above are allowed) and maps each data row to { field: value }.
function readTable(sheet, cols, required) {
  const lookup = new Map(cols.flatMap(([k, label]) => [[xkey(k), k], [xkey(label), k]]));
  const h = sheet.rows.slice(0, 15).findIndex(r => {
    const keys = new Set((r || []).map(v => lookup.get(xkey(v))));
    return required.every(k => keys.has(k));
  });
  if (h < 0) return null;
  const fields = (sheet.rows[h] || []).map(v => lookup.get(xkey(v)) ?? null);
  const out = [];
  for (let i = h + 1; i < sheet.rows.length; i++) {
    const r = sheet.rows[i];
    if (!r || r.every(v => xs(v) === '')) continue;
    const rec = { _row: i + 1 };
    fields.forEach((f, j) => { if (f && xs(r[j]) !== '') rec[f] = typeof r[j] === 'string' ? r[j].trim() : r[j]; });
    out.push(rec);
  }
  return { header: h, rows: out };
}

// Brand ID / name / country / company are "label | value" pairs above the table.
function brandInfo(sheet, headerRow) {
  const info = {};
  const want = { brandid: 'id', brandname: 'name', country: 'country', company: 'company' };
  sheet.rows.slice(0, headerRow).forEach(r => (r || []).forEach((v, j) => {
    const f = want[xkey(v)];
    if (f && info[f] == null && xs(r[j + 1])) info[f] = xs(r[j + 1]);
  }));
  return info;
}

// ---------- workbook → app data ----------

function parseBrands(sheets, errors) {
  const brands = {}, byId = {};
  for (const sheet of sheets) {
    if (XL_SKIP.has(sheet.name.toLowerCase()) || sheet.name.startsWith('_')) continue;
    const t = readTable(sheet, XL_BRAND_COLS, ['product_id', 'cores', 'size_mm2']);
    if (!t) continue;
    const info = brandInfo(sheet, t.header);
    const bid = (info.id || sheet.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!bid) { errors.push(`${sheet.name}: Brand ID missing — tab skipped.`); continue; }
    if (brands[bid]) { errors.push(`${sheet.name}: Brand ID "${bid}" already used by tab ${brands[bid].tab} — tab skipped.`); continue; }
    brands[bid] = { name: info.name || sheet.name, country: info.country || '—', company: info.company || info.name || sheet.name, tab: sheet.name };

    t.rows.forEach(r => {
      const where = `${sheet.name} row ${r._row}`;
      const id = xs(r.product_id);
      if (!id) return errors.push(`${where}: Product ID is required.`);
      let p = byId[id];
      if (p && p.brand !== bid) return errors.push(`${where}: Product ID "${id}" is already used in tab ${brands[p.brand].tab}.`);
      if (!p) {
        const insulation = normInsulation(xs(r.insulation));
        if (!insulation) return errors.push(`${where}: insulation "${xs(r.insulation)}" not recognised (use PVC, XLPE or X110).`);
        const ambient = xnum(r.rating_ambient_c) ?? 30, url = xs(r.source_url);
        p = byId[id] = {
          id, brand: bid, name: xs(r.product_name) || id, construction: xs(r.construction) || xs(r.product_name) || id, insulation,
          maxTemp: xnum(r.max_temp_c) ?? INSULATION_TEMP[insulation], conductor: xs(r.conductor) === 'Al' ? 'Al' : 'Cu',
          standard: xs(r.standard) || '—', source: /^https?:\/\//i.test(url) ? url : '', sourceNote: xs(r.source_note) || `Excel data bank — ${sheet.name}`,
          rating: { ambient, stated: true, note: xs(r.rating_note) || `Ratings at ${ambient} °C` }, derating: xs(r.group_derating) || null, rows: [],
        };
      }
      const cores = xnum(r.cores), size = xnum(r.size_mm2), variant = xs(r.variant) || null;
      if (!Number.isInteger(cores) || cores < 1 || cores > 5) return errors.push(`${where}: Cores must be a whole number 1–5.`);
      if (!(size > 0)) return errors.push(`${where}: Size (mm²) must be a positive number.`);
      if (p.rows.some(x => x.cores === cores && x.size === size && x.variant === variant)) return errors.push(`${where}: duplicate ${cores}C × ${size} mm² — skipped.`);
      if (xnum(r.od_mm) == null) errors.push(`${where}: OD missing — enter it in the app when this cable is used.`);
      p.rows.push({ cores, size, variant, od: xnum(r.od_mm), weight: xnum(r.weight_kg_km), iz: Object.fromEntries(XL_RATINGS.map(([c, k]) => [k, xnum(r[c])])) });
    });
  }
  Object.values(brands).forEach(b => delete b.tab);
  const products = Object.values(byId).filter(p => p.rows.length).map(({ rows, ...p }) => ({
    ...p,
    tables: [...new Set(rows.map(r => r.cores))].sort((a, b) => a - b).map(cores => {
      const rs = rows.filter(r => r.cores === cores);
      const columns = XL_RATINGS.map(([, k]) => k).filter(k => rs.some(r => r.iz[k] != null));
      return { cores, columns, rows: rs.map(r => [r.size, r.variant, r.od, r.weight, ...columns.map(k => r.iz[k])]) };
    }),
  }));
  return { brands, products };
}

const catName = src => xs(src).split(' — ')[0] || null;

function parseGroup(sheet, errors) {
  const t = sheet && readTable(sheet, XL_GROUP_COLS, ['table_id', 'cable_type', 'support', 'trays']);
  if (!t) {
    errors.push('Group_Derating sheet not found — built-in grouping factors used.');
    return {};
  }
  const std = { 'IEC B.52.20': [], 'IEC B.52.21': [] }, cat = {};
  t.rows.forEach(r => {
    const where = `Group_Derating row ${r._row}`, id = xs(r.table_id), type = xs(r.cable_type).toLowerCase();
    const support = xs(r.support).toLowerCase(), arr = xs(r.arrangement).toLowerCase(), form = xs(r.formation).toLowerCase();
    const trays = xnum(r.trays), vals = XL_N.map(n => xnum(r[`n_${n}`]));
    if (!id) return errors.push(`${where}: Table ID is required.`);
    if (!['multicore', 'single-core'].includes(type)) return errors.push(`${where}: Cable type must be multicore or single-core.`);
    if (!(trays >= 1)) return errors.push(`${where}: Trays must be ≥ 1.`);
    if (vals.every(v => v == null)) return errors.push(`${where}: no factors entered.`);
    const rec = { type, support, arr, form, trays: Math.round(trays), vals };
    if (std[id]) {
      const okSupport = id === 'IEC B.52.20' ? ['perforated', 'unperforated', 'ladder'] : ['perforated', 'ladder'];
      if (!okSupport.includes(support) || !['touching', 'spaced'].includes(arr)) return errors.push(`${where}: Tray / support must be ${okSupport.join(', ')} and Arrangement touching or spaced.`);
      return std[id].push(rec);
    }
    if (!['troughs', 'racks'].includes(support)) return errors.push(`${where}: catalogue tables use Tray / support "troughs" or "racks".`);
    if (type === 'multicore' && !['touching', 'spaced'].includes(arr)) return errors.push(`${where}: Arrangement must be touching or spaced.`);
    if (type === 'single-core' && !['trefoil', 'flat'].includes(form)) return errors.push(`${where}: Formation must be trefoil or flat.`);
    const c = cat[id] ??= { name: catName(r.source) || id, source: xs(r.source).split(' — ').slice(1).join(' — ') || xs(r.source), rows: [] };
    c.rows.push(rec);
  });

  const cols = rows => XL_N.map((n, i) => (rows.some(r => r.vals[i] != null) ? i : -1)).filter(i => i >= 0);
  const out = {};
  if (std['IEC B.52.20'].length) {
    const rows = std['IEC B.52.20'], ci = cols(rows), g = { cables: ci.map(i => XL_N[i]) };
    rows.forEach(r => { ((g[r.support] ??= {})[r.arr] ??= {})[r.trays] = ci.map(i => r.vals[i]); });
    if (['perforated', 'unperforated', 'ladder'].every(s => g[s]?.touching)) out.grouping = g;
    else errors.push('Group_Derating IEC B.52.20: touching rows for perforated, unperforated and ladder are required — built-in values kept.');
  }
  if (std['IEC B.52.21'].length) {
    const g = { circuits: [1, 2, 3] };
    std['IEC B.52.21'].forEach(r => { ((g[r.support] ??= {})[r.arr === 'spaced' ? 'trefoil' : 'touching'] ??= {})[r.trays] = r.vals.slice(0, 3); });
    if (g.perforated?.touching && g.perforated?.trefoil) out.groupingSingle = g;
    else errors.push('Group_Derating IEC B.52.21: perforated touching and spaced rows are required — built-in values kept.');
  }
  out.catalogue = {};
  Object.entries(cat).forEach(([id, c]) => {
    const entry = { name: c.name, source: c.source, air: null, multicore: null, singleCore: null };
    const mc = c.rows.filter(r => r.type === 'multicore'), sc = c.rows.filter(r => r.type === 'single-core');
    if (mc.length) {
      const ci = cols(mc);
      entry.multicore = { cables: ci.map(i => XL_N[i]), spaced: { troughs: {}, racks: {} }, touching: { troughs: {}, racks: {} } };
      mc.forEach(r => { entry.multicore[r.arr][r.support][r.trays] = ci.map(i => r.vals[i]); });
    }
    if (sc.length) {
      const ci = cols(sc);
      entry.singleCore = { systems: ci.map(i => XL_N[i]), trefoil: { troughs: {}, racks: {} }, flat: { troughs: {}, racks: {} } };
      sc.forEach(r => { entry.singleCore[r.form][r.support][r.trays] = ci.map(i => r.vals[i]); });
    }
    out.catalogue[id] = entry;
  });
  return out;
}

function parseAmbient(sheet, catalogue, errors) {
  const t = sheet && readTable(sheet, XL_AMBIENT_COLS, ['table_id', 'insulation']);
  if (!t) {
    errors.push('Ambient_Derating sheet not found — built-in ambient factors used.');
    return {};
  }
  const groups = {};
  t.rows.forEach(r => {
    const ins = normInsulation(xs(r.insulation));
    if (!xs(r.table_id) || !ins) return errors.push(`Ambient_Derating row ${r._row}: Table ID and Insulation (PVC, XLPE, X110) are required.`);
    (groups[xs(r.table_id)] ??= { source: r.source, rows: [] }).rows.push({ ins, vals: XL_TEMPS.map(x => xnum(r[`t_${x}`])) });
  });
  const table = rows => {
    const ti = XL_TEMPS.map((_, i) => (rows.some(r => r.vals[i] != null) ? i : -1)).filter(i => i >= 0);
    const tb = { temps: ti.map(i => XL_TEMPS[i]) };
    rows.forEach(r => { tb[r.ins] = ti.map(i => r.vals[i]); });
    return tb;
  };
  const out = {};
  Object.entries(groups).forEach(([id, g]) => {
    const tb = table(g.rows);
    if (id === 'IEC B.52.14' || id === 'NEC 310.15(B)(1)') {
      if (tb.PVC && tb.XLPE) out[id === 'IEC B.52.14' ? 'ambient' : 'necAmbient'] = tb;
      else errors.push(`Ambient_Derating ${id}: PVC and XLPE rows are required — built-in values kept.`);
      return;
    }
    const entry = catalogue[id] ??= { name: catName(g.source) || id, source: xs(g.source), air: null, multicore: null, singleCore: null };
    entry.air = tb;
  });
  return out;
}

function parseMaster(sheets, fileName) {
  const errors = [];
  const { brands, products } = parseBrands(sheets, errors);
  if (!products.length) throw new Error('No brand tab with cable data found. Each brand tab needs the header row (Product ID, Cores, Size (mm²), …) — use Cable-Data-Bank.xlsx as the template.');
  const find = name => sheets.find(s => s.name.toLowerCase() === name);
  const group = parseGroup(find('group_derating'), errors);
  const catalogue = group.catalogue ?? {};
  const ambient = parseAmbient(find('ambient_derating'), catalogue, errors);
  const derating = Object.keys(catalogue).length ? catalogue : null;
  const ids = new Set(Object.keys(derating ?? CABLE_LIBRARY.derating));
  products.forEach(p => {
    if (p.derating && !ids.has(p.derating)) {
      errors.push(`${p.id}: Group derating table "${p.derating}" not found in Group_Derating — standard tables used.`);
      p.derating = null;
    }
  });
  const data = {};
  ['grouping', 'groupingSingle'].forEach(k => { if (group[k]) data[k] = group[k]; });
  ['ambient', 'necAmbient'].forEach(k => { if (ambient[k]) data[k] = ambient[k]; });
  const items = products.reduce((s, p) => s + p.tables.reduce((t, tb) => t + tb.rows.length, 0), 0);
  return {
    master: {
      meta: { file: fileName, importedAt: new Date().toISOString(), brands: Object.keys(brands).length, products: products.length, items,
        groupTables: [...(data.grouping ? ['IEC B.52.20'] : []), ...(data.groupingSingle ? ['IEC B.52.21'] : []), ...Object.keys(derating ?? {})] },
      library: { brands, products, derating },
      data,
    },
    errors,
  };
}

function applyMaster(m) {
  CABLE_LIBRARY.brands = m.library.brands;
  CABLE_LIBRARY.products = m.library.products;
  if (m.library.derating) CABLE_LIBRARY.derating = m.library.derating;
  ['grouping', 'groupingSingle', 'ambient', 'necAmbient'].forEach(k => { if (m.data?.[k]) DATA[k] = m.data[k]; });
}

let MASTER_META = null;
try {
  const m = JSON.parse(localStorage.getItem(MASTER_KEY));
  if (m?.library?.products?.length) { applyMaster(m); MASTER_META = m.meta; }
} catch {
  // Unreadable stored data bank: keep the built-in data.
}

// ---------- remembered file handle (File System Access API, Edge / Chrome) ----------

function idb(mode, fn) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('cable-tray-calculator', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('kv');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('kv', mode);
      const req = fn(tx.objectStore('kv'));
      tx.oncomplete = () => { open.result.close(); resolve(req?.result); };
      tx.onerror = () => reject(tx.error);
    };
  });
}

let MASTER_HANDLE = null;
const masterHandleReady = ('showOpenFilePicker' in window && 'indexedDB' in window)
  ? idb('readonly', s => s.get('masterHandle')).then(h => { MASTER_HANDLE = h ?? null; }).catch(() => {})
  : Promise.resolve();

function saveMasterHandle(h) {
  MASTER_HANDLE = h;
  return idb('readwrite', s => s.put(h, 'masterHandle')).catch(() => {});
}

// ---------- app data from the repository (Cable-Data-Bank.xlsx next to index.html) ----------
// The workbook in the repository is the single source of cable data for every user.
// On each start the app fetches it; when the file has changed it is parsed, stored and the page reloads once.
// A workbook a user linked personally ("Link / import Excel") takes priority and is never overwritten.
// Offline or when the file cannot be read, the last stored data (or the built-in library) stays in use.
const REPO_BANK_FILE = 'Cable-Data-Bank.xlsx';

function bankSignature(buf) {
  // FNV-1a over the file bytes — only used to detect a changed workbook.
  const u8 = new Uint8Array(buf);
  let h = 0x811c9dc5;
  for (let i = 0; i < u8.length; i++) { h ^= u8[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return `${u8.length}-${h.toString(16)}`;
}

async function syncRepoBank() {
  if (!/^https?:$/.test(location.protocol)) return;
  let stored = null;
  try { stored = JSON.parse(localStorage.getItem(MASTER_KEY)); } catch { /* ignore */ }
  if (stored?.meta && stored.meta.origin !== 'repo') return; // personal workbook linked by the user
  let buf;
  try {
    const res = await fetch(REPO_BANK_FILE, { cache: 'no-cache' });
    if (!res.ok) return;
    buf = await res.arrayBuffer();
  } catch {
    return; // offline
  }
  const sig = bankSignature(buf);
  if (stored?.meta?.sig === sig) return; // already up to date
  try {
    const { master, errors } = parseMaster(await readXlsx(buf), REPO_BANK_FILE);
    Object.assign(master.meta, { origin: 'repo', sig, file: `${REPO_BANK_FILE} (app data)`, warnings: errors.length });
    localStorage.setItem(MASTER_KEY, JSON.stringify(master));
    location.reload();
  } catch (err) {
    console.warn(`${REPO_BANK_FILE} could not be loaded — previous cable data kept.`, err);
  }
}

if (document.readyState === 'complete') syncRepoBank();
else window.addEventListener('load', () => { syncRepoBank(); });
