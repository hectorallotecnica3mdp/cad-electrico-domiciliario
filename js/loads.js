// Cuadro de cargas automático (lógica pura).
import {
  TENSION, TIPOS_CIRCUITO, TIPOS_PUNTO, VA_BOCA_ILUMINACION, FACTOR_IUG, VA_TUG, VA_TUE_MIN,
  dimensionarCircuito, simultaneidad, LIMITE_MONOFASICO_VA, DIFERENCIALES, PROTECCIONES,
} from './rules.js';

/** Potencia (VA) de un circuito según las reglas de demanda. */
export function potenciaCircuito(circuito, puntos) {
  const bocas = puntos.filter((q) => TIPOS_PUNTO[q.tipo].boca);
  if (circuito.tipo === 'IUG') return FACTOR_IUG * bocas.length * VA_BOCA_ILUMINACION;
  if (circuito.tipo === 'TUG') return bocas.length ? VA_TUG : 0;
  if (!bocas.length) return 0;
  const real = puntos.reduce((s, q) => s + (q.va ?? TIPOS_PUNTO[q.tipo].va), 0);
  return Math.max(VA_TUE_MIN, real);
}

export function cuadroDeCargas(p) {
  const filas = p.circuitos.map((c) => {
    const pts = p.puntos.filter((q) => q.circuito === c.id);
    const bocas = pts.filter((q) => TIPOS_PUNTO[q.tipo].boca).length;
    const interruptores = pts.filter((q) => q.tipo === 'interruptor' || q.tipo === 'combinacion').length;
    const va = potenciaCircuito(c, pts);
    const corriente = va / TENSION;
    const dim = dimensionarCircuito(c.tipo, corriente);
    return {
      id: c.id, nombre: c.nombre, tipo: c.tipo, color: c.color,
      bocas, interruptores, va, corriente,
      proteccion: dim.proteccion, seccion: dim.seccion, excede: dim.excede,
      maxBocas: TIPOS_CIRCUITO[c.tipo].maxBocas,
      uso: dim.proteccion ? (corriente / dim.proteccion) * 100 : 0,
    };
  });
  const activos = filas.filter((f) => f.bocas > 0);
  const totalVA = filas.reduce((s, f) => s + f.va, 0);
  const coef = simultaneidad(activos.length);
  const demandaVA = totalVA * coef;
  const corrienteTotal = demandaVA / TENSION;
  // El interruptor general protege la demanda; el diferencial debe soportar al menos esa corriente nominal.
  const general = PROTECCIONES.find((x) => x >= corrienteTotal) || PROTECCIONES[PROTECCIONES.length - 1];
  const diferencial = DIFERENCIALES.find((d) => d >= general) || DIFERENCIALES[DIFERENCIALES.length - 1];
  return {
    filas,
    totalBocas: filas.reduce((s, f) => s + f.bocas, 0),
    totalVA, coef, demandaVA, corrienteTotal,
    general, diferencial,
    trifasico: demandaVA > LIMITE_MONOFASICO_VA,
  };
}
