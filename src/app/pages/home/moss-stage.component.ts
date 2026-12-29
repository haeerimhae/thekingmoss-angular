import {
  ChangeDetectionStrategy, Component, ElementRef, NgZone, OnDestroy, afterNextRender, computed, inject, signal, viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart.service';
import { CatalogService } from '../../core/catalog.service';
import { CurrencyService } from '../../core/currency.service';
import { UiService } from '../../core/ui.service';
import { buildClam, buildCube, buildPillow } from './clam-geometry';

type Kind = 'box' | 'bucket' | 'clam' | 'bag';

interface Shape {
  kind: Kind;
  tex: string;
  cm?: number; // bloque: alto real en cm (la base siempre es 33 × 33 cm)
  top?: string; // bloque: textura de la cara de arriba
  wrap?: 'slab' | 'fold'; // bloque: plancha prensada o bulto con el plástico doblado arriba
  size?: 's' | 'l'; // taper: chico o grande
  scale?: number; // bolsa: tamaño
  pile?: string; // bolsa: montoncito al lado
}

interface Row { k: string; v: string; sci?: boolean }

interface StageItem {
  slug: string;
  tab: string;
  tone: string; // color del post-it
  rows: Row[];
  shapes: Record<string, Shape>;
}

const MOSS_ROWS: Row[] = [
  { k: 'Especie', v: 'Sphagnum', sci: true },
  { k: 'Altitud', v: '+3 900 m s. n. m.' },
  { k: 'Cosecha', v: 'A mano, por zonas' },
];

/* productos que se ven en 3D en la portada; precios y medidas salen del catálogo ✿
   musgo vivo: poca cantidad en taper de pollería, más cantidad en balde blanco (indicación de Miguel) */
const ITEMS: StageItem[] = [
  {
    slug: 'musgo-vivo', tab: 'Musgo vivo', tone: '#F6DCD8', rows: MOSS_ROWS,
    shapes: {
      'mv-2': { kind: 'clam', tex: 'img/musgo-vivo-1l.webp', size: 's' },
      'mv-4': { kind: 'clam', tex: 'img/musgo-vivo-1l.webp', size: 'l' },
      'mv-6': { kind: 'bucket', tex: 'img/musgo-vivo-18l.webp' },
    },
  },
  {
    slug: 'bloque-de-fibra', tab: 'Bloque de fibra', tone: '#F4E6BC', rows: MOSS_ROWS,
    shapes: {
      /* medidas y texturas sacadas de las fotos reales: el de 1 Kg es una plancha delgada,
         los de 2.5 y 5 Kg son bultos altos envueltos en plástico con el doblez en X arriba */
      'bf-1': { kind: 'box', tex: 'img/tex-fibra-1kg.webp', top: 'img/tex-fibra-1kg-top.webp', cm: 8, wrap: 'slab' },
      'bf-2-5': { kind: 'box', tex: 'img/tex-fibra-bulto.webp', top: 'img/tex-fibra-bulto-top.webp', cm: 30, wrap: 'fold' },
      'bf-5': { kind: 'box', tex: 'img/tex-fibra-bulto.webp', top: 'img/tex-fibra-bulto-top.webp', cm: 50, wrap: 'fold' },
    },
  },
  {
    slug: 'perlita', tab: 'Perlita', tone: '#E4ECEE',
    rows: [{ k: 'Tipo', v: 'Perlita volcánica' }, { k: 'Aporta', v: 'Drenaje y aire' }, { k: 'Ideal', v: 'Carnívoras, cactus' }],
    shapes: { 'pe-1': { kind: 'bag', tex: 'img/bag-perlita.webp', pile: 'img/pile-perlita.webp', scale: 0.6 }, 'pe-saco': { kind: 'bag', tex: 'img/bag-perlita.webp', pile: 'img/pile-perlita.webp', scale: 0.86 } },
  },
  {
    slug: 'turba-rubia', tab: 'Turba rubia', tone: '#EBDCC8',
    rows: [{ k: 'Tipo', v: 'Turba orgánica' }, { k: 'pH', v: 'Ácido (bajo)' }, { k: 'Ideal', v: 'Carnívoras, acidófilas' }],
    shapes: { 'tr-1': { kind: 'bag', tex: 'img/bag-turba.webp', pile: 'img/pile-turba.webp', scale: 0.6 }, 'tr-300': { kind: 'bag', tex: 'img/bag-turba.webp', pile: 'img/pile-turba.webp', scale: 0.9 } },
  },
];

const SIDES = 28;

@Component({
  selector: 'app-moss-stage',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './moss-stage.component.html',
  styleUrl: './moss-stage.component.css',
})
export class MossStageComponent implements OnDestroy {
  private readonly catalog = inject(CatalogService);
  private readonly cart = inject(CartService);
  private readonly ui = inject(UiService);
  protected readonly currency = inject(CurrencyService);
  private readonly zone = inject(NgZone);

  protected readonly items = ITEMS.filter((it) => this.catalog.bySlug(it.slug));
  protected readonly index = signal(0);
  protected readonly variantId = signal(this.firstVariant(0));
  protected readonly added = signal(false);
  protected readonly sides = Array.from({ length: SIDES }, (_, i) => (360 / SIDES) * i);
  protected readonly domes = [0, 1, 2, 3];
  /* la bolsa mide como su foto: perlita 344×333, turba 337×289 (a 0.78) */
  protected readonly pillow = computed(() => {
    const turba = this.item().slug === 'turba-rubia';
    const bw = turba ? 262 : 250, bh = turba ? 226 : 242;
    return { bw, bh, panels: buildPillow(bw, bh, 26) };
  });

  protected readonly item = computed(() => this.items[this.index()]);
  protected readonly product = computed(() => this.catalog.bySlug(this.item().slug)!);
  protected readonly variant = computed(() => this.product().variants.find((v) => v.id === this.variantId()) ?? this.product().variants[0]);
  protected readonly shape = computed<Shape>(() => this.item().shapes[this.variant().id] ?? Object.values(this.item().shapes)[0]);
  protected readonly clam = computed(() => buildClam(this.shape().size ?? 's'));
  /* bloque a escala real: 33 × 33 cm de base y el alto de cada presentación (5.2 px por cm) */
  protected readonly cube = computed(() => {
    const s = this.shape();
    const k = 5.2;
    const edge = Math.round(33 * k);
    const height = Math.round((s.cm ?? 30) * k);
    return s.wrap === 'slab' ? buildCube(edge, height, 0.06, 0.12) : buildCube(edge, height, 0.1, 0.07);
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly scene = viewChild<ElementRef<HTMLElement>>('scene');
  private readonly obj = viewChild<ElementRef<HTMLElement>>('obj');
  private readonly note = viewChild<ElementRef<HTMLElement>>('note');

  private frame = 0;
  private last = 0;
  private ry = -28;
  private rx = -16;
  private tiltX = 0;
  private tiltY = 0;
  private vel = 0;
  private dragging = false;
  private dragX = 0;
  private visible = true;
  private busy = false;
  private autoOff = false; // se apaga para siempre cuando la persona elige algo
  private overNote = false;
  private auto?: ReturnType<typeof setInterval>;
  private addedTimer?: ReturnType<typeof setTimeout>;
  private io?: IntersectionObserver;

  constructor() {
    afterNextRender(() => this.zone.runOutsideAngular(() => {
      this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.loop(); });
      this.io.observe(this.host.nativeElement);
      this.loop();
      this.enter(true);
      this.startAuto();
    }));
  }

  private get calm(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private firstVariant(i: number): string {
    return this.catalog.bySlug(ITEMS.filter((it) => this.catalog.bySlug(it.slug))[i]?.slug ?? '')?.variants[0]?.id ?? '';
  }

  /* --- giro: solo, con el mouse y arrastrando --- */
  private loop(): void {
    if (this.frame || !this.visible) return;
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      if (!this.dragging) {
        this.vel *= Math.pow(0.04, dt);
        this.ry += (this.calm ? 0 : 14) * dt + this.vel * dt;
      }
      this.rx += (-16 + this.tiltY * -10 - this.rx) * Math.min(1, dt * 5);
      const el = this.scene()?.nativeElement;
      if (el) {
        // las bolsas se mecen de lado a lado (de costado se verían sus capas)
        const ry = this.shape().kind === 'bag' ? Math.sin((this.ry * Math.PI) / 180) * 32 + this.tiltX * 14 : this.ry + this.tiltX * 18;
        el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        el.style.setProperty('--rx', `${this.rx.toFixed(2)}deg`);
      }
      this.frame = this.visible ? requestAnimationFrame(tick) : 0;
    };
    this.frame = requestAnimationFrame(tick);
  }

  protected onMove(e: PointerEvent): void {
    const r = this.host.nativeElement.getBoundingClientRect();
    this.tiltX = ((e.clientX - r.left) / r.width - 0.5) * 2;
    this.tiltY = ((e.clientY - r.top) / r.height - 0.5) * 2;
    if (this.dragging) {
      const dx = e.clientX - this.dragX;
      this.dragX = e.clientX;
      this.ry += dx * 0.6;
      this.vel = dx * 30;
    }
  }

  protected onDown(e: PointerEvent): void {
    if ((e.target as HTMLElement).closest('.note, .tabs')) return;
    this.dragging = true;
    this.dragX = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }

  protected onUp(): void { this.dragging = false; }
  protected onLeave(): void { this.dragging = false; this.tiltX = 0; this.tiltY = 0; }

  /* --- cambio de producto --- */
  private startAuto(): void {
    clearInterval(this.auto);
    if (this.calm || this.autoOff) return;
    // cambia solo cada 6 s; espera si están leyendo el post-it o girando el producto
    this.auto = setInterval(() => {
      if (this.visible && !this.overNote && !this.dragging) {
        this.zone.run(() => this.go((this.index() + 1) % this.items.length, false));
      }
    }, 6000);
  }

  private stopAuto(): void {
    this.autoOff = true;
    clearInterval(this.auto);
  }

  protected noteHover(on: boolean): void {
    this.overNote = on;
  }

  protected async go(i: number, byUser = true): Promise<void> {
    if (byUser) this.stopAuto();
    if (i === this.index() || this.busy) return;
    this.busy = true;
    await Promise.all([this.leaveObj(), this.leaveNote()]);
    this.index.set(i);
    this.variantId.set(this.product().variants[0].id);
    this.added.set(false);
    requestAnimationFrame(() => { this.enter(false); this.busy = false; });
  }

  protected async pick(id: string): Promise<void> {
    this.stopAuto();
    if (id === this.variantId() || this.busy) return;
    const before = this.shape().kind;
    const nextKind = this.item().shapes[id]?.kind;
    if (before !== nextKind) {
      this.busy = true;
      await this.leaveObj();
      this.variantId.set(id);
      requestAnimationFrame(() => { this.enterObj(); this.busy = false; });
    } else {
      this.variantId.set(id); // el bloque cambia de alto con transición
    }
    this.added.set(false);
    this.wiggle();
  }

  protected add(): void {
    this.stopAuto();
    this.cart.add(this.product().slug, this.variant().id, 1);
    this.ui.cartOpen.set(true);
    this.added.set(true);
    clearTimeout(this.addedTimer);
    this.addedTimer = setTimeout(() => this.added.set(false), 1800);
  }

  /* --- animaciones (Web Animations API, sin librerías) --- */
  private play(el: HTMLElement | null | undefined, frames: Keyframe[], opts: KeyframeAnimationOptions): Promise<void> {
    if (!el) return Promise.resolve();
    el.getAnimations().forEach((a) => a.cancel());
    if (this.calm) return Promise.resolve();
    const anim = el.animate(frames, { fill: 'both', ...opts });
    return anim.finished.then(() => { if (opts.fill !== 'forwards') anim.cancel(); }).catch(() => undefined);
  }

  private leaveObj(): Promise<void> {
    const el = this.obj()?.nativeElement;
    if (!el || this.calm) return Promise.resolve();
    return this.play(el, [
      { transform: 'none' },
      { transform: 'translateY(60px) rotateY(120deg) scale(.02)' },
    ], { duration: 340, easing: 'cubic-bezier(.55,0,.8,.4)', fill: 'forwards' });
  }

  private enterObj(): Promise<void> {
    return this.play(this.obj()?.nativeElement, [
      { transform: 'translateY(-130px) rotateY(-170deg) scale(.02)' },
      { transform: 'translateY(10px) rotateY(12deg) scale(1.04)', offset: 0.68 },
      { transform: 'translateY(-4px) rotateY(-4deg) scale(.99)', offset: 0.85 },
      { transform: 'none' },
    ], { duration: 950, easing: 'cubic-bezier(.22,1,.36,1)' });
  }

  private leaveNote(): Promise<void> {
    const el = this.note()?.nativeElement;
    if (!el || this.calm) return Promise.resolve();
    return this.play(el, [
      { transform: 'rotate(-3deg)', opacity: 1 },
      { transform: 'translate(-40px,-60px) rotate(-22deg) scale(.92)', opacity: 0 },
    ], { duration: 280, easing: 'cubic-bezier(.55,0,.8,.4)', fill: 'forwards' });
  }

  private enterNote(delay: number): void {
    const el = this.note()?.nativeElement;
    // el post-it llega volando, se aplasta un poquito al pegarse y queda chueco
    this.play(el, [
      { transform: 'translate(-90px,-140px) rotate(-30deg) scale(1.14)', opacity: 0 },
      { transform: 'translate(0,6px) rotate(0deg) scale(.96,.93)', opacity: 1, offset: 0.62 },
      { transform: 'translate(0,-2px) rotate(-4.5deg) scale(1.01)', offset: 0.82 },
      { transform: 'rotate(-3deg)', opacity: 1 },
    ], { duration: 760, delay, easing: 'cubic-bezier(.22,1,.36,1)' });
    const tape = el?.querySelector<HTMLElement>('.note__tape');
    this.play(tape, [
      { transform: 'translateX(-50%) rotate(-6deg) scale(1.6)', opacity: 0 },
      { transform: 'translateX(-50%) rotate(-6deg) scale(1)', opacity: 1 },
    ], { duration: 320, delay: delay + 480, easing: 'cubic-bezier(.34,1.36,.64,1)' });
    const arrow = this.host.nativeElement.querySelector<SVGPathElement>('.pointer path');
    if (arrow) {
      this.play(arrow as unknown as HTMLElement, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 650, delay: delay + 560, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
  }

  private wiggle(): void {
    this.play(this.note()?.nativeElement, [
      { transform: 'rotate(-3deg)' }, { transform: 'rotate(-5.5deg) translateY(-3px)' }, { transform: 'rotate(-1.5deg)' }, { transform: 'rotate(-3deg)' },
    ], { duration: 420, easing: 'ease-out' });
  }

  private enter(first: boolean): void {
    this.enterObj();
    this.enterNote(first ? 450 : 260);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    clearInterval(this.auto);
    clearTimeout(this.addedTimer);
    this.io?.disconnect();
  }
}
