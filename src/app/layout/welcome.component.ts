import { Component, HostListener, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiService } from '../core/ui.service';

interface Rosette {
  x: number;
  y: number;
  size: number;
  petal: string;
  heart: string;
  bud: string;
  delay: number;
  sway: number;
  outer: number[];
  inner: number[];
  buds: [number, number][];
}

/* colores sacados de las fotos del Sphagnum rosado y del de colores */
/* [hojitas de afuera, hojitas de adentro, bolitas del centro] */
const TONES: [string, string, string][] = [
  ['#F4A3B5', '#E8506E', '#F7C96B'], ['#F7C2CC', '#D93A5E', '#F2B34C'], ['#E8506E', '#B82E4A', '#F7B7C4'],
  ['#F9C9A8', '#EE6F57', '#F5D36A'], ['#F4A3B5', '#C93A55', '#FBE3A0'], ['#E8B04A', '#D9813A', '#F7DE85'],
  ['#C9E07A', '#8DBE3F', '#E7F2A8'], ['#B85B4E', '#8E2F3A', '#E39A7E'], ['#F7C2CC', '#E8506E', '#C9E07A'],
];

/* bienvenida con musgo Sphagnum que brota desde abajo (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧ */
@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="welcome" role="dialog" aria-modal="true" aria-labelledby="bienvenida-titulo" (click)="close()">
      <div class="copy" (click)="$event.stopPropagation()">
        <p class="kicker">Tu cuenta está lista</p>
        <h2 id="bienvenida-titulo">
          <span class="word" aria-hidden="true">
            @for (letter of word; track $index) { <span class="l" [style.animation-delay]="(0.35 + $index * 0.06) + 's'">{{ letter }}</span> }
          </span>
          <span class="sr-only">Bienvenido {{ name() }}</span>
          <span class="name" aria-hidden="true">{{ name() }}</span>
        </h2>
        <p class="lead">Gracias por unirte a The King Moss. Tu carrito y tus favoritos te esperan.</p>
        <div class="cta">
          <a class="btn btn-primary" routerLink="/productos" (click)="close()">Empezar a comprar <i class="fa-solid fa-arrow-right"></i></a>
          <button type="button" class="btn btn-line" (click)="close()">Cerrar</button>
        </div>
      </div>

      <svg class="moss" viewBox="0 0 1000 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <linearGradient id="cojin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#C93A55" />
            <stop offset="1" stop-color="#6E2433" />
          </linearGradient>
        </defs>
        <path class="mound" d="M-20 360 C 120 250, 260 200, 420 205 C 560 210, 640 170, 780 200 C 900 225, 980 270, 1020 360 Z" fill="url(#cojin)" />
        @for (r of rosettes; track $index) {
          <g [attr.transform]="'translate(' + r.x + ' ' + r.y + ')'">
            <g class="rosette" [style.animation-delay]="r.delay + 's, ' + (r.delay + 1) + 's'" [style.--sway]="r.sway + 'deg'">
              @for (a of r.outer; track $index) {
                <ellipse cx="0" [attr.cy]="-r.size * 0.5" [attr.rx]="r.size * 0.075" [attr.ry]="r.size * 0.48" [attr.fill]="r.petal" [attr.transform]="'rotate(' + a + ')'" />
              }
              @for (a of r.inner; track $index) {
                <ellipse cx="0" [attr.cy]="-r.size * 0.28" [attr.rx]="r.size * 0.07" [attr.ry]="r.size * 0.27" [attr.fill]="r.heart" [attr.transform]="'rotate(' + a + ')'" />
              }
              @for (bud of r.buds; track $index) {
                <circle [attr.cx]="bud[0] * r.size" [attr.cy]="bud[1] * r.size" [attr.r]="r.size * 0.075" [attr.fill]="r.bud" />
              }
            </g>
          </g>
        }
      </svg>
    </div>
  `,
  styles: [`
    .welcome {
      position: fixed; inset: 0; z-index: 120; display: grid; place-items: start center; overflow: hidden;
      padding: clamp(80px, 16dvh, 160px) 24px 0; background: radial-gradient(ellipse at 50% 30%, #fff 0, #FDF6F2 55%, #F8E9E4 100%);
      animation: fade .4s var(--ease);
    }
    .copy { position: relative; z-index: 2; max-width: 640px; text-align: center; }
    .kicker { font-size: .8rem; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; color: var(--moss-ink); animation: up .6s .15s var(--ease) both; }
    h2 { display: grid; gap: 4px; margin-top: 14px; color: var(--forest); }
    .word { font: 800 clamp(2.4rem, 7vw, 4.6rem)/1 var(--serif); letter-spacing: .04em; }
    .l { display: inline-block; animation: up .6s var(--ease) both; }
    .name { font: 800 clamp(2.8rem, 9vw, 5.8rem)/1.05 var(--serif); letter-spacing: -.02em; color: var(--trap); text-transform: uppercase; animation: pop .8s 1s cubic-bezier(.3, 1.4, .5, 1) both; }
    .lead { margin: 18px auto 0; max-width: 40ch; color: var(--muted); font-size: 1.1rem; animation: up .6s 1.3s var(--ease) both; }
    .cta { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 26px; animation: up .6s 1.5s var(--ease) both; }
    .moss { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: min(44dvh, 380px); }
    .mound { transform-origin: 50% 100%; animation: rise 1.2s var(--ease) both; }
    @keyframes rise { from { transform: scaleY(0); } }
    .rosette { transform-box: fill-box; transform-origin: center; animation: grow .9s cubic-bezier(.3, 1.5, .5, 1) both, sway 4s ease-in-out infinite alternate; }
    @keyframes grow { from { transform: scale(0) rotate(-60deg); opacity: 0; } }
    @keyframes sway { from { transform: rotate(calc(var(--sway) * -1)); } to { transform: rotate(var(--sway)); } }
    @keyframes up { from { opacity: 0; transform: translateY(18px); } }
    @keyframes pop { from { opacity: 0; transform: scale(.6); } }
    @keyframes fade { from { opacity: 0; } }
    @media (max-width: 640px) { .cta .btn { flex: 1 1 100%; } }
    @media (prefers-reduced-motion: reduce) {
      .welcome, .kicker, .l, .name, .lead, .cta, .rosette, .mound { animation: none; }
    }
  `],
})
export class WelcomeComponent {
  private readonly ui = inject(UiService);
  protected readonly word = 'BIENVENIDO'.split('');
  protected readonly name = computed(() => (this.ui.welcomeName() ?? '').toLocaleUpperCase('es-PE'));
  protected readonly rosettes = this.makeMoss();

  @HostListener('document:keydown.escape')
  protected close(): void {
    this.ui.welcomeName.set(null);
  }

  /* un cojín de musgo: muchas rosetas apretadas en forma de loma */
  private makeMoss(): Rosette[] {
    const list: Rosette[] = [];
    let seed = 11;
    const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 150; i++) {
      const x = rand() * 1060 - 30;
      const hill = Math.max(0, Math.sin(((x + 20) / 1040) * Math.PI));
      const top = 360 - (60 + hill * 160);
      const y = top + Math.pow(rand(), 1.6) * (360 - top + 20);
      const [petal, heart, bud] = TONES[Math.floor(rand() * TONES.length)];
      const outer = 14 + Math.floor(rand() * 5);
      const inner = 9 + Math.floor(rand() * 3);
      list.push({
        x, y, petal, heart, bud,
        size: 20 + rand() * 22 + hill * 10,
        delay: 0.1 + (360 - y) / 300 + rand() * 0.3,
        sway: 1.5 + rand() * 3.5,
        outer: Array.from({ length: outer }, (_, k) => (360 / outer) * k + rand() * 12),
        inner: Array.from({ length: inner }, (_, k) => (360 / inner) * k + 15 + rand() * 10),
        buds: [[0, 0], [0.09, 0.05], [-0.08, 0.06], [0.02, -0.1], [-0.07, -0.06]],
      });
    }
    return list.sort((a, b) => a.y - b.y);
  }
}
