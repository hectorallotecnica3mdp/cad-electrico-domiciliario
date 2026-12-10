// Catálogo de muebles realistas para el CAD.
// Medidas en cm. Cada mueble se dibuja centrado en (0,0) y luego se traslada/rota.

export const CATALOGO_MUEBLES = [
  { id: 'cama1', nombre: 'Cama 1 plaza', ancho: 90, alto: 190 },
  { id: 'cama2', nombre: 'Cama 2 plazas', ancho: 150, alto: 200 },
  { id: 'placard', nombre: 'Placard', ancho: 180, alto: 60 },
  { id: 'mesa', nombre: 'Mesa comedor', ancho: 120, alto: 80 },
  { id: 'mesaRatona', nombre: 'Mesa ratona', ancho: 80, alto: 50 },
  { id: 'sofa', nombre: 'Sofá 3 cuerpos', ancho: 200, alto: 90 },
  { id: 'heladera', nombre: 'Heladera', ancho: 70, alto: 70 },
  { id: 'cocina', nombre: 'Cocina/Horno', ancho: 60, alto: 60 },
  { id: 'lavarropas', nombre: 'Lavarropas', ancho: 60, alto: 60 },
  { id: 'mesada', nombre: 'Mesada', ancho: 200, alto: 60 },
  { id: 'escritorio', nombre: 'Escritorio', ancho: 120, alto: 70 },
  { id: 'bano', nombre: 'Inodoro', ancho: 40, alto: 65 },
  { id: 'ducha', nombre: 'Ducha', ancho: 80, alto: 80 },
  { id: 'pileta', nombre: 'Pileta baño', ancho: 60, alto: 50 },
];

export function mueblePorId(id) {
  return CATALOGO_MUEBLES.find((m) => m.id === id) || CATALOGO_MUEBLES[0];
}

