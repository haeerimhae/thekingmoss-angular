import { Injectable, computed, signal } from '@angular/core';
import { CATEGORIES, PRODUCTS } from '../data/products.data';
import { Category, Product } from './models';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  readonly products = signal<Product[]>(PRODUCTS);
  readonly categories = signal<Category[]>(CATEGORIES);

  readonly categoriesWithCount = computed(() =>
    this.categories().map((category) => ({
      ...category,
      count: this.products().filter((product) => product.category === category.slug).length,
    })),
  );

  readonly onSale = computed(() => this.products().filter((product) => product.onSale));

  bySlug(slug: string): Product | undefined {
    return this.products().find((product) => product.slug === slug);
  }

  category(slug: string): Category | undefined {
    return this.categories().find((category) => category.slug === slug);
  }

  search(term: string): Product[] {
    const query = normalize(term);
    if (!query) return [];
    return this.products().filter((product) =>
      normalize(`${product.name} ${product.summary} ${this.category(product.category)?.name ?? ''}`).includes(query));
  }

  minPrice(product: Product): number {
    return Math.min(...product.variants.map((variant) => variant.price));
  }

  maxPrice(product: Product): number {
    return Math.max(...product.variants.map((variant) => variant.price));
  }
}

export function normalize(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}
