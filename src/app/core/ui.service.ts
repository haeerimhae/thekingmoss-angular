import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UiService {
  readonly searchOpen = signal(false);
  readonly accountOpen = signal(false);
  readonly menuOpen = signal(false);
  readonly cartOpen = signal(false);
  readonly favOpen = signal(false);
  readonly welcomeName = signal<string | null>(null);
  readonly toast = signal<{ text: string; link?: string } | null>(null);
  private toastTimer?: ReturnType<typeof setTimeout>;

  notify(text: string, link?: string): void {
    this.toast.set({ text, link });
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.set(null), 3200);
  }

  lockScroll(locked: boolean): void {
    if (typeof document !== 'undefined') document.body.style.overflow = locked ? 'hidden' : '';
  }
}
