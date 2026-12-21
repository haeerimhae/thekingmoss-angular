import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CatalogService, normalize } from '../../core/catalog.service';
import { ProductCardComponent } from '../../shared/product-card.component';

type SortKey = 'recomendados' | 'precio-asc' | 'precio-desc' | 'nombre';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [RouterLink, ProductCardComponent],
  template: `
    <section class="page-head">
      <img src="img/banda-verde.webp" alt="">
      <div class="wrap">
        <p class="eyebrow">Catálogo</p>
        <h1>{{ activeCategory()?.name || 'Nuestros productos' }}</h1>
        <p>{{ activeCategory()?.blurb || 'Musgo vivo, bloques deshidratados, sustratos y accesorios para tus plantas.' }}</p>
      </div>
    </section>

    <section class="wrap shop">
      <div class="tools">
        <label class="search">
          <i class="fa-solid fa-magnifying-glass"></i>
          <span class="sr-only">Buscar en el catálogo</span>
          <input type="search" placeholder="Buscar en el catálogo" [value]="q() ?? ''" (input)="setQuery($any($event.target).value)">
        </label>
        <label class="sort">
          <span>Ordenar</span>
          <select class="input" [value]="sortKey()" (change)="setSort($any($event.target).value)">
            <option value="recomendados">Recomendados</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
            <option value="nombre">Nombre A–Z</option>
          </select>
        </label>
      </div>

      <div class="chips" role="tablist" aria-label="Categorías">
        <button type="button" role="tab" class="chip" [class.on]="!categoria()" [attr.aria-selected]="!categoria()" (click)="setCategory(null)">
          Todos <small>{{ catalog.products().length }}</small>
        </button>
        @for (category of catalog.categoriesWithCount(); track category.slug) {
          <button type="button" role="tab" class="chip" [class.on]="categoria() === category.slug" [attr.aria-selected]="categoria() === category.slug" (click)="setCategory(category.slug)">
            {{ category.name }} <small>{{ category.count }}</small>
          </button>
        }
      </div>

      <p class="count" aria-live="polite">{{ results().length }} {{ results().length === 1 ? 'producto' : 'productos' }}{{ q() ? ' para “' + q() + '”' : '' }}</p>

      <div class="grid">
        @for (product of results(); track product.slug) {
          <app-product-card [product]="product" />
        } @empty {
          <div class="empty">
            <i class="fa-solid fa-seedling"></i>
            <h2>{{ q() ? 'Sin resultados' : 'Muy pronto' }}</h2>
            <p>{{ q() ? 'Prueba con otra palabra o revisa todas las categorías.' : 'Estamos preparando esta categoría. Escríbenos si buscas algo en especial.' }}</p>
            <a class="btn btn-moss" routerLink="/contacto">Hacer una consulta</a>
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .shop { padding-block: 40px 96px; }
    .tools { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; justify-content: space-between; }
    .search { flex: 1 1 320px; display: flex; align-items: center; gap: 12px; padding: 0 18px; min-height: 52px; background: #fff; border: 1.5px solid var(--line); border-radius: 999px; }
    .search i { color: var(--moss); }
    .search input { flex: 1; border: 0; outline: none; background: none; font-size: 16px; min-height: 48px; }
    .search:focus-within { border-color: var(--moss); box-shadow: 0 0 0 4px rgba(56, 102, 65, .15); }
    .sort { display: flex; align-items: center; gap: 10px; font-size: .9rem; font-weight: 600; }
    .sort .input { width: auto; min-height: 52px; border-radius: 999px; padding-inline: 18px; }
    .chips { display: flex; gap: 8px; flex-wrap: wrap; margin: 22px 0 10px; }
    .count { color: var(--muted); font-size: .9rem; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: 24px; }
    .grid .empty { grid-column: 1 / -1; }
    @media (max-width: 640px) {
      .chips { flex-wrap: nowrap; overflow-x: auto; margin-inline: -16px; padding: 0 16px 6px; scrollbar-width: none; }
      .chip { flex: none; }
      .sort { width: 100%; }
      .sort .input { flex: 1; }
    }
  `],
})
export class ProductsComponent {
  protected readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);

  readonly categoria = input<string | undefined>();
  readonly q = input<string | undefined>();
  readonly orden = input<string | undefined>();

  protected readonly sortKey = computed<SortKey>(() => (this.orden() as SortKey) || 'recomendados');
  protected readonly activeCategory = computed(() => this.catalog.category(this.categoria() ?? ''));

  protected readonly results = computed(() => {
    const term = normalize(this.q() ?? '');
    const list = this.catalog.products().filter((product) =>
      (!this.categoria() || product.category === this.categoria()) &&
      (!term || normalize(`${product.name} ${product.summary}`).includes(term)));
    const min = (slug: string) => this.catalog.minPrice(this.catalog.bySlug(slug)!);
    switch (this.sortKey()) {
      case 'precio-asc': return [...list].sort((a, b) => min(a.slug) - min(b.slug));
      case 'precio-desc': return [...list].sort((a, b) => min(b.slug) - min(a.slug));
      case 'nombre': return [...list].sort((a, b) => a.name.localeCompare(b.name, 'es'));
      default: return [...list].sort((a, b) => Number(!!b.onSale) - Number(!!a.onSale));
    }
  });

  protected setCategory(slug: string | null): void {
    this.update({ categoria: slug });
  }

  protected setQuery(value: string): void {
    this.update({ q: value.trim() || null });
  }

  protected setSort(value: SortKey): void {
    this.update({ orden: value === 'recomendados' ? null : value });
  }

  private update(queryParams: Record<string, string | null>): void {
    void this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl: true });
  }
}
