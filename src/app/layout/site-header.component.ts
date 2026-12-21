import { Component, ElementRef, HostListener, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AccountService } from '../core/account.service';
import { CartService } from '../core/cart.service';
import { CatalogService } from '../core/catalog.service';
import { ShopReturnService } from '../core/shop-return.service';
import { MiniCartComponent } from './mini-cart.component';
import { FavListComponent } from './fav-list.component';
import { FavoritesService } from '../core/favorites.service';
import { CurrencyService } from '../core/currency.service';
import { Currency } from '../core/models';
import { UiService } from '../core/ui.service';
import { NAV, PHONE_DISPLAY } from '../data/site.data';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MiniCartComponent, FavListComponent],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.css',
})
export class SiteHeaderComponent {
  protected readonly ui = inject(UiService);
  protected readonly cart = inject(CartService);
  protected readonly favorites = inject(FavoritesService);
  protected readonly account = inject(AccountService);
  protected readonly currency = inject(CurrencyService);
  protected readonly nav = NAV;
  protected readonly phone = PHONE_DISPLAY;
  protected readonly solid = signal(false);
  private readonly shop = inject(ShopReturnService);
  private readonly catalog = inject(CatalogService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly onCart = computed(() => this.shop.current().startsWith('/carrito'));

  /* vuelve al producto que miraba o al catálogo con sus filtros */
  protected get back(): { path: string; query: Record<string, string> } {
    const [path, search = ''] = this.shop.url().split('?');
    const query: Record<string, string> = {};
    for (const pair of search.split('&').filter(Boolean)) {
      const [key, value = ''] = pair.split('=');
      query[decodeURIComponent(key)] = decodeURIComponent(value.replace(/\+/g, ' '));
    }
    return { path, query };
  }

  protected backLabel(): string {
    const slug = this.shop.slug();
    const product = slug ? this.catalog.bySlug(slug) : undefined;
    return product ? `Volver a ${product.name}` : 'Volver a productos';
  }

  constructor() {
    inject(Router).events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.toggleMenu(false);
        this.ui.cartOpen.set(false);
        this.ui.favOpen.set(false);
      }
    });
  }

  @HostListener('window:scroll')
  protected onScroll(): void {
    this.solid.set(window.scrollY > 40);
  }

  @HostListener('document:pointerdown', ['$event'])
  protected onPointerDown(event: PointerEvent): void {
    const target = event.target as Node;
    const cartWrap = this.host.nativeElement.querySelector('.cart-wrap');
    const favWrap = this.host.nativeElement.querySelector('.fav-wrap');
    if (this.ui.cartOpen() && cartWrap && !cartWrap.contains(target)) this.ui.cartOpen.set(false);
    if (this.ui.favOpen() && favWrap && !favWrap.contains(target)) this.ui.favOpen.set(false);
  }

  protected toggleCart(): void {
    this.toggleMenu(false);
    this.ui.favOpen.set(false);
    this.ui.cartOpen.update((open) => !open);
  }

  protected toggleFav(): void {
    this.toggleMenu(false);
    this.ui.cartOpen.set(false);
    this.ui.favOpen.update((open) => !open);
  }

  protected toggleMenu(open = !this.ui.menuOpen()): void {
    this.ui.menuOpen.set(open);
    this.ui.lockScroll(open);
  }

  protected setCurrency(value: Currency): void {
    this.currency.set(value);
  }

  protected openSearch(): void {
    this.toggleMenu(false);
    this.ui.searchOpen.set(true);
  }

  protected openAccount(): void {
    this.toggleMenu(false);
    this.ui.accountOpen.set(true);
  }
}
