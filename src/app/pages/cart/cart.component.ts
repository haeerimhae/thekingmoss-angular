import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart.service';
import { CurrencyService } from '../../core/currency.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page-head page-head--short">
      <img src="img/banda-roja.webp" alt="">
      <div class="wrap">
        <p class="eyebrow">Mi carrito</p>
        <h1>{{ cart.count() ? 'Tu cosecha está casi lista' : 'Tu carrito está vacío' }}</h1>
      </div>
    </section>

    <section class="wrap body">
      @if (cart.items().length) {
        <div class="grid">
          <ul class="lines">
            @for (item of cart.items(); track item.variantId) {
              <li class="line">
                <a class="line__img" [routerLink]="['/productos', item.product.slug]"><img [src]="item.product.image" [alt]="item.product.name"></a>
                <div class="line__info">
                  <a [routerLink]="['/productos', item.product.slug]"><b>{{ item.product.name }}</b></a>
                  <span>{{ item.variant.label }} · {{ currency.format(item.variant.price) }} c/u</span>
                  <button type="button" class="remove" (click)="cart.remove(item.variantId)"><i class="fa-regular fa-trash-can"></i> Quitar</button>
                </div>
                <div class="qty" role="group" [attr.aria-label]="'Cantidad de ' + item.product.name">
                  <button type="button" aria-label="Quitar uno" (click)="cart.setQuantity(item.variantId, item.quantity - 1)"><i class="fa-solid fa-minus"></i></button>
                  <span>{{ item.quantity }}</span>
                  <button type="button" aria-label="Agregar uno" [disabled]="item.quantity >= item.variant.stock" (click)="cart.setQuantity(item.variantId, item.quantity + 1)"><i class="fa-solid fa-plus"></i></button>
                </div>
                <b class="line__total">{{ currency.format(item.total) }}</b>
              </li>
            }
          </ul>

          <aside class="summary">
            <h2>Resumen</h2>
            <dl>
              <div><dt>Productos ({{ cart.count() }})</dt><dd>{{ currency.format(cart.subtotal()) }}</dd></div>
              <div><dt>Envío</dt><dd>Se cotiza por WhatsApp</dd></div>
              <div class="total"><dt>Total</dt><dd>{{ currency.format(cart.subtotal()) }}</dd></div>
            </dl>
            @if (currency.current() === 'USD') { <p class="note">El monto en dólares es referencial. Se paga en soles.</p> }
            <a class="btn btn-primary btn-block" routerLink="/procesar-pedido">Procesar pedido <i class="fa-solid fa-arrow-right"></i></a>
            <a class="btn btn-line btn-block" routerLink="/productos">Seguir comprando</a>
          </aside>
        </div>
      } @else {
        <div class="empty">
          <i class="fa-solid fa-basket-shopping"></i>
          <h2>Aún no agregas productos</h2>
          <p>Explora el catálogo y elige tu musgo.</p>
          <a class="btn btn-primary" routerLink="/productos">Ver productos</a>
        </div>
      }
    </section>
  `,
  styles: [`
    .page-head--short { padding-bottom: 44px; }
    .body { padding-block: 40px 96px; }
    .grid { display: grid; grid-template-columns: 1fr 360px; gap: 32px; align-items: start; }
    .lines { list-style: none; padding: 0; margin: 0; display: grid; gap: 12px; }
    .line { display: grid; grid-template-columns: 96px 1fr auto auto; align-items: center; gap: 20px; padding: 14px; background: #fff; border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); }
    .line__img img { width: 96px; height: 96px; object-fit: cover; border-radius: 8px; }
    .line__info { display: grid; gap: 2px; }
    .line__info a { text-decoration: none; }
    .line__info b { font: 600 1.25rem/1.2 var(--serif); }
    .line__info span { color: var(--muted); font-size: .9rem; }
    .remove { justify-self: start; margin-top: 6px; padding: 0; border: 0; background: none; color: var(--trap); font-size: .85rem; font-weight: 600; }
    .qty { display: inline-flex; align-items: center; border: 1.5px solid var(--line); border-radius: 999px; }
    .qty button { width: 40px; height: 40px; border: 0; background: none; border-radius: 50%; }
    .qty button:disabled { opacity: .35; }
    .qty span { min-width: 26px; text-align: center; font-weight: 700; }
    .line__total { min-width: 100px; text-align: right; font-weight: 700; }
    .summary { position: sticky; top: 130px; padding: 26px; background: #fff; border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); display: grid; gap: 12px; }
    .summary h2 { font-size: 1.8rem; }
    dl { margin: 4px 0 8px; }
    dl div { display: flex; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px dashed var(--line); }
    dt { color: var(--muted); }
    dd { margin: 0; font-weight: 600; text-align: right; }
    .total { border-bottom: 0; }
    .total dt { color: var(--ink); font-weight: 700; }
    .total dd { font: 600 1.6rem/1 var(--serif); color: var(--trap); }
    .note { font-size: .8rem; color: var(--muted); }
    @media (max-width: 900px) { .grid { grid-template-columns: 1fr; } .summary { position: static; } }
    @media (max-width: 560px) {
      .line { grid-template-columns: 72px 1fr auto; gap: 12px 14px; }
      .line__img { grid-row: span 2; align-self: start; }
      .line__img img { width: 72px; height: 72px; }
      .line__info { grid-column: 2 / -1; }
      .qty { grid-column: 2; grid-row: 2; justify-self: start; }
      .line__total { grid-column: 3; grid-row: 2; min-width: 0; }
    }
  `],
})
export class CartComponent {
  protected readonly cart = inject(CartService);
  protected readonly currency = inject(CurrencyService);
}