export function primitivasMueble(tipo) {
  const m = mueblePorId(tipo);
  const w = m.ancho / 2, h = m.alto / 2;
  
  const rect = (x1, y1, x2, y2) => [
    { t: 'line', x1, y1, x2, y2: y1 },
    { t: 'line', x1: x2, y1, x2, y2 },
    { t: 'line', x1: x2, y1: y2, x2: x1, y2 },
    { t: 'line', x1, y1: y2, x2: x1, y2: y1 },
  ];

  // Base común
  const base = rect(-w, -h, w, h);

  switch (tipo) {
    case 'cama1':
    case 'cama2': {
      const cabecera = 20;
      base.push(...rect(-w, -h, w, -h + cabecera));
      // Almohadas
      if (tipo === 'cama1') {
        base.push(...rect(-w + 10, -h + 5, w - 10, -h + 15));
      } else {
        base.push(...rect(-w + 10, -h + 5, -5, -h + 15));
        base.push(...rect(5, -h + 5, w - 10, -h + 15));
      }
      // Manta cubre el resto
      base.push({ t: 'line', x1: -w + 5, y1: -h + cabecera + 40, x2: w - 5, y2: -h + cabecera + 40 });
      break;
    }
    case 'sofa': {
      const brazo = 25;
      // Respaldos y brazos (redondeados un poco)
      base.push({ t: 'line', x1: -w, y1: -h + 15, x2: -w + brazo, y2: -h + 15 });
      base.push({ t: 'line', x1: w - brazo, y1: -h + 15, x2: w, y2: -h + 15 });
      base.push({ t: 'line', x1: -w + brazo, y1: -h, x2: -w + brazo, y2: h });
      base.push({ t: 'line', x1: w - brazo, y1: -h, x2: w - brazo, y2: h });
      // Almohadones
      const anchoAlm = (w * 2 - brazo * 2) / 3;
      for (let i = 0; i < 3; i++) {
        const x1 = -w + brazo + (anchoAlm * i);
        const x2 = x1 + anchoAlm;
        base.push(...rect(x1 + 2, -h + 20, x2 - 2, h - 5));
      }
      break;
    }
    case 'mesa':
    case 'mesaRatona':
    case 'escritorio': {
      const mg = 10;
      base.push(...rect(-w + mg, -h + mg, w - mg, h - mg));
      // Patas
      const p = 4;
      base.push(...rect(-w + mg, -h + mg, -w + mg + p, -h + mg + p));
      base.push(...rect(w - mg - p, -h + mg, w - mg, -h + mg + p));
      base.push(...rect(-w + mg, h - mg - p, -w + mg + p, h - mg));
      base.push(...rect(w - mg - p, h - mg - p, w - mg, h - mg));
      break;
    }
    case 'heladera':
    case 'lavarropas':
    case 'cocina': {
      // Frente
      base.push({ t: 'line', x1: -w + 5, y1: -h + 5, x2: w - 5, y2: -h + 5 });
      if (tipo === 'cocina') {
        // Hornallas
        base.push({ t: 'circle', x: -w/2 + 10, y: -h/2, r: 8 });
        base.push({ t: 'circle', x: w/2 - 10, y: -h/2, r: 8 });
        base.push({ t: 'circle', x: -w/2 + 10, y: h/2 - 5, r: 8 });
        base.push({ t: 'circle', x: w/2 - 10, y: h/2 - 5, r: 8 });
      } else {
        // Puerta y manija
        base.push({ t: 'line', x1: 0, y1: -h, x2: 0, y2: h });
        base.push({ t: 'circle', x: -5, y: 0, r: 1.5 });
        base.push({ t: 'circle', x: 5, y: 0, r: 1.5 });
      }
      break;
    }
    case 'placard': {
      // Puertas
      base.push({ t: 'line', x1: 0, y1: -h, x2: 0, y2: h });
      base.push({ t: 'line', x1: -w, y1: 0, x2: -w + 10, y2: 0 });
      base.push({ t: 'line', x1: w, y1: 0, x2: w - 10, y2: 0 });
      // Barral
      base.push({ t: 'line', x1: -w + 10, y1: -h + 5, x2: w - 10, y2: -h + 5 });
      break;
    }
    case 'mesada': {
      // Pileta doble con bordes curvos (usamos arcos)
      const pW = w - 20;
      const pH = h - 15;
      
      // Pileta izquierda
      base.push({ t: 'line', x1: -pW/2, y1: -pH/2, x2: -pW/2, y2: pH/2 });
      base.push({ t: 'arc', cx: -pW/2, cy: -pH/2, r: 8, a0: Math.PI, delta: Math.PI/2 });
      base.push({ t: 'arc', cx: -pW/2, cy: pH/2, r: 8, a0: Math.PI/2, delta: Math.PI/2 });
      base.push({ t: 'line', x1: -pW/2, y1: -pH/2 - 8, x2: 0, y2: -pH/2 - 8 });
      base.push({ t: 'line', x1: -pW/2, y1: pH/2 + 8, x2: 0, y2: pH/2 + 8 });
      
      // Pileta derecha
      base.push({ t: 'line', x1: pW/2, y1: -pH/2, x2: pW/2, y2: pH/2 });
      base.push({ t: 'arc', cx: pW/2, cy: -pH/2, r: 8, a0: Math.PI/2, delta: -Math.PI/2 });
      base.push({ t: 'arc', cx: pW/2, cy: pH/2, r: 8, a0: 0, delta: -Math.PI/2 });
      base.push({ t: 'line', x1: 0, y1: -pH/2 - 8, x2: pW/2, y2: -pH/2 - 8 });
      base.push({ t: 'line', x1: 0, y1: pH/2 + 8, x2: pW/2, y2: pH/2 + 8 });
      
      // Canilla
      base.push({ t: 'circle', x: 0, y: -h + 5, r: 3 });
      base.push({ t: 'line', x1: 0, y1: -h + 5, x2: 0, y2: -pH/2 });
      break;
    }
    case 'bano': {
      // Tanque y taza (vista superior realista)
      const tW = w - 15;
      base.push({ t: 'line', x1: -tW/2, y1: -h, x2: tW/2, y2: -h });
      base.push({ t: 'line', x1: -tW/2, y1: -h, x2: -tW/2, y2: -h + 10 });
      base.push({ t: 'line', x1: tW/2, y1: -h, x2: tW/2, y2: -h + 10 });
      base.push({ t: 'line', x1: -tW/2, y1: -h + 10, x2: tW/2, y2: -h + 10 });
      
      // Taza (elipse hecha con arcos)
      base.push({ t: 'arc', cx: -10, cy: 5, r: 15, a0: Math.PI/2, delta: Math.PI });
      base.push({ t: 'arc', cx: 10, cy: 5, r: 15, a0: Math.PI/2, delta: -Math.PI });
      break;
    }
    case 'ducha': {
      // Plato de ducha con desagüe
      base.push({ t: 'circle', x: 0, y: 0, r: 8 });
      base.push({ t: 'line', x1: -w, y1: -h, x2: w, y2: h });
      // Rejilla
      base.push({ t: 'line', x1: -4, y1: -8, x2: 4, y2: 8 });
      base.push({ t: 'line', x1: -8, y1: 0, x2: 8, y2: 0 });
      break;
    }
    case 'pileta': {
      // Lavamanos curvo
      base.push({ t: 'line', x1: -w + 10, y1: -h, x2: w - 10, y2: -h });
      base.push({ t: 'line', x1: -w + 10, y1: -h, x2: -w + 10, y2: -h + 15 });
      base.push({ t: 'line', x1: w - 10, y1: -h, x2: w - 10, y2: -h + 15 });
      
      // Pileta ovalada
      base.push({ t: 'arc', cx: -w/2 + 15, cy: 0, r: 12, a0: 0, delta: Math.PI });
      base.push({ t: 'arc', cx: w/2 - 15, cy: 0, r: 12, a0: 0, delta: -Math.PI });
      base.push({ t: 'line', x1: -w/2 + 15, y1: -12, x2: w/2 - 15, y2: -12 });
      base.push({ t: 'line', x1: -w/2 + 15, y1: 12, x2: w/2 - 15, y2: 12 });
      break;
    }
  }
  return base;
}