import {
  ChangeDetectionStrategy, Component, ElementRef, NgZone, OnDestroy, afterNextRender, computed, inject, signal, viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart.service';
import { CatalogService } from '../../core/catalog.service';
import { CurrencyService } from '../../core/currency.service';
import { UiService } from '../../core/ui.service';

type Kind = 'box' | 'bucket' | 'tub';

interface StageItem {
  slug: string;
  tab: string;
  tone: string; // color del post-it
  tex: string;
  /** por variante: forma 3D, textura y alto del bloque (cm) */
  shapes: Record<string, { kind: Kind; tex: string; heightCm?: number }>;
}

/* productos que se ven en 3D en la portada; los precios y medidas salen del catálogo ✿ */
const ITEMS: StageItem[] = [
  {
    slug: 'musgo-vivo', tab: 'Musgo vivo', tone: '#F6DCD8', tex: 'img/musgo-vivo-18l.webp',
    shapes: { 'mv-1': { kind: 'tub', tex: 'img/musgo-vivo-1l.webp' }, 'mv-18': { kind: 'bucket', tex: 'img/musgo-vivo-18l.webp' } },
  },
  {
    slug: 'bloque-de-fibra', tab: 'Bloque de fibra', tone: '#F4E6BC', tex: 'img/bloque-fibra-5k.webp',
    shapes: {
      'bf-1': { kind: 'box', tex: 'img/bloque-fibra-5k.webp', heightCm: 8 },
      'bf-2-5': { kind: 'box', tex: 'img/bloque-fibra-5k.webp', heightCm: 30 },
      'bf-5': { kind: 'box', tex: 'img/bloque-fibra-5k.webp', heightCm: 50 },
    },
  },
  {
    slug: 'bloque-picado', tab: 'Bloque picado', tone: '#E3EBC6', tex: 'img/bloque-picado-5k.webp',
    shapes: {
      'bp-2-5': { kind: 'box', tex: 'img/bloque-picado-5k.webp', heightCm: 25 },
      'bp-5': { kind: 'box', tex: 'img/bloque-picado-5k.webp', heightCm: 45 },
    },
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

  protected readonly item = computed(() => this.items[this.index()]);
  protected readonly product = computed(() => this.catalog.bySlug(this.item().slug)!);
  protected readonly variant = computed(() => this.product().variants.find((v) => v.id === this.variantId()) ?? this.product().variants[0]);
  protected readonly shape = computed(() => this.item().shapes[this.variant().id] ?? { kind: 'box' as Kind, tex: this.item().tex, heightCm: 20 });
  /* 33 cm de lado = 170 px; el alto del bloque crece con el tamaño que elijas */
  protected readonly boxH = computed(() => Math.round(((this.shape().heightCm ?? 20) * 170) / 33));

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
  private hovering = false;
  private visible = true;
  private busy = false;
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
        el.style.setProperty('--ry', `${(this.ry + this.tiltX * 18).toFixed(2)}deg`);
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
  protected onEnter(): void { this.hovering = true; }
  protected onLeave(): void { this.hovering = false; this.dragging = false; this.tiltX = 0; this.tiltY = 0; }

  /* --- cambio de producto --- */
  private startAuto(): void {
    clearInterval(this.auto);
    if (this.calm) return;
    this.auto = setInterval(() => {
      if (!this.hovering && this.visible && !this.host.nativeElement.contains(document.activeElement)) {
        this.zone.run(() => this.go((this.index() + 1) % this.items.length));
      }
    }, 7000);
  }

  protected async go(i: number): Promise<void> {
    if (i === this.index() || this.busy) return;
    this.busy = true;
    await Promise.all([this.leaveObj(), this.leaveNote()]);
    this.index.set(i);
    this.variantId.set(this.product().variants[0].id);
    this.added.set(false);
    requestAnimationFrame(() => { this.enter(false); this.busy = false; });
    this.startAuto();
  }

  protected async pick(id: string): Promise<void> {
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
