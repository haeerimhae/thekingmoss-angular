import { AfterViewInit, Component, ElementRef, HostListener, ViewChild, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CatalogService } from '../core/catalog.service';
import { CurrencyService } from '../core/currency.service';
import { UiService } from '../core/ui.service';

@Component({
  selector: 'app-search-overlay',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="overlay" role="dialog" aria-modal="true" aria-label="Buscar productos">
      <div class="bg" (click)="close()"></div>
      <div class="box">
        <form class="bar" (submit)="submit($event)" role="search">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input #input type="search" placeholder="Busca musgo vivo, bloques, sustratos…" [value]="term()"
                 (input)="term.set($any($event.target).value)" aria-label="Buscar">
          <button type="button" class="x" aria-label="Cerrar" (click)="close()"><i class="fa-solid fa-xmark"></i></button>
        </form>

        @if (term().trim()) {
          @if (results().length) {
            <ul class="results">
              @for (product of results(); track product.slug) {
                <li>
                  <a [routerLink]="['/productos', product.slug]" (click)="close()">
                    <img [src]="product.image" alt="" width="56" height="56">
                    <span><b>{{ product.name }}</b><small>{{ catalog.category(product.category)?.name }}</small></span>
                    <em>Desde {{ currency.format(catalog.minPrice(product)) }}</em>
                  </a>
                </li>
              }
            </ul>
          } @else {
            <p class="none">No encontramos “{{ term() }}”. Prueba con otra palabra o <a routerLink="/contacto" (click)="close()">escríbenos</a>.</p>
          }
        } @else {
          <div class="hints">
            <span>Prueba con:</span>
            @for (hint of hints; track hint) { <button type="button" class="chip" (click)="term.set(hint)">{{ hint }}</button> }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .overlay { position: fixed; inset: 0; z-index: 80; display: grid; align-items: start; justify-items: center; padding: 90px 16px 16px; }
    .bg { position: absolute; inset: 0; background: rgba(30, 53, 35, .7); backdrop-filter: blur(6px); animation: fade .25s ease; }
    .box { position: relative; width: min(720px, 100%); background: var(--paper); border-radius: 17px; padding: 14px; box-shadow: 0 30px 80px -30px #000; animation: pop .3s var(--ease); }
    .bar { display: flex; align-items: center; gap: 12px; padding: 0 8px 0 18px; background: #fff; border-radius: 11px; border: 1.5px solid var(--line); }
    .bar i { color: var(--moss); }
    .bar input { flex: 1; min-height: 56px; border: 0; outline: none; background: none; font-size: 17px; }
    .x { width: 42px; height: 42px; border: 0; border-radius: 8px; background: var(--paper-2); }
    .results { list-style: none; padding: 8px 0 0; margin: 0; display: grid; gap: 4px; max-height: 60dvh; overflow-y: auto; }
    .results a { display: grid; grid-template-columns: 56px 1fr auto; align-items: center; gap: 14px; padding: 10px; border-radius: 10px; text-decoration: none; }
    .results a:hover { background: var(--cream); }
    .results img { width: 56px; height: 56px; object-fit: cover; border-radius: 8px; }
    .results b { display: block; font-weight: 700; }
    .results small { color: var(--muted); }
    .results em { font-style: normal; font-weight: 700; color: var(--trap); white-space: nowrap; }
    .none { padding: 22px 12px 10px; color: var(--muted); }
    .hints { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 16px 6px 6px; color: var(--muted); font-size: .9rem; }
    @keyframes fade { from { opacity: 0; } }
    @keyframes pop { from { opacity: 0; transform: translateY(-10px); } }
    @media (max-width: 520px) { .results a { grid-template-columns: 48px 1fr; } .results em { grid-column: 2; } .results img { width: 48px; height: 48px; } }
  `],
})
export class SearchOverlayComponent implements AfterViewInit {
  protected readonly catalog = inject(CatalogService);
  protected readonly currency = inject(CurrencyService);
  private readonly ui = inject(UiService);
  private readonly router = inject(Router);
  @ViewChild('input') private input?: ElementRef<HTMLInputElement>;

  protected readonly term = signal('');
  protected readonly results = computed(() => this.catalog.search(this.term()).slice(0, 6));
  protected readonly hints = ['Musgo vivo', 'Bloque', 'Sphagnum'];

  ngAfterViewInit(): void {
    this.ui.lockScroll(true);
    this.input?.nativeElement.focus();
  }

  @HostListener('document:keydown.escape')
  protected close(): void {
    this.ui.searchOpen.set(false);
    this.ui.lockScroll(false);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const q = this.term().trim();
    this.close();
    void this.router.navigate(['/productos'], { queryParams: q ? { q } : {} });
  }
}
