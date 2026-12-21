import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { UiService } from './core/ui.service';
import { whatsappUrl } from './core/whatsapp';
import { AccountModalComponent } from './layout/account-modal.component';
import { SiteFooterComponent } from './layout/site-footer.component';
import { SiteHeaderComponent } from './layout/site-header.component';
import { SearchOverlayComponent } from './layout/search-overlay.component';
import { WelcomeComponent } from './layout/welcome.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, SiteHeaderComponent, SiteFooterComponent, SearchOverlayComponent, AccountModalComponent, WelcomeComponent],
  template: `
    <app-site-header />
    <main id="contenido"><router-outlet /></main>
    <app-site-footer />

    @if (ui.searchOpen()) { <app-search-overlay /> }
    @if (ui.accountOpen()) { <app-account-modal /> }
    @if (ui.welcomeName() !== null) { <app-welcome /> }

    <a class="wsp" [href]="wsp" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">
      <i class="fa-brands fa-whatsapp"></i>
    </a>

    @if (ui.toast(); as toast) {
      <div class="toast" role="status">
        <i class="fa-solid fa-circle-check"></i>
        <span>{{ toast.text }}</span>
        @if (toast.link) { <a [routerLink]="toast.link" (click)="ui.toast.set(null)">Ver carrito</a> }
      </div>
    }
  `,
  styles: [`
    .wsp {
      position: fixed; right: 22px; bottom: 22px; z-index: 40;
      display: grid; place-items: center; width: 58px; height: 58px; border-radius: 50%;
      background: #25D366; color: #fff; font-size: 30px; text-decoration: none;
      box-shadow: 0 14px 28px -12px rgba(0, 0, 0, .45);
      transition: transform .25s var(--ease);
    }
    .wsp:hover { transform: translateY(-3px) scale(1.04); }
    .toast {
      position: fixed; left: 50%; bottom: 26px; z-index: 90; transform: translateX(-50%);
      display: flex; align-items: center; gap: 12px; padding: 14px 20px;
      max-width: calc(100% - 32px);
      background: var(--forest-deep); color: var(--paper); border-radius: 999px;
      box-shadow: 0 20px 40px -16px rgba(0, 0, 0, .5);
      animation: toast-in .35s var(--ease);
    }
    .toast i { color: var(--sphagnum); }
    .toast a { color: var(--sphagnum-soft); font-weight: 700; white-space: nowrap; }
    @keyframes toast-in { from { opacity: 0; transform: translate(-50%, 14px); } }
    @media (max-width: 640px) { .wsp { width: 52px; height: 52px; font-size: 27px; right: 16px; bottom: 16px; } .toast { bottom: 84px; } }
  `],
})
export class AppComponent {
  protected readonly ui = inject(UiService);
  protected readonly wsp = whatsappUrl('Hola The King Moss, quiero hacer una consulta 🌿');
}
