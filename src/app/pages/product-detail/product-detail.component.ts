import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart.service';
import { CatalogService } from '../../core/catalog.service';
import { CurrencyService } from '../../core/currency.service';
import { UiService } from '../../core/ui.service';
import { whatsappUrl } from '../../core/whatsapp';
import { ProductCardComponent } from '../../shared/product-card.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink, ProductCardComponent],
  template: `
    @if (product(); as p) {
      <section class="detail">
        <div class="wrap">
          <nav class="crumbs" aria-label="Ruta">
            <a routerLink="/">Inicio</a><i class="fa-solid fa-chevron-right"></i>
            <a routerLink="/productos">Productos</a><i class="fa-solid fa-chevron-right"></i>
            <a routerLink="/productos" [queryParams]="{ categoria: p.category }">{{ catalog.category(p.category)?.name }}</a>
          </nav>

          <div class="grid">
            <div class="media">
              <div class="photo">
                @for (src of [shown()]; track src) { <img [src]="src" [alt]="p.name" class="fade"> }
                @if (p.onSale) { <span class="tag tag-sale">Oferta</span> }
              </div>
              @if (p.gallery?.length) {
                <div class="thumbs" role="group" aria-label="Fotos del producto">
                  @for (src of p.gallery; track src; let i = $index) {
                    <button type="button" class="thumb" [class.on]="shown() === src" [attr.aria-pressed]="shown() === src"
                            [attr.aria-label]="'Ver foto ' + (i + 1) + ' de ' + p.gallery!.length" (click)="photo.set(src)">
                      <img [src]="src" alt="" loading="lazy">
                    </button>
                  }
                </div>
              }
            </div>

            <div class="info">
              <p class="eyebrow">{{ catalog.category(p.category)?.name }}</p>
              <h1>{{ p.name }}</h1>
              <p class="price">{{ currency.format(variant().price) }}</p>
              <p class="desc">{{ p.description }}</p>

              <fieldset class="opts">
                <legend>Elige una presentación</legend>
                <div class="opts__list">
                  @for (v of p.variants; track v.id) {
                    <button type="button" class="opt" [class.on]="variant().id === v.id" [attr.aria-pressed]="variant().id === v.id" (click)="variantId.set(v.id)">
                      <b>{{ v.label }}</b><small>{{ currency.format(v.price) }}</small>
                    </button>
                  }
                </div>
              </fieldset>

              <div class="buy">
                <div class="qty" role="group" aria-label="Cantidad">
                  <button type="button" aria-label="Quitar uno" (click)="quantity.set(quantity() - 1)" [disabled]="quantity() <= 1"><i class="fa-solid fa-minus"></i></button>
                  <span aria-live="polite">{{ quantity() }}</span>
                  <button type="button" aria-label="Agregar uno" (click)="quantity.set(quantity() + 1)" [disabled]="quantity() >= variant().stock"><i class="fa-solid fa-plus"></i></button>
                </div>
                <button type="button" class="btn btn-primary" (click)="addToCart()"><i class="fa-solid fa-basket-shopping"></i> Añadir al carrito</button>
              </div>
              <a class="btn btn-line btn-block wsp" [href]="askUrl()" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> Consultar por WhatsApp</a>

              <dl class="specs">
                <div><dt>Medidas</dt><dd>{{ variant().size }}</dd></div>
                <div><dt>Peso</dt><dd>{{ variant().weight }}</dd></div>
                <div><dt>Disponibles</dt><dd>{{ variant().stock }} unidades</dd></div>
                <div><dt>Envío</dt><dd>A todo el Perú</dd></div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      @if (related().length) {
        <section class="wrap related">
          <h2>También te puede gustar</h2>
          <div class="related__grid">
            @for (item of related(); track item.slug) { <app-product-card [product]="item" /> }
          </div>
        </section>
      }
    } @else {
      <section class="wrap missing">
        <div class="empty">
          <i class="fa-solid fa-seedling"></i>
          <h2>No encontramos este producto</h2>
          <p>Puede que ya no esté disponible.</p>
          <a class="btn btn-moss" routerLink="/productos">Ver productos</a>
        </div>
      </section>
    }
  `,
  styles: [`
    .detail { padding: 150px 0 72px; background: linear-gradient(180deg, var(--forest) 0 110px, var(--paper) 110px); }
    .crumbs { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: .85rem; color: var(--muted); margin-bottom: 28px; }
    .crumbs a { text-decoration: none; }
    .crumbs a:hover { color: var(--trap); }
    .crumbs i { font-size: .6rem; }
    .grid { display: grid; grid-template-columns: 1.05fr 1fr; gap: clamp(28px, 5vw, 64px); align-items: start; }
    .media { position: sticky; top: 130px; align-self: start; display: grid; gap: 12px; }
    .photo { position: relative; aspect-ratio: 1; border-radius: 17px; overflow: hidden; background: var(--paper-2); box-shadow: var(--shadow); }
    .photo img { width: 100%; height: 100%; object-fit: cover; }
    .photo:has(img[src^="img/prod-"]) { background: radial-gradient(circle at 50% 58%, #fff 0 34%, var(--lichen) 100%); }
    .photo img[src^="img/prod-"] { padding: 9%; filter: drop-shadow(0 22px 18px rgba(30, 53, 35, .22)); }
    .photo .tag { position: absolute; top: 18px; left: 18px; }
    .fade { animation: fade .45s var(--ease) both; }
    @keyframes fade { from { opacity: 0; } }
    .thumbs { display: flex; gap: 10px; overflow-x: auto; padding: 2px; scrollbar-width: thin; }
    .thumb { flex: 0 0 auto; width: 76px; height: 76px; padding: 0; border: 2px solid transparent; border-radius: 12px; overflow: hidden; background: var(--paper-2); cursor: pointer; opacity: .7; transition: opacity .2s, border-color .2s, transform .2s var(--ease); }
    .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .thumb:hover { opacity: 1; transform: translateY(-2px); }
    .thumb.on { opacity: 1; border-color: var(--moss-ink); }
    @media (prefers-reduced-motion: reduce) { .fade { animation: none; } .thumb:hover { transform: none; } }
    h1 { font-size: clamp(2.2rem, 4.6vw, 3.6rem); margin-top: 10px; }
    .price { font: 600 2rem/1 var(--serif); color: var(--trap); margin-top: 16px; }
    .desc { color: var(--muted); margin-top: 18px; }
    .opts { border: 0; padding: 0; margin-top: 28px; }
    .opts legend { font-weight: 700; font-size: .9rem; margin-bottom: 10px; }
    .opts__list { display: flex; gap: 10px; flex-wrap: wrap; }
    .opt { display: grid; gap: 2px; min-width: 120px; padding: 12px 16px; text-align: left; border: 1.5px solid var(--line); border-radius: 10px; background: #fff; transition: border-color .2s, box-shadow .2s; }
    .opt b { font-weight: 700; }
    .opt small { color: var(--muted); }
    .opt:hover { border-color: var(--moss); }
    .opt.on { border-color: var(--forest); box-shadow: 0 0 0 3px var(--lichen); }
    .buy { display: flex; gap: 12px; margin-top: 24px; }
    .buy .btn { flex: 1; }
    .qty { display: inline-flex; align-items: center; border: 1.5px solid var(--line); border-radius: 999px; background: #fff; }
    .qty button { width: 48px; height: 48px; border: 0; background: none; border-radius: 50%; }
    .qty button:disabled { opacity: .35; cursor: not-allowed; }
    .qty span { min-width: 30px; text-align: center; font-weight: 700; }
    .wsp { margin-top: 10px; }
    .wsp i { color: #25D366; font-size: 1.2rem; }
    .specs { display: grid; grid-template-columns: 1fr 1fr; margin-top: 28px; border-top: 1px solid var(--line); }
    .specs div { padding: 14px 0; border-bottom: 1px solid var(--line); }
    .specs dt { font-size: .75rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
    .specs dd { margin: 2px 0 0; font-weight: 600; }
    .related { padding-bottom: 96px; }
    .related h2 { font-size: clamp(1.8rem, 3vw, 2.4rem); margin-bottom: 24px; }
    .related__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: 24px; }
    .missing { padding: 160px 0 96px; }
    @media (max-width: 860px) {
      .grid { grid-template-columns: 1fr; }
      .media { position: relative; top: 0; }
    }
    @media (max-width: 520px) { .buy { flex-direction: column; } .qty { justify-content: space-between; } }
  `],
})
export class ProductDetailComponent {
  protected readonly catalog = inject(CatalogService);
  protected readonly currency = inject(CurrencyService);
  private readonly cart = inject(CartService);
  private readonly ui = inject(UiService);

  readonly slug = input.required<string>();
  protected readonly product = computed(() => this.catalog.bySlug(this.slug()));
  protected readonly variantId = signal('');
  protected readonly quantity = signal(1);
  protected readonly photo = signal('');
  /* foto grande: la que eligieron en las miniaturas, o la principal */
  protected readonly shown = computed(() => this.photo() || this.product()?.image || '');

  protected readonly variant = computed(() => {
    const product = this.product()!;
    return product.variants.find((item) => item.id === this.variantId()) ?? product.variants[0];
  });

  protected readonly related = computed(() => {
    const product = this.product();
    if (!product) return [];
    return this.catalog.products().filter((item) => item.slug !== product.slug).slice(0, 3);
  });

  protected readonly askUrl = computed(() =>
    whatsappUrl(`Hola, quiero consultar por ${this.product()?.name} (${this.variant().label}).`));

  constructor() {
    effect(() => {
      this.slug();
      this.variantId.set('');
      this.quantity.set(1);
      this.photo.set('');
    }, { allowSignalWrites: true });
  }

  protected addToCart(): void {
    const product = this.product();
    if (!product) return;
    this.cart.add(product.slug, this.variant().id, this.quantity());
    this.ui.cartOpen.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
