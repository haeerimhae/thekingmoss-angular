import { Injectable, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

const KEY = 'tkm.volver';

/* recuerda la última página de la tienda para el botón "Volver" del carrito (｡•̀ᴗ-)✧ */
@Injectable({ providedIn: 'root' })
export class ShopReturnService {
  readonly url = signal<string>(this.read());
  readonly current = signal<string>('/');

  constructor() {
    inject(Router).events.subscribe((event) => {
      if (!(event instanceof NavigationEnd)) return;
      const url = event.urlAfterRedirects;
      this.current.set(url);
      if (url.startsWith('/productos')) {
        this.url.set(url);
        try { sessionStorage.setItem(KEY, url); } catch { /* sin almacenamiento */ }
      }
    });
  }

  /* guarda la url cuando los filtros cambian sin navegar */
  remember(url: string): void {
    this.url.set(url);
    this.current.set(url);
    try { sessionStorage.setItem(KEY, url); } catch { /* sin almacenamiento */ }
  }

  /* slug del producto si la última visita fue a su detalle */
  slug(): string | null {
    const match = this.url().match(/^\/productos\/([^/?#]+)/);
    return match ? decodeURIComponent(match[1]) : null;
  }

  private read(): string {
    try { return sessionStorage.getItem(KEY) || '/productos'; } catch { return '/productos'; }
  }
}
