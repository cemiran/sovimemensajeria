// Motor de optimización de rutas (sin dependencias externas).
// - Distancia: Haversine x factor de calle (aprox. distancia real en ciudad).
// - Secuencia: ruta abierta (sin regreso) de un extremo de la zona al opuesto + mejora 2-opt / Or-opt; prioridad alta primero.
// - Ventanas horarias: penalización por llegar fuera de ventana.
// - Reparto entre repartidores: barrido polar (sweep) balanceado por carga + capacidad.

const R = 6371;
function haversine(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function buildMatrix(points, roadFactor) {
  const n = points.length;
  const m = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const d = haversine(points[i], points[j]) * roadFactor;
      m[i][j] = d;
      m[j][i] = d;
    }
  return m;
}

function pathLength(order, m, returnToDepot) {
  let d = 0;
  let prev = 0;
  for (const i of order) {
    d += m[prev][i];
    prev = i;
  }
  if (returnToDepot && order.length) d += m[prev][0];
  return d;
}

function toMin(hhmm) {
  if (!hhmm) return null;
  const [h, mm] = String(hhmm).split(':').map(Number);
  return h * 60 + (mm || 0);
}
function fmtTime(mins) {
  mins = Math.round(mins);
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Costo = km + penalización por violar ventanas (equivalente en km).
function cost(order, m, stops, opts) {
  let d = 0;
  let t = opts.startMin;
  let prev = 0;
  let penalty = 0;
  for (const i of order) {
    const leg = m[prev][i];
    d += leg;
    t += opts.tm ? opts.tm[prev][i] : (leg / opts.speed) * 60;
    const s = stops[i - 1];
    const ws = toMin(s.window_start);
    const we = toMin(s.window_end);
    if (ws != null && t < ws) t = ws; // espera
    if (we != null && t > we) penalty += (t - we) * 0.5; // 0.5 km por minuto tarde
    t += opts.service;
    prev = i;
  }
  if (opts.returnToDepot && order.length) d += m[prev][0];
  return d + penalty;
}

// lo..hi: posiciones que se pueden mover (las de fuera quedan fijas: prioridad alta al inicio, extremos de la ruta abierta)
function twoOpt(order, evalFn, lo = 0, hi = order.length - 1) {
  let best = order.slice();
  let bestCost = evalFn(best);
  let improved = true;
  let iter = 0;
  while (improved && iter++ < 60) {
    improved = false;
    for (let i = lo; i < hi; i++) {
      for (let k = i + 1; k <= hi; k++) {
        const cand = best.slice(0, i).concat(best.slice(i, k + 1).reverse(), best.slice(k + 1));
        const c = evalFn(cand);
        if (c + 1e-9 < bestCost) {
          best = cand;
          bestCost = c;
          improved = true;
        }
      }
    }
  }
  return best;
}

function orOpt(order, evalFn, lo = 0, hi = order.length - 1) {
  let best = order.slice();
  let bestCost = evalFn(best);
  let improved = true;
  let iter = 0;
  while (improved && iter++ < 30) {
    improved = false;
    for (let len = 1; len <= 3; len++) {
      for (let i = lo; i + len - 1 <= hi; i++) {
        const seg = best.slice(i, i + len);
        const rest = best.slice(0, i).concat(best.slice(i + len));
        for (let j = lo; j <= hi - len + 1; j++) {
          if (j === i) continue;
          const cand = rest.slice(0, j).concat(seg, rest.slice(j));
          const c = evalFn(cand);
          if (c + 1e-9 < bestCost) {
            best = cand;
            bestCost = c;
            improved = true;
          }
        }
      }
    }
  }
  return best;
}

// Las dos paradas más separadas por calle (ida + vuelta, por si la matriz real no es simétrica).
function farthestPair(nodes, km) {
  let best = [nodes[0], nodes[nodes.length - 1]];
  let bd = -1;
  for (let x = 0; x < nodes.length; x++)
    for (let y = x + 1; y < nodes.length; y++) {
      const a = nodes[x], b = nodes[y];
      const d = km[a][b] + km[b][a];
      if (d > bd) { bd = d; best = [a, b]; }
    }
  return best;
}

// Ruta abierta de s a e por inserción más barata: cada parada entra en el tramo donde menos alarga el camino.
// Sin regreso: el camino termina en e.
function cheapestInsertionPath(nodes, m, s, e) {
  const path = s === e ? [s] : [s, e];
  const left = nodes.filter((x) => x !== s && x !== e);
  while (left.length) {
    let bi = 0, bp = 1, bc = Infinity;
    for (let k = 0; k < left.length; k++) {
      const j = left[k];
      if (path.length === 1) { const c = m[path[0]][j]; if (c < bc) { bc = c; bi = k; bp = 1; } continue; }
      for (let p = 1; p < path.length; p++) {
        const c = m[path[p - 1]][j] + m[j][path[p]] - m[path[p - 1]][path[p]];
        if (c < bc) { bc = c; bi = k; bp = p; }
      }
    }
    path.splice(bp, 0, left[bi]);
    left.splice(bi, 1);
  }
  return path;
}

// Ruta abierta (Open TSP) entre los dos extremos del grupo: la primera parada en un extremo, la última en el opuesto,
// las intermedias optimizadas con 2-opt y Or-opt sin mover los extremos. El sentido (cuál extremo va primero) es el
// más corto contando el tramo desde el punto de salida (almacén, domicilio o ubicación del repartidor).
function openRoute(prefix, nodes, m, km, evalFn) {
  if (nodes.length <= 1) return prefix.concat(nodes);
  const [a, b] = farthestPair(nodes, km);
  const lo = prefix.length + 1;
  const hi = prefix.length + nodes.length - 2;
  // se prueban los dos sentidos y se queda el más corto; si hay prioridad alta antes, se descarta el sentido
  // que dejaría la última entrega cerca de la primera (circuito)
  const f = prefix.length ? prefix[0] : null;
  const span = km[a][b] + km[b][a];
  let full = null, best = Infinity;
  for (const [s, e] of [[a, b], [b, a]]) {
    let cand = prefix.concat(cheapestInsertionPath(nodes, m, s, e));
    if (hi >= lo) { cand = twoOpt(cand, evalFn, lo, hi); cand = orOpt(cand, evalFn, lo, hi); cand = twoOpt(cand, evalFn, lo, hi); }
    const loop = f != null && km[f][e] + km[e][f] < 0.25 * span;
    const c = evalFn(cand) + (loop ? 1e6 : 0);
    if (c < best) { best = c; full = cand; }
  }
  return full;
}

/**
 * Optimiza una ruta.
 * @param depot {lat,lng}
 * @param stops [{id, lat, lng, priority, window_start, window_end}]
 * @param settings {avg_speed_kmh, service_minutes, road_factor, start_time}
 */
// matrix (opcional): { km, min } por calle y en minutos (Google), en el orden [almacén, ...paradas con ubicación]
function optimizeRoute(depot, stops, settings = {}, { returnToDepot = false, startTime, matrix } = {}) {
  const opts = {
    speed: Number(settings.avg_speed_kmh) || 22,
    service: Number(settings.service_minutes) || 6,
    roadFactor: Number(settings.road_factor) || 1.35,
    startMin: toMin(startTime || settings.start_time || '09:00'),
    returnToDepot,
  };
  const valid = stops.filter((s) => Number.isFinite(s.lat) && Number.isFinite(s.lng));
  const invalid = stops.filter((s) => !(Number.isFinite(s.lat) && Number.isFinite(s.lng)));
  const points = [depot, ...valid];
  const real = matrix && matrix.km.length === points.length ? matrix : null;
  // con tiempos reales se optimiza por minutos de manejo (convertidos a km equivalentes) y se reportan km reales
  const kmM = real ? real.km : buildMatrix(points, opts.roadFactor);
  const m = real ? real.min.map((row) => row.map((x) => (x * opts.speed) / 60)) : kmM;
  if (real) opts.tm = real.min;

  // Distancia en el orden original (como llegaron los pedidos) para medir el ahorro.
  const originalOrder = valid.map((_, i) => i + 1);
  const originalKm = pathLength(originalOrder, kmM, returnToDepot);

  // Por nivel de prioridad (rank: 1 escalados, 2 alta antigua, 3 alta, 4 normal; sin rank: alta=1, normal=2);
  // cada nivel va antes que el siguiente y dentro de cada uno se optimiza.
  const rankOf = (s) => (Number(s.rank) > 0 ? Number(s.rank) : s.priority === 'alta' ? 1 : 2);
  const ranks = [...new Set(valid.map(rankOf))].sort((a, b) => a - b);
  const evalFn = (o) => cost(o, m, valid, opts);

  // Cada grupo va en ruta abierta de un extremo de su zona al opuesto (sin circuito ni regreso al inicio);
  // cada grupo arranca en el extremo que más convenga desde la última parada del grupo anterior.
  let full = [];
  for (const r of ranks) full = openRoute(full, originalOrder.filter((i) => rankOf(valid[i - 1]) === r), m, kmM, evalFn);

  // Calcular ETAs y tramos
  let t = opts.startMin;
  let prev = 0;
  let totalKm = 0;
  let late = 0;
  const sequence = full.map((i, idx) => {
    const leg = kmM[prev][i];
    totalKm += leg;
    t += real ? real.min[prev][i] : (leg / opts.speed) * 60;
    const s = valid[i - 1];
    const ws = toMin(s.window_start);
    const we = toMin(s.window_end);
    if (ws != null && t < ws) t = ws;
    const onTime = we == null || t <= we;
    if (!onTime) late++;
    const eta = fmtTime(t);
    t += opts.service;
    prev = i;
    return { id: s.id, seq: idx + 1, leg_km: +leg.toFixed(2), eta, on_time: onTime };
  });
  if (returnToDepot && full.length) totalKm += kmM[prev][0];
  const estMinutes = t - opts.startMin;

  return {
    sequence,
    unlocated: invalid.map((s) => s.id),
    distance_km: +totalKm.toFixed(2),
    original_distance_km: +originalKm.toFixed(2),
    saving_pct: originalKm > 0 ? +(((originalKm - totalKm) / originalKm) * 100).toFixed(1) : 0,
    est_minutes: Math.round(estMinutes),
    late_stops: late,
    source: real ? 'google' : 'aprox',
  };
}

/**
 * Reparte pedidos entre repartidores con barrido polar alrededor del almacén,
 * balanceando número de paradas y respetando la capacidad de cada uno.
 */
function splitAmongDrivers(depot, stops, drivers) {
  const withAngle = stops
    .filter((s) => Number.isFinite(s.lat) && Number.isFinite(s.lng))
    .map((s) => ({ ...s, ang: Math.atan2(s.lat - depot.lat, s.lng - depot.lng) }))
    .sort((a, b) => a.ang - b.ang);
  const noCoords = stops.filter((s) => !(Number.isFinite(s.lat) && Number.isFinite(s.lng)));
  if (!withAngle.length || !drivers.length)
    return { assignments: drivers.map((d) => ({ driver: d, stops: [] })), overflow: stops };

  // Inicio del barrido en el mayor hueco angular (evita partir un grupo de clientes)
  let gapIdx = 0;
  let maxGap = -1;
  for (let i = 0; i < withAngle.length; i++) {
    const a = withAngle[i].ang;
    const b = i + 1 < withAngle.length ? withAngle[i + 1].ang : withAngle[0].ang + 2 * Math.PI;
    if (b - a > maxGap) {
      maxGap = b - a;
      gapIdx = (i + 1) % withAngle.length;
    }
  }
  const rotated = withAngle.slice(gapIdx).concat(withAngle.slice(0, gapIdx));

  const totalCap = drivers.reduce((a, d) => a + (d.capacity || 40), 0);
  const n = rotated.length;
  const result = [];
  let idx = 0;
  drivers.forEach((d, k) => {
    const share = k === drivers.length - 1 ? n - idx : Math.round((n * (d.capacity || 40)) / totalCap);
    const take = Math.min(share, d.capacity || 40, n - idx);
    result.push({ driver: d, stops: rotated.slice(idx, idx + take) });
    idx += take;
  });
  const overflow = rotated.slice(idx).concat(noCoords);
  return { assignments: result, overflow };
}

// Zonas compactas balanceadas: k grupos (uno por repartidor) de puntos cercanos entre sí, cada uno con su cupo
// (proporcional a la capacidad). k-means con asignación por "arrepentimiento" para respetar cupos.
function balancedZones(points, caps, iters = 10) {
  const k = caps.length, n = points.length;
  if (!k || !n) return caps.map(() => []);
  const d = (a, b) => { const dy = a.lat - b.lat, dx = (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180); return dx * dx + dy * dy; };
  // semillas separadas: el más lejano del centro y luego el más lejano de las ya elegidas
  const c0 = { lat: points.reduce((a, p) => a + p.lat, 0) / n, lng: points.reduce((a, p) => a + p.lng, 0) / n };
  let cent = [points.reduce((b, p) => (d(p, c0) > d(b, c0) ? p : b), points[0])];
  while (cent.length < Math.min(k, n)) cent.push(points.reduce((b, p) => (Math.min(...cent.map((c) => d(p, c))) > Math.min(...cent.map((c) => d(b, c))) ? p : b), points[0]));
  while (cent.length < k) cent.push(cent[cent.length - 1]);
  cent = cent.map((c) => ({ lat: c.lat, lng: c.lng }));
  let groups = [];
  for (let it = 0; it < iters; it++) {
    const left = caps.slice();
    groups = caps.map(() => []);
    // primero los puntos que más pierden si no van a su zona más cercana
    const order = points.map((p, i) => { const ds = cent.map((c, j) => [d(p, c), j]).sort((a, b) => a[0] - b[0]); return { i, ds, regret: (ds[1]?.[0] ?? ds[0][0]) - ds[0][0] }; }).sort((a, b) => b.regret - a.regret);
    for (const o of order) { const pick = o.ds.find(([, j]) => left[j] > 0) || o.ds[0]; groups[pick[1]].push(o.i); left[pick[1]]--; }
    let moved = 0;
    cent = cent.map((c, j) => { const g = groups[j]; if (!g.length) return c; const nc = { lat: g.reduce((a, i) => a + points[i].lat, 0) / g.length, lng: g.reduce((a, i) => a + points[i].lng, 0) / g.length }; moved += d(nc, c); return nc; });
    if (moved < 1e-10) break;
  }
  return groups.map((g) => g.map((i) => points[i]));
}

module.exports = { haversine, optimizeRoute, splitAmongDrivers, balancedZones };
