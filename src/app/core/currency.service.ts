import { Injectable, signal } from '@angular/core';
import { USD_RATE } from '../data/site.data';
import { Currency } from './models';
import { readStore, writeStore } from './storage';

@Injectable({ providedIn: 'root' })
export class CurrencyService {
  readonly current = signal<Currency>(readStore<Currency>('tkm.currency', 'PEN'));

  set(currency: Currency): void {
    this.current.set(currency);
    writeStore('tkm.currency', currency);
  }

  format(amountInSoles: number, currency = this.current()): string {
    const value = currency === 'USD' ? amountInSoles / USD_RATE : amountInSoles;
    const prefix = currency === 'USD' ? 'US$' : 'S/';
    return `${prefix} ${value.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}
