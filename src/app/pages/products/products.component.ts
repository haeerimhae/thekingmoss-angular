import { Location } from '@angular/common';
import { Component, DestroyRef, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService, normalize } from '../../core/catalog.service';
import { ShopReturnService } from '../../core/shop-return.service';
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
        <div class="search" [class.has-text]="!!q()">
          <span class="search__ic" aria-hidden="true"><i class="fa-solid fa-magnifying-glass"></i></span>
          <label class="sr-only" for="buscar-catalogo">Buscar en el catálogo</label>
          <input id="buscar-catalogo" #buscador type="search" [placeholder]="hint()" [value]="q()" (input)="setQuery($any($event.target).value)" autocomplete="off">
          @if (q()) {
            <button type="button" class="search__clear" aria-label="Borrar búsqueda" (click)="setQuery(''); buscador.value = ''; buscador.focus()"><i class="fa-solid fa-xmark"></i></button>
          }
        </div>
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
    /* buscador que se estira con borde de colores en movimiento (◕‿◕) */
    .search {
      position: relative; flex: 0 1 380px; display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 0 8px 0 6px;
      border: 2px solid transparent; border-radius: 999px;
      background: linear-gradient(#fff, #fff) padding-box, linear-gradient(90deg, var(--line), var(--line)) border-box;
      transition: flex-grow .55s var(--ease), box-shadow .3s;
    }
    .search:hover, .search:focus-within, .search.has-text { flex-grow: 1; }
    .search:focus-within {
      background: linear-gradient(#fff, #fff) padding-box,
                  linear-gradient(90deg, var(--forest), var(--sphagnum), var(--trap), var(--moss), var(--forest)) border-box;
      background-size: 100% 100%, 300% 100%;
      animation: flow 3s linear infinite;
      box-shadow: 0 14px 30px -18px rgba(56, 102, 65, .55);
    }
    .search__ic {
      flex: none; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%;
      background: var(--lichen); color: var(--forest); transition: background .3s, color .3s, transform .6s var(--ease);
    }
    .search:focus-within .search__ic { background: var(--forest); color: #fff; transform: rotate(360deg); }
    .search input { flex: 1; min-width: 0; border: 0; outline: none; background: none; font-size: 16px; min-height: 48px; color: var(--ink); }
    .search input::placeholder { color: var(--muted); transition: opacity .3s; }
    .search input::-webkit-search-cancel-button { display: none; }
    .search__clear { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 50%; background: var(--cream); color: var(--forest); animation: pop-in .25s var(--ease); }
    @keyframes flow { to { background-position: 0 0, 300% 0; } }
    @keyframes pop-in { from { transform: scale(.4); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      .search, .search:focus-within { animation: none; transition: none; }
      .search:focus-within .search__ic { transform: none; }
    }
    .sort { display: flex; align-items: center; gap: 10px; font-size: .9rem; font-weight: 600; }
    .sort .input { width: auto; min-height: 52px; border-radius: 999px; padding-inline: 18px; }
    .chips { display: flex; gap: 8px; flex-wrap: wrap; margin: 22px 0 10px; }
    .count { color: var(--muted); font-size: .9rem; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px; }
    .grid > * { animation: card-in .35s var(--ease) both; }
    @keyframes card-in { from { opacity: 0; transform: translateY(10px); } }
    @media (prefers-reduced-motion: reduce) { .grid > * { animation: none; } }
    @media (max-width: 1000px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; } }
    @media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
    .grid .empty { grid-column: 1 / -1; }
    @media (max-width: 640px) {
      .chips { flex-wrap: nowrap; overflow-x: auto; margin-inline: -16px; padding: 0 16px 6px; scrollbar-width: none; }
      .chip { flex: none; }
      .search { flex-basis: 100%; }
      .sort { width: 100%; }
      .sort .input { flex: 1; }
    }
  `],
})
export class ProductsComponent {
  protected readonly catalog = inject(CatalogService);
  private readonly location = inject(Location);
  private readonly shopReturn = inject(ShopReturnService);

  /* lo que llega por la url (enlaces del menú, recargas) */
  readonly categoriaParam = input<string | undefined>(undefined, { alias: 'categoria' });
  readonly qParam = input<string | undefined>(undefined, { alias: 'q' });
  readonly ordenParam = input<string | undefined>(undefined, { alias: 'orden' });

  /* filtros en vivo: cambian aquí mismo, sin navegar ni recargar uwu */
  protected readonly categoria = signal<string | null>(null);
  protected readonly q = signal('');
  protected readonly orden = signal<string | null>(null);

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
    this.categoria.set(slug);
    this.syncUrl();
  }

  protected setQuery(value: string): void {
    this.q.set(value);
    this.syncUrl();
  }

  protected setSort(value: SortKey): void {
    this.orden.set(value === 'recomendados' ? null : value);
    this.syncUrl();
  }

  /* ejemplos que van cambiando en el buscador */
  private readonly hints = ['Buscar musgo vivo…', 'Buscar bloque de fibra…', 'Buscar bloque picado…', 'Buscar sustratos…'];
  protected readonly hint = signal(this.hints[0]);

  constructor() {
    effect(() => {
      const categoria = this.categoriaParam() ?? null;
      const q = this.qParam() ?? '';
      const orden = this.ordenParam() ?? null;
      untracked(() => {
        this.categoria.set(categoria);
        this.q.set(q);
        this.orden.set(orden);
      });
    }, { allowSignalWrites: true });

    const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    let index = 0;
    const timer = setInterval(() => this.hint.set(this.hints[++index % this.hints.length]), 2600);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  /* actualiza la barra de direcciones sin mover la página */
  private syncUrl(): void {
    const params = new URLSearchParams();
    if (this.categoria()) params.set('categoria', this.categoria()!);
    if (this.q().trim()) params.set('q', this.q().trim());
    if (this.orden()) params.set('orden', this.orden()!);
    const query = params.toString();
    this.location.replaceState('/productos', query);
    this.shopReturn.remember('/productos' + (query ? '?' + query : ''));
  }
}
