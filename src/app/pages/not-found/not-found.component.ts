import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="nf">
      <img src="img/musgo-rojo.webp" alt="">
      <div class="wrap">
        <p class="eyebrow">Error 404</p>
        <h1>Este rincón del páramo está vacío</h1>
        <p>La página que buscas no existe o cambió de lugar.</p>
        <div class="cta">
          <a class="btn btn-primary" routerLink="/">Volver al inicio</a>
          <a class="btn btn-ghost" routerLink="/productos">Ver productos</a>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .nf { position: relative; isolation: isolate; min-height: 90dvh; display: flex; align-items: center; padding: 140px 0 80px; color: var(--paper); background: var(--forest-deep); overflow: hidden; }
    .nf img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .35; z-index: -1; }
    .eyebrow { color: var(--sphagnum-soft); }
    h1 { font-size: clamp(2.4rem, 6vw, 4.4rem); margin: 12px 0; max-width: 16ch; color: #fff; }
    p { color: rgba(246, 242, 231, .8); }
    .cta { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 28px; }
  `],
})
export class NotFoundComponent {}
