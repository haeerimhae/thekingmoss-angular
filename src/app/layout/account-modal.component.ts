import { AfterViewInit, Component, HostListener, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AccountService } from '../core/account.service';
import { UiService } from '../core/ui.service';

@Component({
  selector: 'app-account-modal',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="overlay" role="dialog" aria-modal="true" aria-labelledby="acc-title">
      <div class="bg" (click)="close()"></div>
      <div class="box">
        <button type="button" class="x" aria-label="Cerrar" (click)="close()"><i class="fa-solid fa-xmark"></i></button>

        @if (account.user(); as user) {
          <p class="eyebrow">Tu cuenta</p>
          <h2 id="acc-title">Hola, {{ user.name.split(' ')[0] }}</h2>
          <p class="sub">{{ user.email }} · {{ user.phone }}</p>
          <div class="actions">
            <a class="btn btn-moss btn-block" routerLink="/mi-cuenta" (click)="close()">Ver mis pedidos</a>
            <button type="button" class="btn btn-line btn-block" (click)="logout()">Cerrar sesión</button>
          </div>
        } @else {
          <p class="eyebrow">Acceder</p>
          <h2 id="acc-title">{{ tab() === 'login' ? 'Bienvenido de vuelta' : 'Crea tu cuenta' }}</h2>
          <div class="tabs" role="tablist">
            <button type="button" role="tab" class="chip" [class.on]="tab() === 'login'" [attr.aria-selected]="tab() === 'login'" (click)="setTab('login')">Iniciar sesión</button>
            <button type="button" role="tab" class="chip" [class.on]="tab() === 'register'" [attr.aria-selected]="tab() === 'register'" (click)="setTab('register')">Registrarme</button>
          </div>

          @if (tab() === 'login') {
            <form [formGroup]="loginForm" (ngSubmit)="login()" class="form" novalidate>
              <div class="field">
                <label for="acc-email">Correo electrónico</label>
                <input id="acc-email" class="input" type="email" formControlName="email" autocomplete="email" placeholder="tucorreo@ejemplo.com">
              </div>
              @if (error()) { <p class="err">{{ error() }}</p> }
              <button class="btn btn-primary btn-block" type="submit">Entrar</button>
            </form>
          } @else {
            <form [formGroup]="registerForm" (ngSubmit)="register()" class="form" novalidate>
              <div class="field">
                <label for="acc-name">Nombre y apellido</label>
                <input id="acc-name" class="input" formControlName="name" autocomplete="name">
              </div>
              <div class="field">
                <label for="acc-remail">Correo electrónico</label>
                <input id="acc-remail" class="input" type="email" formControlName="email" autocomplete="email">
              </div>
              <div class="field">
                <label for="acc-phone">Celular / WhatsApp</label>
                <input id="acc-phone" class="input" type="tel" inputmode="numeric" maxlength="9" formControlName="phone" autocomplete="tel" placeholder="9XX XXX XXX">
              </div>
              @if (error()) { <p class="err">{{ error() }}</p> }
              <button class="btn btn-primary btn-block" type="submit">Crear cuenta</button>
            </form>
          }
          <p class="note"><i class="fa-solid fa-circle-info"></i> Tu cuenta se guarda en este navegador para agilizar tus pedidos.</p>
        }
      </div>
    </div>
  `,
  styles: [`
    .overlay { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; padding: 16px; }
    .bg { position: absolute; inset: 0; background: rgba(30, 53, 35, .7); backdrop-filter: blur(6px); }
    .box {
      position: relative; width: min(440px, 100%); max-height: calc(100dvh - 32px); overflow-y: auto;
      background: var(--paper); border-radius: 18px; padding: 34px 30px 28px;
      box-shadow: 0 30px 80px -30px #000; animation: pop .3s var(--ease);
    }
    .x { position: absolute; top: 16px; right: 16px; width: 42px; height: 42px; border: 0; border-radius: 8px; background: var(--paper-2); }
    h2 { font-size: 2rem; margin: 10px 0 6px; }
    .sub { color: var(--muted); }
    .tabs { display: flex; gap: 8px; margin: 18px 0 20px; }
    .form { display: grid; gap: 16px; }
    .actions { display: grid; gap: 10px; margin-top: 22px; }
    .note { display: flex; gap: 8px; margin-top: 18px; font-size: .8rem; color: var(--muted); }
    .note i { color: var(--moss); margin-top: 3px; }
    @keyframes pop { from { opacity: 0; transform: translateY(12px) scale(.98); } }
  `],
})
export class AccountModalComponent implements AfterViewInit {
  protected readonly account = inject(AccountService);
  private readonly ui = inject(UiService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly tab = signal<'login' | 'register'>('login');
  protected readonly error = signal('');

  protected readonly loginForm = this.fb.group({ email: ['', [Validators.required, Validators.email]] });
  protected readonly registerForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^9\d{8}$/)]],
  });

  ngAfterViewInit(): void {
    this.ui.lockScroll(true);
  }

  protected setTab(tab: 'login' | 'register'): void {
    this.tab.set(tab);
    this.error.set('');
  }

  protected login(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.error.set('Escribe un correo válido.');
      return;
    }
    const message = this.account.login(this.loginForm.getRawValue().email);
    message ? this.error.set(message) : this.done('¡Hola de nuevo!');
  }

  protected register(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      this.error.set('Revisa tus datos: nombre, correo y un celular de 9 dígitos que empiece en 9.');
      return;
    }
    const message = this.account.register(this.registerForm.getRawValue());
    if (message) {
      this.error.set(message);
      return;
    }
    // primer nombre para la bienvenida con musgos ✿
    const first = this.registerForm.getRawValue().name.trim().split(/\s+/)[0] ?? '';
    this.close();
    this.ui.welcomeName.set(first);
  }

  protected logout(): void {
    this.account.logout();
    this.close();
    void this.router.navigateByUrl('/');
  }

  @HostListener('document:keydown.escape')
  protected close(): void {
    this.ui.accountOpen.set(false);
    this.ui.lockScroll(false);
  }

  private done(text: string): void {
    this.close();
    this.ui.notify(text);
  }
}
