import { Component, HostListener, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { CatalogService } from '../core/catalog.service';
import { CurrencyService } from '../core/currency.service';
import { FavoritesService } from '../core/favorites.service';
import { Product } from '../core/models';
import { UiService } from '../core/ui.service';
import { HeartBreakComponent } from '../shared/heart-break.component';

/* lista desplegable de favoritos junto al carrito ♡ */
@Component({
  selector: 'app-fav-list',
  standalone: true,
  imports: [RouterLink, HeartBreakComponent],
  template: `
    <section class="drop" id="mis-favoritos" role="dialog" aria-label="Tus favoritos">
      <header>
        <h2>Favoritos <span>({{ favorites.count() }})</span></h2>
        <button type="button" class="x" aria-label="Cerrar favoritos" (click)="close()"><i class="fa-solid fa-xmark"></i></button>
      </header>

      @if (favorites.products().length) {
        <ul>
          @for (product of favorites.products(); track product.slug) {
            <li [class.leaving]="leaving().includes(product.slug)">
              <a class="pic" [routerLink]="['/productos', product.slug]" (click)="close()">
                <img [src]="product.image" [alt]="product.name">
              </a>
              <div class="info">
                <a [routerLink]="['/productos', product.slug]" (click)="close()">{{ product.name }}</a>
                <small>{{ catalog.category(product.category)?.name }}</small>
                <b>{{ product.variants.length > 1 ? 'Desde ' : '' }}{{ currency.format(catalog.minPrice(product)) }}</b>
              </div>
              <div class="end">
                <button type="button" class="heart" [class.broken]="leaving().includes(product.slug)" [attr.aria-label]="'Quitar de favoritos: ' + product.name" (click)="remove(product.slug)">
                  <i [class]="leaving().includes(product.slug) ? 'fa-regular fa-heart' : 'fa-solid fa-heart'"></i>
                  @if (leaving().includes(product.slug)) { <app-heart-break /> }
                </button>
                <button type="button" class="add" [class.done]="added() === product.slug" [attr.aria-label]="'Agregar ' + product.name + ' al carrito'" (click)="add(product)">
                  @if (added() === product.slug) { <i class="fa-solid fa-check"></i> } @else { <i class="fa-solid fa-basket-shopping"></i> }
                </button>
              </div>
            </li>
          }
        </ul>
        <footer>
          <a class="btn btn-line btn-block" routerLink="/productos" (click)="close()">Seguir viendo productos</a>
        </footer>
      } @else {
        <div class="empty-drop">
          <span class="ic"><i class="fa-regular fa-heart"></i></span>
          <p>Aún no tienes favoritos.<br>Toca el corazón de un producto para guardarlo aquí.</p>
          <a class="btn btn-primary" routerLink="/productos" (click)="close()">Ver productos</a>
        </div>
      }
    </section>
  `,
  styles: [`
    .drop {
      position: absolute; top: calc(100% + 10px); right: 0; z-index: 60; width: min(380px, calc(100vw - 32px));
      max-height: min(600px, calc(100dvh - 140px)); display: flex; flex-direction: column;
      background: #fff; color: var(--ink); border: 1px solid var(--line); border-radius: 18px;
      box-shadow: 0 30px 60px -28px rgba(30, 53, 35, .45); animation: pop .22s var(--ease);
    }
    .drop::before { content: ''; position: absolute; top: -7px; right: 16px; width: 14px; height: 14px; background: #fff; border-left: 1px solid var(--line); border-top: 1px solid var(--line); transform: rotate(45deg); }
    header { display: flex; align-items: center; justify-content: space-between; padding: 18px 18px 12px 22px; border-bottom: 1px solid var(--line); }
    h2 { font-size: 1.25rem; color: var(--forest); }
    h2 span { color: var(--muted); font-weight: 600; }
    .x { display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 50%; background: var(--cream); color: var(--forest); }
    ul { list-style: none; padding: 6px 18px; overflow-y: auto; }
    li { display: grid; grid-template-columns: 64px 1fr auto; gap: 12px; align-items: center; padding: 12px 0; }
    li + li { border-top: 1px dashed var(--line); }
    li.leaving { pointer-events: none; animation: leave .45s .75s var(--ease) forwards; }
    @keyframes leave { to { opacity: 0; transform: translateX(24px); max-height: 0; padding-block: 0; margin: 0; border-color: transparent; } }
    li { max-height: 120px; overflow: visible; }
    .heart { position: relative; overflow: visible; }
    .heart.broken { background: #fff; color: var(--muted); border-color: var(--line); }
    .pic img { width: 64px; height: 64px; object-fit: cover; border-radius: 12px; }
    .info { display: grid; gap: 1px; min-width: 0; }
    .info a { font-weight: 700; color: var(--forest); text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .info small { font-size: .78rem; color: var(--muted); }
    .info b { font-size: .92rem; font-variant-numeric: tabular-nums; }
    .end { display: flex; gap: 6px; }
    .heart, .add { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; transition: background .2s, transform .15s; }
    .heart { border: 1.5px solid var(--trap); background: var(--dew); color: var(--trap); }
    .heart:hover { background: #fff; }
    .add { border: 0; background: var(--forest); color: #fff; }
    .add:hover { background: var(--moss-ink); }
    .add.done { background: var(--moss-ink); }
    .heart:active, .add:active { transform: scale(.92); }
    footer { padding: 14px 22px 18px; border-top: 1px solid var(--line); }
    .empty-drop { display: grid; justify-items: center; gap: 12px; padding: 30px 24px 26px; text-align: center; color: var(--muted); }
    .empty-drop .ic { display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: var(--dew); color: var(--trap); font-size: 1.5rem; }
    @keyframes pop { from { opacity: 0; transform: translateY(-6px) scale(.98); } }
    @media (max-width: 640px) {
      .drop { position: fixed; top: calc(var(--header) + 8px); left: 16px; right: 16px; width: auto; }
      .drop::before { display: none; }
    }
  `],
})
export class FavListComponent {
  protected readonly favorites = inject(FavoritesService);
  protected readonly catalog = inject(CatalogService);
  protected readonly currency = inject(CurrencyService);
  private readonly cart = inject(CartService);
  private readonly ui = inject(UiService);

  protected readonly added = signal<string | null>(null);
  protected readonly leaving = signal<string[]>([]);

  /* primero se parte el corazón, luego la fila se va y recién se quita */
  protected remove(slug: string): void {
    if (this.leaving().includes(slug)) return;
    this.leaving.update((list) => [...list, slug]);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      this.favorites.toggle(slug);
      this.leaving.update((list) => list.filter((item) => item !== slug));
    }, reduce ? 0 : 1200);
  }
  private addedTimer?: ReturnType<typeof setTimeout>;

  protected add(product: Product): void {
    this.cart.add(product.slug, product.variants[0].id, 1);
    this.added.set(product.slug);
    clearTimeout(this.addedTimer);
    this.addedTimer = setTimeout(() => this.added.set(null), 1500);
  }

  protected close(): void {
    this.ui.favOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.close();
  }
}
