import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { whatsappUrl } from '../../core/whatsapp';
import { ADDRESS, EMAIL, MAP_EMBED, PHONE_DISPLAY } from '../../data/site.data';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="page-head">
      <img src="img/andes.webp" alt="">
      <div class="wrap">
        <p class="eyebrow">Contacto</p>
        <h1>Conversemos sobre tu pedido</h1>
        <p>Te respondemos por WhatsApp o correo. Si compras por volumen o para exportación, cuéntanos cantidad y destino.</p>
      </div>
    </section>

    <section class="wrap body">
      <div class="info">
        <a class="card" href="tel:+51983929015"><i class="fa-solid fa-phone"></i><span><small>Llámanos</small><b>{{ phone }}</b></span></a>
        <a class="card" [href]="'mailto:' + email"><i class="fa-regular fa-envelope"></i><span><small>Escríbenos</small><b>{{ email }}</b></span></a>
        <div class="card"><i class="fa-solid fa-location-dot"></i><span><small>Estamos en</small><b>{{ address }}</b></span></div>
        <iframe class="map" [src]="map" title="Mapa de Río Negro, Satipo" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
      </div>

      <form class="form" [formGroup]="form" (ngSubmit)="send()" novalidate>
        <h2>Envíanos un mensaje</h2>
        <div class="field">
          <label for="ct-name">Nombre</label>
          <input id="ct-name" class="input" formControlName="name" autocomplete="name">
        </div>
        <div class="field">
          <label for="ct-email">Correo electrónico</label>
          <input id="ct-email" class="input" type="email" formControlName="email" autocomplete="email">
        </div>
        <div class="field">
          <label for="ct-subject">Asunto</label>
          <select id="ct-subject" class="input" formControlName="subject">
            @for (option of subjects; track option) { <option [value]="option">{{ option }}</option> }
          </select>
        </div>
        <div class="field">
          <label for="ct-msg">Mensaje</label>
          <textarea id="ct-msg" class="input" formControlName="message" placeholder="¿En qué te ayudamos?"></textarea>
        </div>
        @if (error()) { <p class="err">{{ error() }}</p> }
        @if (sent()) { <p class="ok"><i class="fa-solid fa-circle-check"></i> Abrimos WhatsApp con tu mensaje. ¡Solo envíalo!</p> }
        <button class="btn btn-primary btn-block" type="submit"><i class="fa-brands fa-whatsapp"></i> Enviar por WhatsApp</button>
      </form>
    </section>
  `,
  styles: [`
    .body { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; padding-block: 48px 96px; align-items: start; }
    .info { display: grid; gap: 12px; }
    .card { display: flex; align-items: center; gap: 16px; padding: 18px 20px; background: #fff; border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); text-decoration: none; }
    .card i { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; background: var(--lichen); color: var(--moss); font-size: 1.1rem; flex: none; }
    .card small { display: block; color: var(--muted); font-size: .8rem; }
    .card b { font-weight: 700; word-break: break-word; }
    .map { width: 100%; height: 280px; border: 0; border-radius: var(--radius); box-shadow: var(--shadow); background: var(--paper-2); }
    .form { display: grid; gap: 16px; padding: 30px; background: #fff; border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); }
    .form h2 { font-size: 2rem; }
    .ok { display: flex; gap: 8px; align-items: center; color: var(--moss-ink); font-weight: 600; }
    @media (max-width: 860px) { .body { grid-template-columns: 1fr; } .form { padding: 22px 18px; } }
  `],
})
export class ContactComponent {
  protected readonly phone = PHONE_DISPLAY;
  protected readonly email = EMAIL;
  protected readonly address = ADDRESS;
  protected readonly map = inject(DomSanitizer).bypassSecurityTrustResourceUrl(MAP_EMBED);
  protected readonly subjects = ['Consulta de productos', 'Pedido por volumen', 'Exportación', 'Estado de mi pedido', 'Otro'];
  protected readonly sent = signal(false);
  protected readonly error = signal('');

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    subject: [this.subjects[0]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  protected send(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Completa tu nombre, un correo válido y un mensaje de al menos 10 letras.');
      return;
    }
    const { name, email, subject, message } = this.form.getRawValue();
    this.error.set('');
    window.open(whatsappUrl(`Hola, soy ${name} (${email}).\n${subject}: ${message}`), '_blank', 'noopener');
    this.sent.set(true);
  }
}
