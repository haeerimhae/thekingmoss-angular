import { Injectable, computed, inject, signal } from '@angular/core';
import { CatalogService } from './catalog.service';
import { CartItem, CartLine } from './models';
import { readStore, writeStore } from './storage';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly catalog = inject(CatalogService);
  private readonly lines = signal<CartLine[]>(readStore<CartLine[]>('tkm.cart', []));

  readonly items = computed<CartItem[]>(() =>
    this.lines().flatMap((line) => {
      const product = this.catalog.bySlug(line.productSlug);
      const variant = product?.variants.find((item) => item.id === line.variantId);
      return product && variant ? [{ ...line, product, variant, total: variant.price * line.quantity }] : [];
    }));

  readonly count = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly subtotal = computed(() => this.items().reduce((sum, item) => sum + item.total, 0));

  add(productSlug: string, variantId: string, quantity = 1): void {
    this.update((lines) => {
      const found = lines.find((line) => line.productSlug === productSlug && line.variantId === variantId);
      return found
        ? lines.map((line) => (line === found ? { ...line, quantity: line.quantity + quantity } : line))
        : [...lines, { productSlug, variantId, quantity }];
    });
  }

  setQuantity(variantId: string, quantity: number): void {
    if (quantity < 1) return this.remove(variantId);
    this.update((lines) => lines.map((line) => (line.variantId === variantId ? { ...line, quantity } : line)));
  }

  remove(variantId: string): void {
    this.update((lines) => lines.filter((line) => line.variantId !== variantId));
  }

  clear(): void {
    this.update(() => []);
  }

  private update(change: (lines: CartLine[]) => CartLine[]): void {
    this.lines.update(change);
    writeStore('tkm.cart', this.lines());
  }
}
