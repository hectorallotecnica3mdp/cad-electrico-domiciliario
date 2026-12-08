// Geometría de dibujo compartida por el lienzo, el DXF y la impresión.
// Todo en centímetros, sistema de pantalla (y hacia abajo).
import { wallLength } from './geometry.js';

export const ESPESOR = 15;

export function dirMuro(m) {
  const L = wallLength(m) || 1;
  const u = { x: (m.x2 - m.x1) / L, y: (m.y2 - m.y1) / L };
  return { L, u, n: { x: -u.y, y: u.x } };
}
export const puntoEnMuro = (m, s) => {
  const { u } = dirMuro(m);
  return { x: m.x1 + u.x * s, y: m.y1 + u.y * s };
};

/** Intervalo [s0,s1] ocupado por una abertura sobre su muro (recortado). */
export function intervaloAbertura(m, o) {
  const { L } = dirMuro(m);
  const s0 = Math.max(0, o.pos - o.ancho / 2);
  const s1 = Math.min(L, o.pos + o.ancho / 2);
  return [s0, s1];
}

/** Tramos macizos del muro (sin aberturas). */
export function tramosMuro(m, aberturas) {
  const { L } = dirMuro(m);
  const huecos = aberturas
    .filter((o) => o.muro === m.id)
    .map((o) => intervaloAbertura(m, o))
    .filter(([a, b]) => b > a)
    .sort((p, q) => p[0] - q[0]);
  const tramos = [];
  let cur = 0;
  for (const [a, b] of huecos) {
    if (a > cur) tramos.push([cur, a]);
    cur = Math.max(cur, b);
  }
  if (cur < L) tramos.push([cur, L]);
  return tramos;
}

/** Primitivas de una puerta o ventana: líneas y arco de giro. */
export function primitivasAbertura(m, o) {
  const { u, n } = dirMuro(m);
  const [s0, s1] = intervaloAbertura(m, o);
  const A = puntoEnMuro(m, s0), B = puntoEnMuro(m, s1);
  const esp = m.esp || ESPESOR;
  const prims = [];
  if (o.tipo === 'ventana') {
    for (const k of [-esp / 2, 0, esp / 2]) {
      prims.push({ t: 'line', x1: A.x + n.x * k, y1: A.y + n.y * k, x2: B.x + n.x * k, y2: B.y + n.y * k });
    }
    return prims;
  }
  const ancho = s1 - s0;
  const g = o.giro === -1 ? -1 : 1; // lado hacia donde abre la hoja
  const hingeAtA = !o.espejo;
  const H = hingeAtA ? A : B;
  const closed = hingeAtA ? u : { x: -u.x, y: -u.y };
  const open = { x: n.x * g, y: n.y * g };
  const tip = { x: H.x + open.x * ancho, y: H.y + open.y * ancho };
  prims.push({ t: 'line', x1: H.x, y1: H.y, x2: tip.x, y2: tip.y });
  const a0 = Math.atan2(closed.y, closed.x);
  let delta = Math.atan2(open.y, open.x) - a0;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;
  prims.push({ t: 'arc', cx: H.x, cy: H.y, r: ancho, a0, delta });
  // Jambas
  for (const P of [A, B]) {
    prims.push({ t: 'line', x1: P.x - n.x * esp / 2, y1: P.y - n.y * esp / 2, x2: P.x + n.x * esp / 2, y2: P.y + n.y * esp / 2 });
  }
  return prims;
}

/** Primitivas del símbolo eléctrico, centradas en (0,0). */
export function simbolo(tipo) {
  const sq = (h) => [
    { t: 'line', x1: -h, y1: -h, x2: h, y2: -h }, { t: 'line', x1: h, y1: -h, x2: h, y2: h },
    { t: 'line', x1: h, y1: h, x2: -h, y2: h }, { t: 'line', x1: -h, y1: h, x2: -h, y2: -h },
  ];
  switch (tipo) {
    case 'luz':
      return [{ t: 'circle', x: 0, y: 0, r: 10 }, { t: 'line', x1: -7, y1: -7, x2: 7, y2: 7 }, { t: 'line', x1: -7, y1: 7, x2: 7, y2: -7 }];
    case 'interruptor':
      return [{ t: 'circle', x: 0, y: 0, r: 5 }, { t: 'line', x1: 4, y1: -4, x2: 15, y2: -15 }, { t: 'line', x1: 15, y1: -15, x2: 20, y2: -12 }];
    case 'toma1':
      return [{ t: 'circle', x: 0, y: 0, r: 9 }, { t: 'line', x1: -9, y1: 0, x2: 9, y2: 0 }];
    case 'toma2':
      return [{ t: 'circle', x: 0, y: 0, r: 9 }, { t: 'line', x1: -9, y1: -3.5, x2: 9, y2: -3.5 }, { t: 'line', x1: -9, y1: 3.5, x2: 9, y2: 3.5 }];
    case 'aire':
      return [...sq(10), { t: 'text', x: 0, y: 0, h: 8, s: 'AA' }];
    case 'cocina':
      return [...sq(10), { t: 'circle', x: 0, y: 0, r: 5 }];
    default:
      return [{ t: 'circle', x: 0, y: 0, r: 8 }];
  }
}

/** Posición de la cota de un muro (a un lado, desplazada). */
export function cotaMuro(m, desplaz = 28) {
  const { L, u, n } = dirMuro(m);
  const mid = puntoEnMuro(m, L / 2);
  return {
    texto: String(Math.round(L)),
    x: mid.x + n.x * desplaz, y: mid.y + n.y * desplaz,
    angulo: Math.atan2(u.y, u.x),
    a: { x: m.x1 + n.x * desplaz * 0.6, y: m.y1 + n.y * desplaz * 0.6 },
    b: { x: m.x2 + n.x * desplaz * 0.6, y: m.y2 + n.y * desplaz * 0.6 },
  };
}
