import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { STATS, VALUES } from '../../data/site.data';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page-head">
      <img src="img/cosecha.webp" alt="">
      <div class="wrap">
        <p class="eyebrow">Nosotros</p>
        <h1>De los Andes a tu puerta</h1>
        <p>Proveedores de musgo Sphagnum a nivel nacional, con raíces en Satipo, Junín.</p>
      </div>
    </section>

    <section class="section wrap story">
      <div class="story__photo"><img src="img/historia.webp" alt="Mano sosteniendo musgo recién cosechado en la sierra" loading="lazy"></div>
      <div>
        <p class="eyebrow">Nuestra historia</p>
        <h2 class="title">Nacimos en 2020 en Satipo, Junín</h2>
        <p class="lead">King Moss fue fundada por Henry Cholan para mostrar al mundo el musgo excepcional de los Andes peruanos, cosechado a más de 3 900 metros de altura.</p>
        <p class="lead">Ya somos reconocidos en la zona por la calidad de nuestro musgo, y queremos llevar este recurso natural a más hogares del Perú y del mundo, cuidando el lugar de donde viene.</p>

        <div class="tabs" role="tablist">
          <button type="button" role="tab" class="chip" [class.on]="tab() === 'mision'" [attr.aria-selected]="tab() === 'mision'" (click)="tab.set('mision')">Misión</button>
          <button type="button" role="tab" class="chip" [class.on]="tab() === 'vision'" [attr.aria-selected]="tab() === 'vision'" (click)="tab.set('vision')">Visión</button>
        </div>
        <blockquote>
          @if (tab() === 'mision') {
            Darles a nuestros clientes la mejor experiencia y productos de la más alta calidad al mejor precio, cumpliendo los más altos estándares de calidad y seguridad.
          } @else {
            Ser líderes nacionales e internacionales en nuestro rubro, con un servicio de calidad que impulse el crecimiento ecológico y económico de nuestro país.
          }
        </blockquote>
      </div>
    </section>

    <section class="numbers">
      <div class="wrap numbers__in">
        @for (stat of stats; track stat.label) {
          <div><b>{{ stat.value.toLocaleString('es-PE') }}{{ stat.suffix }}</b><span>{{ stat.label }}</span></div>
        }
      </div>
    </section>

    <section class="section wrap">
      <p class="eyebrow">Por qué elegirnos</p>
      <h2 class="title">Razones para confiar en nosotros</h2>
      <div class="values">
        @for (value of values; track value.title) {
          <article>
            <i class="fa-solid {{ value.icon }}"></i>
            <h3>{{ value.title }}</h3>
            <p>{{ value.text }}</p>
          </article>
        }
      </div>
      <div class="cta">
        <a class="btn btn-primary" routerLink="/productos">Ver productos</a>
        <a class="btn btn-line" routerLink="/contacto">Contáctanos</a>
      </div>
    </section>
  `,
  styles: [`
    .story { display: grid; grid-template-columns: .8fr 1.2fr; gap: clamp(32px, 6vw, 80px); align-items: center; }
    .story__photo { border-radius: 200px 200px var(--radius) var(--radius); overflow: hidden; aspect-ratio: 3 / 4; box-shadow: var(--shadow); }
    .story__photo img { width: 100%; height: 100%; object-fit: cover; }
    .tabs { display: flex; gap: 8px; margin-top: 28px; }
    blockquote { margin: 16px 0 0; padding: 22px 24px; border-left: 4px solid var(--trap); background: #fff; border-radius: 0 var(--radius) var(--radius) 0; font: italic 400 1.25rem/1.5 var(--serif); }
    .numbers { background: var(--forest); color: var(--paper); }
    .numbers__in { display: grid; grid-template-columns: repeat(3, 1fr); }
    .numbers__in div { padding: 40px 24px; display: grid; gap: 4px; border-left: 1px solid rgba(246, 242, 231, .12); }
    .numbers__in div:first-child { border-left: 0; padding-left: 0; }
    .numbers b { font: 600 clamp(2.4rem, 5vw, 3.4rem)/1 var(--serif); color: var(--sphagnum); }
    .values { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; margin-top: 36px; border-top: 1px solid var(--line); }
    .values article { padding: 28px 24px 28px 0; border-right: 1px solid var(--line); }
    .values article + article { padding-left: 24px; }
    .values article:last-child { border-right: 0; }
    .values i { font-size: 1.4rem; color: var(--trap); }
    .values h3 { font-size: 1.35rem; margin: 14px 0 6px; }
    .values p { color: var(--muted); font-size: .95rem; }
    .cta { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 40px; }
    @media (max-width: 900px) {
      .story { grid-template-columns: 1fr; }
      .story__photo { max-width: 420px; }
      .values { grid-template-columns: 1fr 1fr; }
      .values article, .values article + article { padding: 24px 16px 24px 0; border-right: 0; border-bottom: 1px solid var(--line); }
    }
    @media (max-width: 560px) {
      .numbers__in { grid-template-columns: 1fr; }
      .numbers__in div { border-left: 0; border-top: 1px solid rgba(246, 242, 231, .12); padding: 24px 0; }
      .numbers__in div:first-child { border-top: 0; }
      .values { grid-template-columns: 1fr; }
    }
  `],
})
export class AboutComponent {
  protected readonly stats = STATS;
  protected readonly values = VALUES;
  protected readonly tab = signal<'mision' | 'vision'>('mision');
}
