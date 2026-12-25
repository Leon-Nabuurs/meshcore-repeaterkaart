import {dictionaries} from "./i18n.mjs";
import { coordinates } from "./routes.mjs";

// The selected radio's position never leaves the browser.
export function companionPosition(panel) {
  const device = panel?._selectedDevice;
  const prefix = (device?.pubkey_prefix || device?.pubkey || panel?._config?.node_prefix || "").slice(0,6).toLowerCase();
  const states = panel?.hass?.states || {};
  const ids = Object.keys(states);
  const position = {};
  for (const axis of ["latitude", "longitude"]) {
    const candidates = ids.filter(id => id.startsWith("sensor.meshcore_") && (id.includes("_" + axis + "_") || id.endsWith("_" + axis)) &&
      (!prefix || id.startsWith("sensor.meshcore_" + prefix + "_")));
    if (candidates.length === 1) position[axis] = states[candidates[0]].state;
  }
  return coordinates(position.latitude, position.longitude) ||
    coordinates(device?.latitude, device?.longitude);
}

function insideRing(x, y, ring) {
  let inside = false;
  for (let i=0, j=ring.length-1; i<ring.length; j=i++) {
    const [a,b] = ring[i], [c,d] = ring[j];
    if ((b > y) !== (d > y) && x < (c-a)*(y-b)/(d-b)+a) inside = !inside;
  }
  return inside;
}

export function countryAt([y,x], polygons) {
  for (const [code,[west,south,east,north],rings] of polygons) {
    if (x < west || x > east || y < south || y > north) continue;
    if (insideRing(x,y,rings[0]) && !rings.slice(1).some(ring => insideRing(x,y,ring))) return code;
  }
  return null;
}

export function publicRepeaters(data, borders) {
  const found = new Map();
  for (const row of data) {
    if (row?.type !== 2 || !/^[0-9a-f]{64}$/i.test(row.public_key)) continue;
    const point = coordinates(row.adv_lat, row.adv_lon);
    if (!point || !countryAt(point,borders)) continue;
    const key = row.public_key.toUpperCase();
    const name = String(row.adv_name || key.slice(0,12)).slice(0,128);
    found.set(key, {key, point, name});
  }
  return [...found.values()];
}

export function combineNodes(local, directory, borders) {
  const nodes = new Map(directory.map(n => [n.key, n]));
  for (const entry of local) {
    let key = entry.key;
    if (key.length >= 12 && key.length < 64) {
      const possible = directory.filter(n => n.key.startsWith(key));
      if (possible.length === 1) key = possible[0].key;
    }
    const match = nodes.get(key);
    const inCountry = !borders.length || !entry.point || countryAt(entry.point,borders);
    if (!match && !inCountry) continue;
    nodes.set(key, {...entry, key, country:entry.point && inCountry ? countryAt(entry.point,borders) : match?.country, point: (inCountry && entry.point) || match?.point || null});
  }
  return [...nodes.values()];
}

export function originLabel(node,t=dictionaries[1]) {
  return node.added ? t.contact : node.local ? t.discovered : t.publicOnly;
}

const memoryCache = new Map();
const cacheKey = country => "meshcore.public.v1." + country;

function cachedDirectory(country, borders) {
  if (memoryCache.has(country)) return memoryCache.get(country);
  try {
    const stored = JSON.parse(localStorage.getItem(cacheKey(country)));
    if (!stored || !Array.isArray(stored.nodes) || !Number.isFinite(stored.time)) return null;
    // Keep locally cached map data separate from contact flags.
    const nodes = publicRepeaters(stored.nodes.map(({key,name,point}) => ({
      type: 2, public_key:key, adv_name:name, adv_lat:point[0], adv_lon:point[1]
    })),borders);
    if (nodes.length) return {nodes, time:stored.time};
  } catch { /* Storage can be disabled or full. */ }
  return null;
}

async function downloadDirectory(country, borders, signal) {
  const url = "/local/meshcore-repeaterkaart-" + country + ".json";
  const response = await fetch(url, { cache:"no-store", credentials:"same-origin", signal });
  if (!response.ok) throw new Error("MeshCore HTTP " + response.status);
  const data = await response.json();
  if (data?.country !== country || !Number.isFinite(data.time) || !Array.isArray(data.nodes)) throw new Error("Ongeldige kaartgegevens");
  const nodes = publicRepeaters(data.nodes,borders);
  if (!nodes.length) throw new Error("Geen openbare repeaters");
  const result = {nodes,time:data.time};
  memoryCache.set(country,result);
  try { localStorage.setItem(cacheKey(country), JSON.stringify(result)); } catch {}
  return result;
}
