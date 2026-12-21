import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { readStore, writeStore } from '../core/storage';

@Component({
  selector: 'app-newsletter',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="news" aria-labelledby="news-title">
      <div class="wrap in">
        <img src="img/banda-verde.webp" alt="" loading="lazy">
        <div>
          <p class="eyebrow">Nuestras noticias</p>
          <h2 id="news-title">Recibe novedades, cuidados y descuentos</h2>
        </div>
        @if (done()) {
          <p class="ok"><i class="fa-solid fa-circle-check"></i> ¡Listo! Te avisaremos de nuevas cosechas y ofertas.</p>
        } @else {
          <form (submit)="subscribe($event)" novalidate>
            <label class="sr-only" for="news-email">Correo electrónico</label>
            <input id="news-email" class="input" type="email" placeholder="tucorreo@ejemplo.com" [formControl]="email" autocomplete="email">
            <button class="btn btn-pink" type="submit">Suscribirme</button>
            @if (error()) { <p class="err">{{ error() }}</p> }
          </form>
        }
      </div>
    </section>
  `,
  styles: [`
    /* cuadro verde olivo sobre fondo blanco, botón rosado ✿ */
    .news { padding: 0 0 clamp(56px, 8vw, 96px); background: #fff; }
    .in {
      position: relative; isolation: isolate; overflow: hidden;
      display: grid; grid-template-columns: 1.1fr 1fr; gap: 40px; align-items: center;
      padding: clamp(32px, 5vw, 56px); border-radius: clamp(20px, 2.8vw, 34px);
      background: var(--moss); color: #fff;
    }
    img { position: absolute; right: -6%; top: -30%; width: 42%; aspect-ratio: 1; object-fit: cover; border-radius: 50%; opacity: .25; z-index: -1; }
    .eyebrow { display: inline-flex; padding: 6px 14px; border-radius: 999px; background: #fff; color: var(--forest); }
    .eyebrow::before { background: var(--trap); }
    h2 { font-size: clamp(1.9rem, 3.6vw, 2.8rem); margin-top: 14px; color: #fff; }
    form { display: flex; flex-wrap: wrap; gap: 10px; }
    form .input { flex: 1 1 240px; border-color: transparent; color: var(--ink); border-radius: 999px; padding-inline: 22px; }
    .err { width: 100%; justify-self: start; padding: 6px 14px; border-radius: 999px; background: #fff; color: var(--trap-dark); font-weight: 600; }
    .ok { display: flex; gap: 10px; align-items: center; font-size: 1.2rem; font-weight: 700; }
    .ok i { color: #fff; }
    @media (max-width: 800px) { .in { grid-template-columns: 1fr; gap: 24px; } form .btn { width: 100%; } img { width: 70%; top: -20%; } }
  `],
})
export class NewsletterComponent {
  protected readonly email = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] });
  protected readonly done = signal(false);
  protected readonly error = signal('');

  protected subscribe(event: Event): void {
    event.preventDefault();
    if (this.email.invalid) {
      this.email.markAsTouched();
      this.error.set('Escribe un correo válido, por ejemplo tucorreo@gmail.com');
      return;
    }
    const list = readStore<string[]>('tkm.newsletter', []);
    writeStore('tkm.newsletter', [...new Set([...list, this.email.value.trim().toLowerCase()])]);
    this.done.set(true);
  }
}
