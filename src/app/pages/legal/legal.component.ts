import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FAQ, LEGAL_PAGES } from '../../data/site.data';

@Component({
  selector: 'app-legal',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page-head page-head--short">
      <img src="img/banda-verde.webp" alt="">
      <div class="wrap">
        <p class="eyebrow">Información</p>
        <h1>{{ content()?.title ?? 'Página no encontrada' }}</h1>
        @if (content()) { <p>{{ content()!.intro }}</p> }
      </div>
    </section>

    <section class="wrap body">
      <nav class="side" aria-label="Información">
        <a routerLink="/legal/terminos-y-condiciones" [class.on]="page() === 'terminos-y-condiciones'">Términos y condiciones</a>
        <a routerLink="/legal/centro-de-ayuda" [class.on]="page() === 'centro-de-ayuda'">Centro de ayuda</a>
        <a routerLink="/legal/privacidad" [class.on]="page() === 'privacidad'">Seguridad y privacidad</a>
      </nav>

      <div class="text">
        @if (page() === 'centro-de-ayuda') {
          @for (item of faq; track item.q; let i = $index) {
            <div class="faq" [class.open]="open() === i">
              <button type="button" [attr.aria-expanded]="open() === i" (click)="open.set(open() === i ? -1 : i)">
                {{ item.q }} <i class="fa-solid fa-plus"></i>
              </button>
              @if (open() === i) { <p>{{ item.a }}</p> }
            </div>
          }
          <p class="more">¿No encuentras tu respuesta? <a routerLink="/contacto">Escríbenos</a>.</p>
        } @else if (content()) {
          @for (section of content()!.sections; track section.h) {
            <h2>{{ section.h }}</h2>
            <p>{{ section.p }}</p>
          }
        } @else {
          <p>Esta página no existe. <a routerLink="/">Volver al inicio</a>.</p>
        }
      </div>
    </section>
  `,
  styles: [`
    .page-head--short { padding-bottom: 44px; }
    .body { display: grid; grid-template-columns: 260px 1fr; gap: 40px; padding-block: 48px 96px; align-items: start; }
    .side { position: sticky; top: 130px; display: grid; gap: 4px; }
    .side a { padding: 12px 16px; border-radius: 8px; text-decoration: none; font-weight: 600; color: var(--muted); }
    .side a:hover { background: var(--cream); color: var(--ink); }
    .side a.on { background: var(--forest); color: var(--paper); }
    .text { max-width: 70ch; }
    .text h2 { font-size: 1.6rem; margin: 28px 0 8px; }
    .text h2:first-child { margin-top: 0; }
    .text p { color: var(--muted); font-size: 1.02rem; }
    .faq { border-bottom: 1px solid var(--line); }
    .faq button { width: 100%; display: flex; justify-content: space-between; gap: 16px; align-items: center; padding: 20px 0; border: 0; background: none; text-align: left; font: 400 1.25rem/1.3 var(--serif); }
    .faq i { color: var(--trap); transition: transform .3s var(--ease); flex: none; }
    .faq.open i { transform: rotate(45deg); }
    .faq p { padding-bottom: 20px; }
    .more { margin-top: 24px; }
    .more a { color: var(--trap-dark); font-weight: 700; }
    @media (max-width: 800px) {
      .body { grid-template-columns: 1fr; gap: 24px; }
      .side { position: static; display: flex; overflow-x: auto; scrollbar-width: none; }
      .side a { flex: none; }
    }
  `],
})
export class LegalComponent {
  readonly page = input.required<string>();
  protected readonly content = computed(() => LEGAL_PAGES[this.page()] as (typeof LEGAL_PAGES)[string] | undefined);
  protected readonly faq = FAQ;
  protected readonly open = signal(0);
}
