import { Component, HostListener, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AccountService } from '../core/account.service';
import { CartService } from '../core/cart.service';
import { CurrencyService } from '../core/currency.service';
import { Currency } from '../core/models';
import { UiService } from '../core/ui.service';
import { NAV, PHONE_DISPLAY } from '../data/site.data';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.css',
})
export class SiteHeaderComponent {
  protected readonly ui = inject(UiService);
  protected readonly cart = inject(CartService);
  protected readonly account = inject(AccountService);
  protected readonly currency = inject(CurrencyService);
  protected readonly nav = NAV;
  protected readonly phone = PHONE_DISPLAY;
  protected readonly solid = signal(false);

  constructor() {
    inject(Router).events.subscribe((event) => {
      if (event instanceof NavigationEnd) this.toggleMenu(false);
    });
  }

  @HostListener('window:scroll')
  protected onScroll(): void {
    this.solid.set(window.scrollY > 40);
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
