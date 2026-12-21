import { Injectable, computed, signal } from '@angular/core';
import { Customer, Order } from './models';
import { readStore, writeStore } from './storage';

/* cuenta guardada en este navegador hasta conectar la API de Miguel */
@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly accounts = signal<Customer[]>(readStore<Customer[]>('tkm.accounts', []));
  readonly user = signal<Customer | null>(readStore<Customer | null>('tkm.user', null));
  readonly orders = signal<Order[]>(readStore<Order[]>('tkm.orders', []));
  readonly isLogged = computed(() => this.user() !== null);

  register(customer: Customer): string | null {
    const email = customer.email.trim().toLowerCase();
    if (this.accounts().some((account) => account.email === email)) return 'Ese correo ya tiene una cuenta. Inicia sesión.';
    const account = { ...customer, email };
    this.accounts.update((list) => [...list, account]);
    writeStore('tkm.accounts', this.accounts());
    this.setUser(account);
    return null;
  }

  login(email: string): string | null {
    const account = this.accounts().find((item) => item.email === email.trim().toLowerCase());
    if (!account) return 'No encontramos una cuenta con ese correo en este navegador.';
    this.setUser(account);
    return null;
  }

  /* edita los datos de la cuenta abierta (el correo no puede repetirse) */
  update(changes: Customer): string | null {
    const current = this.user();
    if (!current) return 'Inicia sesión para editar tus datos.';
    const email = changes.email.trim().toLowerCase();
    if (email !== current.email && this.accounts().some((account) => account.email === email)) {
      return 'Ese correo ya lo usa otra cuenta.';
    }
    const updated: Customer = { name: changes.name.trim().replace(/\s+/g, ' '), email, phone: changes.phone.trim() };
    this.accounts.update((list) => list.map((account) => (account.email === current.email ? updated : account)));
    writeStore('tkm.accounts', this.accounts());
    this.setUser(updated);
    return null;
  }

  logout(): void {
    this.setUser(null);
  }

  saveOrder(order: Order): void {
    this.orders.update((list) => [order, ...list]);
    writeStore('tkm.orders', this.orders());
  }

  private setUser(user: Customer | null): void {
    this.user.set(user);
    writeStore('tkm.user', user);
  }
}
