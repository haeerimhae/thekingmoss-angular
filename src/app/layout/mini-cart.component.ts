import { Component, HostListener, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { CurrencyService } from '../core/currency.service';
import { UiService } from '../core/ui.service';

/* carrito desplegable: se guarda solo en el navegador aunque no haya cuenta uwu */
@Component({
  selector: 'app-mini-cart',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="mini" id="mini-carrito" role="dialog" aria-label="Tu carrito">
      <header>
        <h2>Tu carrito <span>({{ cart.count() }})</span></h2>
        <button type="button" class="x" aria-label="Cerrar carrito" (click)="close()"><i class="fa-solid fa-xmark"></i></button>
      </header>

      @if (cart.items().length) {
        <ul>
          @for (item of cart.items(); track item.variantId) {
            <li>
              <a class="pic" [routerLink]="['/productos', item.product.slug]" (click)="close()">
                <img [src]="item.product.image" [alt]="item.product.name">
              </a>
              <div class="info">
                <a [routerLink]="['/productos', item.product.slug]" (click)="close()">{{ item.product.name }}</a>
                <small>{{ item.variant.label }} · {{ currency.format(item.variant.price) }} c/u</small>
                <div class="qty">
                  <button type="button" aria-label="Quitar uno" (click)="cart.setQuantity(item.variantId, item.quantity - 1)"><i class="fa-solid fa-minus"></i></button>
                  <span aria-live="polite">{{ item.quantity }}</span>
                  <button type="button" aria-label="Agregar uno" (click)="cart.setQuantity(item.variantId, item.quantity + 1)"><i class="fa-solid fa-plus"></i></button>
                </div>
              </div>
              <div class="end">
                <b>{{ currency.format(item.total) }}</b>
                <button type="button" class="del" [attr.aria-label]="'Quitar ' + item.product.name" (click)="cart.remove(item.variantId)"><i class="fa-regular fa-trash-can"></i></button>
              </div>
            </li>
          }
        </ul>
        <footer>
          <div class="total"><span>Subtotal</span><b>{{ currency.format(cart.subtotal()) }}</b></div>
          <p class="note">El envío se cotiza por WhatsApp.</p>
          <a class="btn btn-primary btn-block" routerLink="/carrito" (click)="close()">Ver carrito <i class="fa-solid fa-arrow-right"></i></a>
          <button type="button" class="btn btn-line btn-block" (click)="close()">Seguir comprando</button>
        </footer>
      } @else {
        <div class="empty-mini">
          <span class="ic"><i class="fa-solid fa-basket-shopping"></i></span>
          <p>Tu carrito está vacío.</p>
          <a class="btn btn-primary" routerLink="/productos" (click)="close()">Ver productos</a>
        </div>
      }
    </section>
  `,
  styles: [`
    .mini {
      position: absolute; top: calc(100% + 10px); right: 0; z-index: 60; width: min(400px, calc(100vw - 32px));
      max-height: min(640px, calc(100dvh - 140px)); display: flex; flex-direction: column;
      background: #fff; color: var(--ink); border: 1px solid var(--line); border-radius: 18px;
      box-shadow: 0 30px 60px -28px rgba(30, 53, 35, .45); animation: pop .22s var(--ease);
    }
    .mini::before { content: ''; position: absolute; top: -7px; right: 46px; width: 14px; height: 14px; background: #fff; border-left: 1px solid var(--line); border-top: 1px solid var(--line); transform: rotate(45deg); }
    header { display: flex; align-items: center; justify-content: space-between; padding: 18px 18px 12px 22px; border-bottom: 1px solid var(--line); }
    h2 { font-size: 1.25rem; color: var(--forest); }
    h2 span { color: var(--muted); font-weight: 600; }
    .x { display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 50%; background: var(--cream); color: var(--forest); }
    ul { list-style: none; padding: 6px 18px; overflow-y: auto; }
    li { display: grid; grid-template-columns: 64px 1fr auto; gap: 12px; align-items: center; padding: 12px 0; }
    li + li { border-top: 1px dashed var(--line); }
    .pic img { width: 64px; height: 64px; object-fit: cover; border-radius: 12px; }
    .info { display: grid; gap: 2px; min-width: 0; }
    .info a { font-weight: 700; color: var(--forest); text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .info small { font-size: .8rem; color: var(--muted); }
    .qty { display: inline-flex; align-items: center; gap: 2px; margin-top: 6px; width: max-content; border: 1px solid var(--line); border-radius: 999px; }
    .qty button { display: grid; place-items: center; width: 32px; height: 32px; border: 0; border-radius: 50%; background: none; color: var(--forest); font-size: .75rem; }
    .qty button:hover { background: var(--lichen); }
    .qty span { min-width: 20px; text-align: center; font-weight: 700; font-size: .9rem; }
    .end { display: grid; justify-items: end; gap: 6px; }
    .end b { font-variant-numeric: tabular-nums; }
    .del { display: grid; place-items: center; width: 34px; height: 34px; border: 0; border-radius: 50%; background: none; color: var(--trap-dark); }
    .del:hover { background: var(--dew); }
    footer { display: grid; gap: 10px; padding: 16px 22px 20px; border-top: 1px solid var(--line); background: #FBF8F1; border-radius: 0 0 18px 18px; }
    .total { display: flex; justify-content: space-between; align-items: baseline; font-weight: 700; }
    .total b { font: 800 1.5rem/1 var(--serif); color: var(--forest); font-variant-numeric: tabular-nums; }
    .note { font-size: .8rem; color: var(--muted); margin-bottom: 4px; }
    .empty-mini { display: grid; justify-items: center; gap: 12px; padding: 32px 22px 28px; text-align: center; color: var(--muted); }
    .empty-mini .ic { display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: var(--lichen); color: var(--forest); font-size: 1.5rem; }
    @keyframes pop { from { opacity: 0; transform: translateY(-6px) scale(.98); } }
    @media (max-width: 640px) {
      .mini { position: fixed; top: calc(var(--header) + 8px); left: 16px; right: 16px; width: auto; }
      .mini::before { display: none; }
    }
  `],
})
export class MiniCartComponent {
  protected readonly cart = inject(CartService);
  protected readonly currency = inject(CurrencyService);
  private readonly ui = inject(UiService);

  protected close(): void {
    this.ui.cartOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.close();
  }
}
