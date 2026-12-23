import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { CatalogService } from '../core/catalog.service';
import { CurrencyService } from '../core/currency.service';
import { FavoritesService } from '../core/favorites.service';
import { Product } from '../core/models';
import { UiService } from '../core/ui.service';
import { HeartBreakComponent } from './heart-break.component';

/* tarjeta con foto enmarcada, presentaciones y agregar directo al carrito ✿ */
@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, HeartBreakComponent],
  template: `
    <article class="card">
      <a class="photo" [routerLink]="['/productos', product().slug]" tabindex="-1" aria-hidden="true">
        <img [src]="product().image" [alt]="product().name" loading="lazy">
      </a>

      <div class="body">
        <small>{{ catalog.category(product().category)?.name }}</small>
        <div class="row">
          <h3><a [routerLink]="['/productos', product().slug]">{{ product().name }}</a></h3>
          <b class="price">{{ currency.format(variant().price) }}</b>
        </div>

        @if (product().variants.length > 1) {
          <p class="label" [id]="'pres-' + product().slug">Presentación</p>
          <div class="sizes" role="radiogroup" [attr.aria-labelledby]="'pres-' + product().slug">
            @for (item of product().variants; track item.id) {
              <button type="button" role="radio" [attr.aria-checked]="item.id === variant().id" [class.on]="item.id === variant().id" (click)="variantId.set(item.id)">
                {{ item.label }}
              </button>
            }
          </div>
        } @else {
          <p class="label">Presentación: <span>{{ variant().label }}</span></p>
        }

        <div class="actions">
          <button type="button" class="fav" [class.on]="favorites.has(product().slug)" [attr.aria-pressed]="favorites.has(product().slug)"
                  [attr.aria-label]="(favorites.has(product().slug) ? 'Quitar de favoritos: ' : 'Guardar en favoritos: ') + product().name"
                  (click)="toggleFav()">
            <i [class]="favorites.has(product().slug) ? 'fa-solid fa-heart' : 'fa-regular fa-heart'" [class.beat]="justLiked()"></i>
            @if (breaking()) { <app-heart-break /> }
          </button>
          <button type="button" class="add" [class.done]="added()" (click)="add()">
            @if (added()) { <i class="fa-solid fa-check"></i> Agregado } @else { <i class="fa-solid fa-basket-shopping"></i> Agregar al carrito }
          </button>
        </div>
      </div>
    </article>
  `,
  styles: [`
    :host { display: block; }
    .card {
      display: flex; flex-direction: column; height: 100%; padding: 14px;
      background: #fff; border-radius: 22px; border: 1px solid var(--line);
      box-shadow: 0 1px 2px rgba(56, 102, 65, .05), 0 18px 34px -26px rgba(56, 102, 65, .45);
      transition: transform .3s var(--ease), box-shadow .3s var(--ease);
    }
    .card:hover { transform: translateY(-3px); box-shadow: 0 2px 4px rgba(56, 102, 65, .06), 0 26px 40px -24px rgba(56, 102, 65, .5); }
    .photo { position: relative; display: block; aspect-ratio: 4 / 3; overflow: hidden; border-radius: 15px; background: var(--lichen); }
    .photo img { width: 100%; height: 100%; object-fit: cover; transition: transform .7s var(--ease); }
    .card:hover .photo img { transform: scale(1.05); }
    .photo:has(img[src^="img/prod-"]) { background: radial-gradient(circle at 50% 58%, #fff 0 34%, var(--lichen) 100%); }
    .photo img[src^="img/prod-"] { padding: 7% 10%; filter: drop-shadow(0 16px 14px rgba(30, 53, 35, .2)); }
    .photo .tag { position: absolute; top: 12px; left: 12px; }

    .body { display: flex; flex-direction: column; flex: 1; padding: 20px 10px 8px; }
    small { font-size: .78rem; font-weight: 600; color: var(--moss-ink); }
    .row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-top: 2px; }
    h3 { font-size: 1.45rem; line-height: 1.15; }
    h3 a { text-decoration: none; color: var(--forest); }
    h3 a:hover { color: var(--moss-ink); }
    .price { flex: none; font: 800 1.75rem/1 var(--serif); letter-spacing: -.02em; color: var(--ink); font-variant-numeric: tabular-nums; }

    .label { margin-top: 18px; font-size: .72rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
    .label span { letter-spacing: 0; text-transform: none; font-size: .9rem; color: var(--ink); }
    .sizes { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .sizes button {
      min-height: 40px; min-width: 48px; padding: 0 14px; border-radius: 10px;
      border: 1.5px solid var(--line); background: #fff; font-weight: 700; font-size: .85rem; color: var(--ink);
      transition: background .2s, border-color .2s, color .2s;
    }
    .sizes button:hover { border-color: var(--moss); }
    .sizes button.on { background: var(--forest); border-color: var(--forest); color: #fff; }

    .actions { display: flex; gap: 10px; margin-top: auto; padding-top: 22px; }
    .fav {
      flex: none; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%;
      border: 1.5px solid var(--forest); background: #fff; color: var(--forest); font-size: 1.1rem;
      transition: background .2s, color .2s, border-color .2s, transform .15s;
    }
    .fav:hover { background: var(--lichen); }
    .fav.on { border-color: var(--trap); color: var(--trap); background: var(--dew); }
    .fav { position: relative; overflow: visible; }
    .fav:active { transform: scale(.92); }
    .beat { animation: beat .45s var(--ease); }
    @keyframes beat { 30% { transform: scale(1.35); } 60% { transform: scale(.9); } }
    .add {
      flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 52px;
      border: 0; border-radius: 999px; background: var(--forest); color: #fff; font-weight: 700; font-size: .95rem;
      transition: background .25s, transform .15s;
    }
    .add:hover { background: var(--moss-ink); }
    .add:active { transform: scale(.97); }
    .add.done { background: var(--moss-ink); }
    @media (hover: none) { .card:hover { transform: none; } .card:hover .photo img { transform: none; } }
  `],
})
export class ProductCardComponent {
  readonly product = input.required<Product>();

  protected readonly catalog = inject(CatalogService);
  protected readonly currency = inject(CurrencyService);
  protected readonly favorites = inject(FavoritesService);
  private readonly cart = inject(CartService);
  private readonly ui = inject(UiService);

  protected readonly variantId = signal('');
  protected readonly added = signal(false);
  protected readonly variant = computed(() => {
    const list = this.product().variants;
    return list.find((item) => item.id === this.variantId()) ?? list[0];
  });
  protected readonly breaking = signal(false);
  protected readonly justLiked = signal(false);
  private addedTimer?: ReturnType<typeof setTimeout>;
  private favTimer?: ReturnType<typeof setTimeout>;

  protected toggleFav(): void {
    const wasFav = this.favorites.has(this.product().slug);
    this.favorites.toggle(this.product().slug);
    clearTimeout(this.favTimer);
    this.breaking.set(wasFav);
    this.justLiked.set(!wasFav);
    this.favTimer = setTimeout(() => { this.breaking.set(false); this.justLiked.set(false); }, 1000);
  }

  protected add(): void {
    this.cart.add(this.product().slug, this.variant().id, 1);
    this.ui.cartOpen.set(true);
    this.added.set(true);
    clearTimeout(this.addedTimer);
    this.addedTimer = setTimeout(() => this.added.set(false), 1600);
  }
}
