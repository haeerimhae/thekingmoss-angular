import { Injectable, computed, inject, signal } from '@angular/core';
import { CatalogService } from './catalog.service';
import { readStore, writeStore } from './storage';

/* favoritos guardados en el navegador, igual que el carrito ♡ */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly catalog = inject(CatalogService);
  private readonly slugs = signal<string[]>(readStore<string[]>('tkm.favs', []));

  readonly products = computed(() => this.slugs().flatMap((slug) => {
    const product = this.catalog.bySlug(slug);
    return product ? [product] : [];
  }));
  readonly count = computed(() => this.products().length);

  has(slug: string): boolean {
    return this.slugs().includes(slug);
  }

  toggle(slug: string): void {
    this.slugs.update((list) => (list.includes(slug) ? list.filter((item) => item !== slug) : [...list, slug]));
    writeStore('tkm.favs', this.slugs());
  }
}
