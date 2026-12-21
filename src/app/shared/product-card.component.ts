import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../core/catalog.service';
import { CurrencyService } from '../core/currency.service';
import { Product } from '../core/models';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink],
  template: `
    <a class="card" [routerLink]="['/productos', product.slug]">
      <span class="photo">
        <img [src]="product.image" [alt]="product.name" loading="lazy">
        @if (product.onSale) { <span class="tag tag-sale">Oferta</span> }
      </span>
      <span class="body">
        <small>{{ catalog.category(product.category)?.name }}</small>
        <b>{{ product.name }}</b>
        <span class="price">{{ product.variants.length > 1 ? 'Desde ' : '' }}{{ currency.format(catalog.minPrice(product)) }}</span>
        <span class="cta">{{ product.variants.length > 1 ? 'Seleccionar opciones' : 'Ver producto' }}</span>
      </span>
    </a>
  `,
  styles: [`
    :host { display: block; }
    .card {
      display: flex; flex-direction: column; height: 100%;
      background: #fff; border-radius: var(--radius); overflow: hidden; text-decoration: none;
      border: 1px solid var(--line); transition: transform .3s var(--ease), box-shadow .3s var(--ease);
    }
    .card:hover { transform: translateY(-2px); box-shadow: var(--shadow); }
    .photo { position: relative; aspect-ratio: 4 / 3; overflow: hidden; background: linear-gradient(135deg, var(--lichen), var(--moss)); }
    .photo img { width: 100%; height: 100%; object-fit: cover; transition: transform .7s var(--ease); }
    .card:hover .photo img { transform: scale(1.05); }
    .photo .tag { position: absolute; top: 14px; left: 14px; }
    .body { display: flex; flex-direction: column; gap: 2px; padding: 18px 18px 18px; flex: 1; }
    small { font-size: .8rem; font-weight: 600; color: var(--moss-ink); }
    b { font: 700 1.3rem/1.15 var(--serif); letter-spacing: -.02em; color: var(--forest); }
    .price { font-weight: 700; color: var(--ink); margin: 6px 0 18px; }
    .cta {
      margin-top: auto; display: flex; align-items: center; justify-content: center; min-height: 46px;
      border-radius: 999px; background: var(--forest); color: #fff; font-size: .9rem; font-weight: 700;
      transition: background .25s;
    }
    .card:hover .cta { background: var(--moss); }
    @media (hover: none) { .card:hover { transform: none; box-shadow: none; } }
  `],
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  protected readonly catalog = inject(CatalogService);
  protected readonly currency = inject(CurrencyService);
}
