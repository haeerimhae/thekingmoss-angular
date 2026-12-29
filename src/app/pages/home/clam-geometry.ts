/* taper de pollería y bloque en 3D: paredes con esquinas redondeadas armadas con tiras ✿
   cada tira une el contorno de abajo con el de arriba */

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
    // sin clip-path (es muy pesado de dibujar): las tiras de esquina son tan angostas que no se nota
    const w = (lb + lt) / 2 + 1;
    out.push({
      css: {
        width: `${r2(w)}px`,
        height: `${r2(s + 0.6)}px`,
        left: `${r2(-w / 2)}px`,
        top: `${r2(-(s + 0.6) / 2)}px`,
        transform: `translate3d(${r2((mbx + mtx) / 2)}px, ${r2(yBottom - h / 2)}px, ${r2((mbz + mtz) / 2)}px) rotateY(${r2((yaw * 180) / Math.PI)}deg) rotateX(${r2((-lean * 180) / Math.PI)}deg)`,
        '--n': `${r2((yaw * 180) / Math.PI)}deg`,
        'background-position': `${r2(-offset)}px ${r2(-(yBottom - h) - 260)}px`,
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

export interface Cube {
  panels: Panel[];
  css: Record<string, string>;
}

/* bloque de fibra prensado: cubo con esquinas redondas y aristas suavizadas arriba y abajo */
export const buildCube = (edge: number, height: number, cornerK = 0.17, edgeK = 0.09): Cube => {
  const a = edge / 2;
  const corner = Math.round(edge * cornerK); // radio de las esquinas verticales
  const R = Math.max(2, Math.min(Math.round(edge * edgeK), height / 2 - 3)); // redondeo de las aristas de arriba y abajo
  const steps = [0, 30, 60, 90].map((d) => (d * Math.PI) / 180);
  const at = (inset: number): Outline => ({ a: a - inset, b: a - inset, r: corner - inset });
  const top = -height / 2;
  const bottom = height / 2;
  const panels: Panel[] = [];
  // cuerpo
  panels.push(...ring(at(0), at(0), bottom - R, height - 2 * R));
  // aristas redondeadas (un cuarto de círculo en 3 tramos)
  for (let j = 0; j < steps.length - 1; j++) {
    const i0 = R - R * Math.cos(steps[j]), i1 = R - R * Math.cos(steps[j + 1]);
    const h0 = R * Math.sin(steps[j]), h1 = R * Math.sin(steps[j + 1]);
    for (const p of ring(at(i0), at(i1), top + R - h0, h1 - h0)) { p.css['--k'] = '.22'; panels.push(p); }
    for (const p of ring(at(i1), at(i0), bottom - R + h1, h1 - h0)) panels.push(p);
  }
  return {
    panels,
    css: { '--cw': `${(a - R) * 2}px`, '--cr': `${corner - R}px`, '--ch': `${height}px` },
  };
};

/* bolsa en 3D: superficie abombada (gruesa al centro, delgada en los bordes y en el sellado de arriba);
   cada parche lleva su pedacito de la foto, así la bolsa se ve igual que en la foto pero con volumen */
export const buildPillow = (bw: number, bh: number, thick: number, cols = 12, rows = 10): Panel[] => {
  const seal = 0.1;
  const z = (u: number, v: number) => {
    const vv = Math.min(1, Math.max(0, (v - seal) / (1 - seal)));
    return thick * Math.pow(Math.sin(Math.PI * u), 0.55) * Math.pow(Math.sin(Math.PI * vv), 0.4);
  };
  const P = (u: number, v: number, side: 1 | -1) => [(u - 0.5) * bw, (v - 0.5) * bh, side * z(u, v)];
  const light = [-0.45, -0.5, 0.74]; // luz de arriba a la izquierda
  const w = bw / cols, h = bh / rows;
  const out: Panel[] = [];
  for (const side of [1, -1] as const) {
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const u0 = i / cols, v0 = j / rows, u1 = (i + 1) / cols, v1 = (j + 1) / rows;
        const p00 = P(u0, v0, side);
        const U = P(u1, v0, side).map((c, k) => (c - p00[k]) * 1.04);
        const V = P(u0, v1, side).map((c, k) => (c - p00[k]) * 1.04);
        let n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
        const nl = Math.hypot(n[0], n[1], n[2]) || 1;
        n = n.map((c) => c / nl);
        if (n[2] * side < 0) n = n.map((c) => -c);
        const lit = Math.max(0, n[0] * light[0] + n[1] * light[1] + n[2] * side * light[2]);
        const m = [U[0] / w, U[1] / w, U[2] / w, 0, V[0] / h, V[1] / h, V[2] / h, 0, n[0], n[1], n[2], 0, p00[0], p00[1], p00[2], 1];
        out.push({
          css: {
            width: `${r2(w)}px`, height: `${r2(h)}px`,
            transform: `matrix3d(${m.map((c) => r2(c * 1000) / 1000).join(',')})`,
            'background-position': `${r2(-i * w)}px ${r2(-j * h)}px`,
            '--sh': `${r2((side === 1 ? 0.3 : 0.36) - lit * 0.32)}`,
          },
        });
      }
    }
  }
  return out;
};
