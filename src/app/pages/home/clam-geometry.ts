/* taper de pollería en 3D: paredes inclinadas con esquinas redondeadas, armadas con tiras ✿
   cada tira es un trapecio que une el contorno de abajo con el de arriba */

export interface Panel { css: Record<string, string> }

interface Outline { a: number; b: number; r: number } // medio ancho, media profundidad, radio de esquina

const CORNER_SEGS = 4;

/* puntos del contorno redondeado; la misma lista de ángulos sirve para contornos paralelos */
const outline = ({ a, b, r }: Outline): [number, number][] => {
  const pts: [number, number][] = [];
  const centers: [number, number, number][] = [[a - r, b - r, 0], [-(a - r), b - r, 90], [-(a - r), -(b - r), 180], [a - r, -(b - r), 270]];
  for (const [cx, cz, start] of centers) {
    for (let j = 0; j <= CORNER_SEGS; j++) {
      const t = ((start + (90 / CORNER_SEGS) * j) * Math.PI) / 180;
      pts.push([cx + r * Math.cos(t), cz + r * Math.sin(t)]);
    }
  }
  return pts;
};

const r2 = (n: number) => Math.round(n * 100) / 100;

/** tiras entre dos contornos paralelos: `bottom` en yBottom, `top` a una altura h encima (y crece hacia abajo en CSS) */
export const ring = (bottom: Outline, top: Outline, yBottom: number, h: number): Panel[] => {
  const p0 = outline(bottom);
  const p1 = outline(top);
  const out: Panel[] = [];
  let along = 0; // recorrido del contorno, para que la textura siga de una tira a la otra
  for (let i = 0; i < p0.length; i++) {
    const j = (i + 1) % p0.length;
    const [ax, az] = p0[i], [bx, bz] = p0[j];
    const [cx, cz] = p1[i], [dx, dz] = p1[j];
    const lb = Math.hypot(bx - ax, bz - az);
    const lt = Math.hypot(dx - cx, dz - cz);
    if (lb < 0.05 && lt < 0.05) continue;
    const offset = along;
    along += lt;
    const mbx = (ax + bx) / 2, mbz = (az + bz) / 2;
    const mtx = (cx + dx) / 2, mtz = (cz + dz) / 2;
    // normal hacia afuera
    let nx = bz - az, nz = -(bx - ax);
    const nl = Math.hypot(nx, nz) || 1;
    nx /= nl; nz /= nl;
    if (nx * mbx + nz * mbz < 0) { nx = -nx; nz = -nz; }
    const d = (mtx - mbx) * nx + (mtz - mbz) * nz; // cuánto se abre (+) o se cierra (-)
    const s = Math.hypot(d, h);
    const lean = Math.atan2(d, h);
    const yaw = Math.atan2(nx, nz);
    const w = Math.max(lb, lt) + 1;
    const inset = (w - Math.min(lb, lt) - 1) / 2;
    const clip = lt >= lb
      ? `polygon(0 0, 100% 0, ${r2(w - inset)}px 100%, ${r2(inset)}px 100%)`
      : `polygon(${r2(inset)}px 0, ${r2(w - inset)}px 0, 100% 100%, 0 100%)`;
    out.push({
      css: {
        width: `${r2(w)}px`,
        height: `${r2(s + 0.6)}px`,
        left: `${r2(-w / 2)}px`,
        top: `${r2(-(s + 0.6) / 2)}px`,
        transform: `translate3d(${r2((mbx + mtx) / 2)}px, ${r2(yBottom - h / 2)}px, ${r2((mbz + mtz) / 2)}px) rotateY(${r2((yaw * 180) / Math.PI)}deg) rotateX(${r2((-lean * 180) / Math.PI)}deg)`,
        'clip-path': clip,
        '--n': `${r2((yaw * 180) / Math.PI)}deg`,
        'background-position': `${r2(-offset)}px 50%`,
      },
    });
  }
  return out;
};

export interface Clam {
  base: Panel[];
  moss: Panel[];
  lid: Panel[];
  /** medidas para el fondo, la pestaña, la tapa y el musgo de arriba */
  css: Record<string, string>;
}

/* s = taper chico (2 L), l = taper grande (4 L) */
export const buildClam = (size: 's' | 'l'): Clam => {
  const W = size === 'l' ? 222 : 196;
  const D = size === 'l' ? 142 : 126;
  const H = size === 'l' ? 62 : 54; // alto de la base
  const L = size === 'l' ? 44 : 38; // alto de la tapa
  const flare = 12; // la base se abre hacia arriba
  const top: Outline = { a: W / 2, b: D / 2, r: 26 };
  const bottom: Outline = { a: top.a - flare, b: top.b - flare, r: top.r - flare };
  const lidTop: Outline = { a: top.a - 18, b: top.b - 18, r: top.r - 18 };
  const mossTop: Outline = { a: top.a - 5, b: top.b - 5, r: top.r - 5 };
  const mossBottom: Outline = { a: bottom.a - 4, b: bottom.b - 4, r: bottom.r - 4 };
  const yBottom = H / 2;
  const yRim = -H / 2;
  return {
    base: ring(bottom, top, yBottom, H),
    moss: ring(mossBottom, mossTop, yBottom - 3, H - 9),
    lid: ring(top, lidTop, yRim, L),
    css: {
      '--H': `${H}px`, '--L': `${L}px`,
      '--bw': `${bottom.a * 2}px`, '--bd': `${bottom.b * 2}px`, '--br': `${bottom.r}px`,
      '--tw': `${top.a * 2}px`, '--td': `${top.b * 2}px`, '--tr': `${top.r}px`,
      '--lw': `${lidTop.a * 2}px`, '--ld': `${lidTop.b * 2}px`, '--lr': `${lidTop.r}px`,
      '--mw': `${mossTop.a * 2}px`, '--md': `${mossTop.b * 2}px`, '--mr': `${mossTop.r}px`,
    },
  };
};
