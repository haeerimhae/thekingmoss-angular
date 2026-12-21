import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AccountService } from '../../core/account.service';
import { CurrencyService } from '../../core/currency.service';
import { UiService } from '../../core/ui.service';
import { PAYMENT_METHODS } from '../../data/site.data';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [RouterLink, DatePipe, ReactiveFormsModule],
  template: `
    <section class="page-head page-head--short">
      <img src="img/banda-verde.webp" alt="">
      <div class="wrap">
        <p class="eyebrow">Mi cuenta</p>
        <h1>{{ account.user() ? 'Hola, ' + account.user()!.name.split(' ')[0] : 'Inicia sesión' }}</h1>
      </div>
    </section>

    <section class="wrap body">
      @if (account.user(); as user) {
        <div class="grid">
          <aside class="profile">
            <span class="avatar">{{ user.name.charAt(0).toUpperCase() }}</span>
            @if (!editing()) {
              <b>{{ user.name }}</b>
              <span>{{ user.email }}</span>
              <span>{{ user.phone }}</span>
              <button type="button" class="edit" aria-label="Editar mis datos" title="Editar mis datos" (click)="startEdit()">
                <i class="fa-solid fa-pen"></i>
              </button>
              @if (saved()) { <p class="saved" role="status"><i class="fa-solid fa-circle-check"></i> Datos actualizados</p> }
              <button type="button" class="btn btn-line btn-block" (click)="account.logout()">Cerrar sesión</button>
            } @else {
              <form class="edit-form" [formGroup]="form" (ngSubmit)="save()" novalidate>
                <p class="edit-title"><i class="fa-solid fa-pen"></i> Editar mis datos</p>
                <label class="field">
                  <span>Nombre y apellido</span>
                  <input class="input" formControlName="name" autocomplete="name">
                </label>
                <label class="field">
                  <span>Correo electrónico</span>
                  <input class="input" type="email" formControlName="email" autocomplete="email">
                </label>
                <label class="field">
                  <span>Celular / WhatsApp</span>
                  <input class="input" type="tel" inputmode="numeric" formControlName="phone" autocomplete="tel" placeholder="9XX XXX XXX">
                </label>
                @if (error()) { <p class="err" role="alert">{{ error() }}</p> }
                <button class="btn btn-primary btn-block" type="submit">Guardar cambios</button>
                <button class="btn btn-line btn-block" type="button" (click)="editing.set(false)">Cancelar</button>
              </form>
            }
          </aside>
          <div>
            <h2>Mis pedidos</h2>
            @for (order of account.orders(); track order.code) {
              <article class="order">
                <header>
                  <b>{{ order.code }}</b>
                  <span>{{ order.createdAt | date: 'd MMM y, h:mm a' }}</span>
                  <span class="tag tag-soft">Enviado por WhatsApp</span>
                </header>
                <ul>
                  @for (item of order.items; track $index) { <li>{{ item.name }} ({{ item.variant }}) × {{ item.quantity }}</li> }
                </ul>
                <footer>
                  <span>{{ payLabel(order.payment) }} · {{ order.department }}</span>
                  <b>{{ currency.format(order.total, 'PEN') }}</b>
                </footer>
              </article>
            } @empty {
              <div class="empty">
                <i class="fa-solid fa-receipt"></i>
                <h2>Aún no tienes pedidos</h2>
                <a class="btn btn-primary" routerLink="/productos">Empezar a comprar</a>
              </div>
            }
          </div>
        </div>
      } @else {
        <div class="empty">
          <i class="fa-regular fa-user"></i>
          <h2>Accede para ver tus pedidos</h2>
          <p>Crea tu cuenta en segundos y completa tus próximos pedidos más rápido.</p>
          <button type="button" class="btn btn-primary" (click)="ui.accountOpen.set(true)">Iniciar sesión o registrarme</button>
        </div>
      }
    </section>
  `,
  styles: [`
    .page-head--short { padding-bottom: 44px; }
    .body { padding-block: 40px 96px; }
    .grid { display: grid; grid-template-columns: 300px 1fr; gap: 32px; align-items: start; }
    .profile { display: grid; gap: 4px; justify-items: center; text-align: center; padding: 28px; background: #fff; border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); }
    .profile span { color: var(--muted); font-size: .9rem; word-break: break-word; }
    .profile b { font: 600 1.4rem var(--serif); margin-top: 8px; }
    .profile .btn { margin-top: 16px; }
    .edit {
      display: grid; place-items: center; width: 44px; height: 44px; margin-top: 10px; border-radius: 50%;
      border: 1.5px solid var(--forest); background: #fff; color: var(--forest); font-size: .95rem;
      transition: background .2s, color .2s, transform .15s;
    }
    .edit:hover { background: var(--forest); color: #fff; transform: rotate(-12deg); }
    .edit:active { transform: scale(.92); }
    .saved { display: flex; align-items: center; gap: 6px; margin-top: 8px; font-size: .85rem; font-weight: 700; color: var(--moss-ink); animation: fade-in .3s var(--ease); }
    .edit-form { display: grid; gap: 12px; width: 100%; margin-top: 12px; text-align: left; animation: fade-in .3s var(--ease); }
    .edit-form .btn { margin-top: 0; }
    .edit-title { display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 700; color: var(--forest); }
    .edit-form .field span { color: var(--ink); font-size: .85rem; font-weight: 600; }
    @keyframes fade-in { from { opacity: 0; transform: translateY(6px); } }
    .avatar { display: grid; place-items: center; width: 72px; height: 72px; border-radius: 50%; background: var(--forest); color: var(--sphagnum) !important; font: 600 2rem var(--serif) !important; }
    h2 { font-size: 2rem; margin-bottom: 16px; }
    .order { padding: 20px 22px; background: #fff; border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); margin-bottom: 12px; }
    .order header, .order footer { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .order header span:not(.tag) { color: var(--muted); font-size: .88rem; }
    .order header .tag { margin-left: auto; }
    .order ul { margin: 12px 0; padding-left: 18px; color: var(--muted); }
    .order footer { justify-content: space-between; padding-top: 12px; border-top: 1px dashed var(--line); font-size: .9rem; }
    .order footer b { font: 600 1.3rem var(--serif); color: var(--trap); }
    @media (max-width: 800px) { .grid { grid-template-columns: 1fr; } }
  `],
})
export class AccountComponent {
  protected readonly account = inject(AccountService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly editing = signal(false);
  protected readonly saved = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^9\d{8}$/)]],
  });
  private savedTimer?: ReturnType<typeof setTimeout>;

  /* abre el formulario con los datos actuales ✎ */
  protected startEdit(): void {
    const user = this.account.user();
    if (!user) return;
    this.form.reset({ name: user.name, email: user.email, phone: user.phone });
    this.error.set('');
    this.editing.set(true);
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Revisa tus datos: nombre, correo y un celular de 9 dígitos que empiece en 9.');
      return;
    }
    const message = this.account.update(this.form.getRawValue());
    if (message) {
      this.error.set(message);
      return;
    }
    this.editing.set(false);
    this.saved.set(true);
    clearTimeout(this.savedTimer);
    this.savedTimer = setTimeout(() => this.saved.set(false), 2600);
  }
  protected readonly currency = inject(CurrencyService);
  protected readonly ui = inject(UiService);

  protected payLabel(id: string): string {
    return PAYMENT_METHODS.find((method) => method.id === id)?.label ?? id;
  }
}
