import { Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../core/catalog.service';
import { whatsappUrl } from '../../core/whatsapp';
import { SERVICES, STATS } from '../../data/site.data';
import { NewsletterComponent } from '../../shared/newsletter.component';
import { ProductCardComponent } from '../../shared/product-card.component';
import { CountUpDirective } from '../../shared/count-up.directive';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, ProductCardComponent, NewsletterComponent, CountUpDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  protected readonly catalog = inject(CatalogService);
  protected readonly services = SERVICES;
  protected readonly stats = STATS;
  protected readonly whatsapp = whatsappUrl('¡Hola The King Moss! Quiero información sobre sus productos.');
  protected readonly whatsappBulk = whatsappUrl('¡Hola The King Moss! Quiero cotizar un pedido por volumen.');

  protected readonly slides = [
    { src: 'img/hero.webp', alt: 'Musgo Sphagnum verde y rojo recién cosechado', label: 'Musgo Sphagnum' },
    { src: 'img/musgo-vivo-18l.webp', alt: 'Balde de musgo vivo Sphagnum', label: 'Musgo vivo' },
    { src: 'img/bloque-fibra-5k.webp', alt: 'Bloque de fibra de musgo prensado', label: 'Bloque de fibra' },
    { src: 'img/bloque-picado-5k.webp', alt: 'Bloque de musgo picado', label: 'Bloque picado' },
    { src: 'img/musgo-rojo.webp', alt: 'Musgo Sphagnum rojo', label: 'Musgo rojo' },
  ];
  protected readonly current = signal(0);
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    this.play();
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  /* el carrusel solo avanza si la persona no pidió menos movimiento (˘ᵕ˘) */
  protected play(): void {
    this.stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.timer = setInterval(() => this.current.update((i) => (i + 1) % this.slides.length), 4500);
  }

  protected stop(): void {
    clearInterval(this.timer);
  }

  protected go(index: number): void {
    this.current.set(index);
    this.play();
  }
}
