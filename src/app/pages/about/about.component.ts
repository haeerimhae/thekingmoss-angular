import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { STATS, VALUES } from '../../data/site.data';
import { CountUpDirective } from '../../shared/count-up.directive';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, CountUpDirective],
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
      <div class="story__photo">
        <!-- video armado con fotos reales de la cosecha; si piden menos movimiento, queda quieto en la portada -->
        <video #story src="video/historia.mp4" poster="img/historia-poster.webp" muted loop playsinline preload="metadata"
               aria-label="Video: los Andes de Junín, el secado en Satipo y nuestro musgo de cerca"></video>
      </div>
      <div>
        <p class="eyebrow">Nuestra historia</p>
        <h2 class="title">Nacimos en 2020 en Satipo, Junín</h2>
        <p class="lead">King Moss fue fundada por Henry Cholan para mostrar al mundo el musgo excepcional de los Andes peruanos, cosechado a más de 3 900 metros de altura.</p>
        <p class="lead">Ya somos reconocidos en la zona por la calidad de nuestro musgo, y queremos llevar este recurso natural a más hogares del Perú y del mundo, cuidando el lugar de donde viene.</p>

        <div class="mv" role="region" aria-roledescription="carrusel" aria-label="Misión y visión" (mouseenter)="pause()" (mouseleave)="play()" (focusin)="pause()" (focusout)="play()">
          <div class="mv__viewport" #viewport (scroll)="onScroll(viewport)" tabindex="0" (keydown.arrowRight)="go(current() + 1)" (keydown.arrowLeft)="go(current() - 1)">
            @for (slide of slides; track slide.title; let i = $index) {
              <article class="mv__slide mv__slide--{{ i }}" [attr.aria-hidden]="i !== current()" aria-roledescription="diapositiva" [attr.aria-label]="(i + 1) + ' de ' + slides.length">
                <span class="mv__num" aria-hidden="true">0{{ i + 1 }}</span>
                <span class="mv__icon"><i class="fa-solid {{ slide.icon }}"></i></span>
                <h3>{{ slide.title }}</h3>
                <p>{{ slide.text }}</p>
                <svg class="mv__leaf" viewBox="0 0 120 120" aria-hidden="true">
                  <path d="M10 110 C 20 50, 60 14, 112 8 C 106 60, 70 100, 10 110 Z" />
                  <path class="vein" d="M10 110 C 40 80, 70 50, 104 16" />
                </svg>
              </article>
            }
          </div>
          <div class="mv__bar">
            <div class="mv__dots">
              @for (slide of slides; track slide.title; let i = $index) {
                <button type="button" [class.on]="i === current()" [attr.aria-label]="'Ver ' + slide.title" [attr.aria-current]="i === current()" (click)="go(i)">{{ slide.title }}</button>
              }
            </div>
            <div class="mv__arrows">
              <button type="button" aria-label="Anterior" [disabled]="current() === 0" (click)="go(current() - 1)"><i class="fa-solid fa-arrow-left"></i></button>
              <button type="button" aria-label="Siguiente" [disabled]="current() === slides.length - 1" (click)="go(current() + 1)"><i class="fa-solid fa-arrow-right"></i></button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="numbers">
      <div class="wrap numbers__in">
        @for (stat of stats; track stat.label) {
          <div><b><span [appCountUp]="stat.value"></span>{{ stat.suffix }}</b><span>{{ stat.label }}</span></div>
        }
      </div>
    </section>

    <section class="section wrap why">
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
    .story { padding-bottom: clamp(28px, 4vw, 48px); }
    .why { padding-top: clamp(36px, 5vw, 64px); }
    .story__photo { border-radius: 140px 140px var(--radius) var(--radius); overflow: hidden; aspect-ratio: 3 / 4; box-shadow: var(--shadow); background: var(--lichen); }
    .story__photo video { display: block; width: 100%; height: 100%; object-fit: cover; }
    /* misión y visión deslizables (◕‿◕) */
    .mv { margin-top: 32px; }
    .mv__viewport { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scroll-behavior: smooth; scrollbar-width: none; border-radius: var(--radius); }
    .mv__viewport::-webkit-scrollbar { display: none; }
    .mv__viewport:focus-visible { outline-offset: 4px; }
    .mv__slide {
      position: relative; isolation: isolate; overflow: hidden; flex: 0 0 100%; scroll-snap-align: start;
      display: grid; align-content: start; gap: 10px; min-height: 250px; padding: 30px 30px 34px;
      background: var(--forest); color: rgba(255, 255, 255, .86);
    }
    .mv__slide--1 { background: var(--sphagnum); color: var(--ink); }
    .mv__num { position: absolute; right: 24px; top: 8px; font: 800 6rem/1 var(--serif); letter-spacing: -.04em; color: transparent; -webkit-text-stroke: 1.5px rgba(255, 255, 255, .28); z-index: -1; }
    .mv__slide--1 .mv__num { -webkit-text-stroke-color: rgba(30, 53, 35, .25); }
    .mv__icon { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; background: var(--sphagnum); color: var(--forest-deep); font-size: 1.15rem; }
    .mv__slide--1 .mv__icon { background: var(--forest); color: #fff; }
    .mv__slide h3 { margin-top: 8px; font-size: 1.7rem; color: inherit; }
    .mv__slide--0 h3 { color: #fff; }
    .mv__slide p { max-width: 46ch; font-size: 1.12rem; line-height: 1.55; }
    .mv__leaf { position: absolute; right: -18px; bottom: -22px; width: 150px; z-index: -1; fill: rgba(255, 255, 255, .08); }
    .mv__leaf .vein { fill: none; stroke: rgba(255, 255, 255, .18); stroke-width: 2; }
    .mv__slide--1 .mv__leaf { fill: rgba(56, 102, 65, .16); }
    .mv__slide--1 .mv__leaf .vein { stroke: rgba(56, 102, 65, .3); }
    .mv__bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 16px; }
    .mv__dots { display: flex; gap: 8px; }
    .mv__dots button {
      position: relative; min-height: 44px; padding: 0 16px 0 30px; border: 1.5px solid var(--line); border-radius: 999px;
      background: transparent; font-weight: 700; color: var(--muted); transition: background .25s, color .25s, border-color .25s;
    }
    .mv__dots button::before { content: ''; position: absolute; left: 14px; top: 50%; width: 8px; height: 8px; margin-top: -4px; border-radius: 50%; background: currentColor; transition: width .3s var(--ease); }
    .mv__dots button.on { background: var(--forest); border-color: var(--forest); color: #fff; }
    .mv__dots button.on::before { background: var(--sphagnum); }
    .mv__arrows { display: flex; gap: 8px; }
    .mv__arrows button {
      display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%;
      border: 1.5px solid var(--forest); background: transparent; color: var(--forest); transition: background .2s, color .2s, transform .15s;
    }
    .mv__arrows button:hover:not(:disabled) { background: var(--forest); color: #fff; }
    .mv__arrows button:active:not(:disabled) { transform: scale(.94); }
    .mv__arrows button:disabled { opacity: .35; cursor: default; }
    @media (prefers-reduced-motion: reduce) { .mv__viewport { scroll-behavior: auto; } }
    /* panel lima suave, números verdes y rayita rosada ✿ */
    .numbers { padding: 0 0 clamp(24px, 4vw, 48px); background: #fff; }
    .numbers__in {
      display: grid; grid-template-columns: repeat(3, 1fr);
      padding: clamp(28px, 4vw, 48px) clamp(16px, 3vw, 40px);
      background: #EEF4DC; border-radius: var(--radius);
    }
    .numbers__in div { display: grid; justify-items: center; gap: 12px; padding: 8px 24px; text-align: center; }
    .numbers__in div + div { border-left: 1.5px solid rgba(56, 102, 65, .18); }
    .numbers b { font: 800 clamp(2.6rem, 5vw, 3.8rem)/1 var(--serif); letter-spacing: -.03em; color: var(--forest); font-variant-numeric: tabular-nums; }
    .numbers b::after { content: ''; display: block; width: 36px; height: 4px; margin: 14px auto 0; border-radius: 4px; background: var(--trap); }
    .numbers b + span { max-width: 22ch; font-size: 1.05rem; font-weight: 600; line-height: 1.4; color: var(--muted); }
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
      .numbers__in { grid-template-columns: 1fr; padding-block: 12px; }
      .numbers__in div { padding: 24px 0; }
      .numbers__in div + div { border-left: 0; border-top: 1.5px solid rgba(56, 102, 65, .18); }
      .values { grid-template-columns: 1fr; }
    }
  `],
})
export class AboutComponent {
  /* el video arranca solo (sin sonido) salvo que pidan menos movimiento */
  private playStory(): void {
    const video = this.story()?.nativeElement;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    video.play().catch(() => undefined);
  }

  protected readonly stats = STATS;
  protected readonly values = VALUES;
  protected readonly slides = [
    { title: 'Misión', icon: 'fa-seedling', text: 'Darles a nuestros clientes la mejor experiencia y productos de la más alta calidad al mejor precio, cumpliendo los más altos estándares de calidad y seguridad.' },
    { title: 'Visión', icon: 'fa-earth-americas', text: 'Ser líderes nacionales e internacionales en nuestro rubro, con un servicio de calidad que impulse el crecimiento ecológico y económico de nuestro país.' },
  ];
  protected readonly current = signal(0);
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly story = viewChild<ElementRef<HTMLVideoElement>>('story');

  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    afterNextRender(() => {
      this.play();
      this.playStory();
    });
    inject(DestroyRef).onDestroy(() => this.pause());
  }

  /* cambia sola cada 9 s, salvo que pidan menos movimiento (˘ᵕ˘) */
  protected play(): void {
    this.pause();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.timer = setInterval(() => this.go((this.current() + 1) % this.slides.length, false), 9000);
  }

  protected pause(): void {
    clearInterval(this.timer);
    this.timer = undefined;
  }

  protected go(index: number, restart = true): void {
    const el = this.viewport().nativeElement;
    const next = Math.max(0, Math.min(this.slides.length - 1, index));
    el.scrollTo({ left: next * el.clientWidth });
    this.current.set(next);
    if (restart && this.timer) this.play();
  }

  protected onScroll(el: HTMLElement): void {
    this.current.set(Math.round(el.scrollLeft / el.clientWidth));
  }
}
