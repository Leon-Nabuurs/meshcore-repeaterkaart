// MeshCore Chat stores each reception separately. Never join consecutive logs.
function hex(value) {
  const key = typeof value === "string" ? value.trim().toUpperCase() : "";
  return /^(?:[0-9A-F]{2}){1,32}$/.test(key) ? key : "";
}

export function routesOf(message) {
  const logs = message?.rxLogData;
  if (!Array.isArray(logs)) return [];
  return logs.map((log, index) => {
    let codes = Array.isArray(log?.path_nodes) ? log.path_nodes.map(hex) : [];
    if (!codes.length && typeof log?.path === "string") {
      const path = log.path.trim().toUpperCase();
      const count = Number(log.path_len ?? log.hop_count);
      const width = log.path_hash_size ? 2 * Number(log.path_hash_size) : path.length / count;
      if ([2, 4, 6].includes(width) && path.length % width === 0 &&
          /^[0-9A-F]+$/.test(path) && (!count || count * width === path.length)) {
        codes = path.match(new RegExp(".{" + width + "}", "g"));
      }
    }
    return { number: index + 1, codes };
  }).filter(route => route.codes.length);
}

export function coordinates(lat, lon) {
  const numeric = v => typeof v === "number" || (typeof v === "string" && v.trim() !== "");
  if (!numeric(lat) || !numeric(lon)) return null;
  const a = Number(lat), b = Number(lon);
  return Math.abs(a) <= 85.051129 && Math.abs(b) <= 180 && (a || b) ? [a, b] : null;
}

export function repeaters(contacts) {
  const found = new Map();
  for (const contact of contacts) {
    if (Number(contact?.type) !== 2) continue;
    const key = hex(contact.public_key) || hex(contact.pubkey_prefix);
    if (!key) continue;
    const point = coordinates(contact.latitude, contact.longitude) ||
      coordinates(contact.adv_lat, contact.adv_lon);
    if (!found.has(key) || point) {
      found.set(key, { key, name: String(contact.adv_name || contact.adv_name_raw || key.slice(0, 12)), point,
        added: contact.added_to_node === true, local: true });
    }
  }
  return [...found.values()];
}

export function resolveRoute(codes, contacts, choices) {
  return codes.map((code, index) => {
    const matches = code ? contacts.filter(c => c.key.startsWith(code)) : [];
    const node = matches.length === 1 ? matches[0] : matches.find(c => c.key === choices.get(index));
    return { code, matches, node, point: node?.point, number: index + 1 };
  });
}

// Unknown or ambiguous hops interrupt the line, even if later hops are known.
export function segments(hops) {
  const parts = [];
  let part = [];
  for (const { point } of hops) {
    if (!point) part = [];
    else {
      if (!part.length) parts.push(part);
      part.push(point);
    }
  }
  return parts.filter(p => p.length > 1);
}
