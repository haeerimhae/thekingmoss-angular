import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyService } from '../core/currency.service';
import { Currency } from '../core/models';
import { ADDRESS, COMPANY, DEVELOPER_URL, EMAIL, NAV, PAYMENT_METHODS, PHONE_DISPLAY } from '../data/site.data';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="wrap grid">
        <div class="brand">
          <a class="logo" routerLink="/"><img src="img/logo.png" alt="" width="44" height="44"><span>The King <em>Moss</em></span></a>
          <p>Musgo Sphagnum cosechado a mano en los Andes de Junín. De nuestra tierra a tu puerta, con cuidado y a buen precio.</p>
          <ul class="contact">
            <li><i class="fa-solid fa-phone"></i><a href="tel:+51983929015">{{ phone }}</a></li>
            <li><i class="fa-regular fa-envelope"></i><a [href]="'mailto:' + email">{{ email }}</a></li>
            <li><i class="fa-solid fa-location-dot"></i>{{ address }}</li>
          </ul>
        </div>

        <nav aria-label="Menú del pie">
          <h3>Menú</h3>
          @for (item of nav; track item.path) { <a [routerLink]="item.path">{{ item.label }}</a> }
        </nav>

        <nav aria-label="Cuenta">
          <h3>Tu cuenta</h3>
          <a routerLink="/mi-cuenta">Iniciar sesión</a>
          <a routerLink="/mi-cuenta">Mi cuenta</a>
          <a routerLink="/carrito">Mi carrito</a>
          <a routerLink="/procesar-pedido">Procesar pedido</a>
        </nav>

        <nav aria-label="Ayuda">
          <h3>Ayuda</h3>
          <a routerLink="/legal/terminos-y-condiciones">Términos y condiciones</a>
          <a routerLink="/legal/centro-de-ayuda">Centro de ayuda</a>
          <a routerLink="/legal/privacidad">Seguridad y privacidad</a>
        </nav>
      </div>

      <div class="wrap bottom">
        <div class="pay" aria-label="Medios de pago">
          @for (method of payments; track method.id) { <img [src]="method.logo" [alt]="method.label" width="34" height="34" loading="lazy"> }
        </div>
        <span class="cur" role="group" aria-label="Moneda">
          <button type="button" [class.on]="currency.current() === 'PEN'" (click)="setCurrency('PEN')">S/ Sol</button>
          <button type="button" [class.on]="currency.current() === 'USD'" (click)="setCurrency('USD')">US$ Dólar</button>
        </span>
      </div>
      <div class="wrap legal">
        <span>© {{ year }} {{ company }}</span>
        <span>Desarrollado por <a [href]="developer" target="_blank" rel="noopener">migueltfd.com</a></span>
      </div>
    </footer>
  `,
  styles: [`
    .footer { background: var(--forest); color: rgba(246, 242, 231, .78); padding-top: 72px; }
    .grid { display: grid; grid-template-columns: 1.6fr repeat(3, 1fr); gap: 40px; padding-bottom: 48px; }
    .logo { display: inline-flex; align-items: center; gap: 12px; text-decoration: none; color: var(--paper); }
    .logo img { border-radius: 12px; background: #fff; padding: 3px; }
    .logo span { font: 700 1.5rem/1 var(--serif); letter-spacing: -.02em; color: #fff; }
    .logo em { font-style: normal; color: var(--sphagnum); }
    .brand p { margin: 18px 0 20px; max-width: 40ch; }
    .contact { list-style: none; padding: 0; display: grid; gap: 10px; }
    .contact li { display: flex; gap: 12px; align-items: baseline; }
    .contact i { color: var(--sphagnum); width: 16px; }
    .contact a, nav a { text-decoration: none; }
    nav { display: grid; align-content: start; gap: 10px; }
    nav h3 { font: 600 .78rem/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--sphagnum); margin-bottom: 6px; }
    nav a { width: fit-content; transition: color .2s; }
    a:hover { color: #fff; }
    .bottom { display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; padding: 22px 0; border-top: 1px solid rgba(246, 242, 231, .12); }
    .pay { display: flex; gap: 10px; flex-wrap: wrap; }
    .pay img { width: 34px; height: 34px; object-fit: contain; border-radius: 8px; background: #fff; padding: 3px; }
    .cur { display: inline-flex; padding: 3px; border-radius: 999px; background: rgba(246, 242, 231, .1); }
    .cur button { min-height: 34px; padding: 0 14px; border: 0; border-radius: 999px; background: none; font-size: .82rem; font-weight: 700; color: inherit; }
    .cur button.on { background: var(--paper); color: var(--forest); }
    .legal { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 18px 0 28px; font-size: .85rem; border-top: 1px solid rgba(246, 242, 231, .12); }
    .legal a { color: var(--sphagnum); }
    @media (max-width: 900px) { .grid { grid-template-columns: 1fr 1fr; } .brand { grid-column: 1 / -1; } }
    @media (max-width: 520px) { .grid { grid-template-columns: 1fr; gap: 32px; } .footer { padding-bottom: 72px; } }
  `],
})
export class SiteFooterComponent {
  protected readonly currency = inject(CurrencyService);
  protected readonly nav = NAV;
  protected readonly payments = PAYMENT_METHODS;
  protected readonly phone = PHONE_DISPLAY;
  protected readonly email = EMAIL;
  protected readonly address = ADDRESS;
  protected readonly company = COMPANY;
  protected readonly developer = DEVELOPER_URL;
  protected readonly year = new Date().getFullYear();

  protected setCurrency(value: Currency): void {
    this.currency.set(value);
  }
}
