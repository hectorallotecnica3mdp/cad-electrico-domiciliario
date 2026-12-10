// Catálogo de muebles para el CAD. Solo visual: no afecta validador ni cargas.
// Medidas en cm. Cada mueble se dibuja centrado en (0,0) y luego se traslada/rota.

export const CATALOGO_MUEBLES = [
  { id: 'cama1', nombre: 'Cama 1 plaza', ancho: 90, alto: 190 },
  { id: 'cama2', nombre: 'Cama 2 plazas', ancho: 140, alto: 190 },
  { id: 'placard', nombre: 'Placard', ancho: 180, alto: 60 },
  { id: 'mesa', nombre: 'Mesa', ancho: 120, alto: 80 },
  { id: 'mesaRatona', nombre: 'Mesa ratona', ancho: 80, alto: 50 },
  { id: 'sofa', nombre: 'Sofá', ancho: 200, alto: 90 },
  { id: 'heladera', nombre: 'Heladera', ancho: 70, alto: 70 },
  { id: 'cocina', nombre: 'Cocina', ancho: 60, alto: 60 },
  { id: 'lavarropas', nombre: 'Lavarropas', ancho: 60, alto: 60 },
  { id: 'mesada', nombre: 'Mesada', ancho: 200, alto: 60 },
  { id: 'escritorio', nombre: 'Escritorio', ancho: 120, alto: 70 },
  { id: 'bano', nombre: 'Inodoro', ancho: 40, alto: 60 },
  { id: 'ducha', nombre: 'Ducha', ancho: 80, alto: 80 },
  { id: 'pileta', nombre: 'Pileta baño', ancho: 60, alto: 50 },
];

/** Devuelve el mueble del catálogo por id. */
export function mueblePorId(id) {
  return CATALOGO_MUEBLES.find((m) => m.id === id) || CATALOGO_MUEBLES[0];
}

/**
 * Primitivas de un mueble, centradas en (0,0) y sin rotar.
 * Se dibujan como rectángulo con líneas internas simples según tipo.
 */
export function primitivasMueble(tipo) {
  const m = mueblePorId(tipo);
  const w = m.ancho / 2, h = m.alto / 2;
  const prims = [
    { t: 'line', x1: -w, y1: -h, x2: w, y2: -h },
    { t: 'line', x1: w, y1: -h, x2: w, y2: h },
    { t: 'line', x1: w, y1: h, x2: -w, y2: h },
    { t: 'line', x1: -w, y1: h, x2: -w, y2: -h },
  ];
  // Líneas internas para distinguir muebles.
  switch (tipo) {
    case 'cama1':
    case 'cama2': {
      const yAlm = h - 30;
      prims.push({ t: 'line', x1: -w, y1: yAlm, x2: w, y2: yAlm });
      prims.push({ t: 'line', x1: -w + 10, y1: -h + 10, x2: w - 10, y2: -h + 10 });
      break;
    }
    case 'sofa':
      prims.push({ t: 'line', x1: -w, y1: -h + 25, x2: w, y2: -h + 25 });
      prims.push({ t: 'line', x1: -w, y1: h - 25, x2: w, y2: h - 25 });
      break;
    case 'mesa':
    case 'mesaRatona':
    case 'escritorio':
      prims.push({ t: 'line', x1: -w + 10, y1: -h + 10, x2: w - 10, y2: -h + 10 });
      prims.push({ t: 'line', x1: -w + 10, y1: h - 10, x2: w - 10, y2: h - 10 });
      break;
    case 'heladera':
    case 'lavarropas':
    case 'cocina':
      prims.push({ t: 'line', x1: -w + 5, y1: -h + 5, x2: w - 5, y2: -h + 5 });
      break;
    case 'bano':
      prims.push({ t: 'circle', x: 0, y: 5, r: 15 });
      break;
    case 'ducha':
      prims.push({ t: 'circle', x: 0, y: 0, r: 15 });
      prims.push({ t: 'line', x1: -w, y1: h, x2: w, y2: -h });
      break;
    case 'pileta':
      prims.push({ t: 'circle', x: 0, y: 0, r: 15 });
      break;
    default:
      break;
  }
  return prims;
}