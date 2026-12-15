import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AccountService } from '../../core/account.service';
import { CartService } from '../../core/cart.service';
import { CurrencyService } from '../../core/currency.service';
import { Order, PaymentMethod } from '../../core/models';
import { whatsappUrl } from '../../core/whatsapp';
import { DEPARTMENTS, PAYMENT_METHODS } from '../../data/site.data';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent {
  protected readonly cart = inject(CartService);
  protected readonly currency = inject(CurrencyService);
  private readonly account = inject(AccountService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly departments = DEPARTMENTS;
  protected readonly payments = PAYMENT_METHODS;
  protected readonly sent = signal<Order | null>(null);
  protected readonly error = signal('');

  protected readonly form = this.fb.group({
    name: [this.account.user()?.name ?? '', [Validators.required, Validators.minLength(3)]],
    phone: [this.account.user()?.phone ?? '', [Validators.required, Validators.pattern(/^9\d{8}$/)]],
    email: [this.account.user()?.email ?? '', [Validators.required, Validators.email]],
    delivery: ['agencia' as 'agencia' | 'domicilio', Validators.required],
    department: ['', Validators.required],
    address: ['', [Validators.required, Validators.minLength(6)]],
    payment: ['' as PaymentMethod | '', Validators.required],
    notes: [''],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Completa los campos marcados y elige un método de pago.');
      return;
    }
    const value = this.form.getRawValue();
    const order: Order = {
      code: `TKM-${Date.now().toString(36).slice(-5).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      customer: { name: value.name.trim(), phone: value.phone, email: value.email.trim() },
      department: value.department,
      address: value.address.trim(),
      delivery: value.delivery,
      payment: value.payment as PaymentMethod,
      items: this.cart.items().map((item) => ({
        name: item.product.name, variant: item.variant.label, quantity: item.quantity, price: item.variant.price,
      })),
      total: this.cart.subtotal(),
      currency: 'PEN',
    };
    this.error.set('');
    this.account.saveOrder(order);
    window.open(whatsappUrl(this.message(order, value.notes)), '_blank', 'noopener');
    this.cart.clear();
    this.sent.set(order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected reopenWhatsapp(order: Order): void {
    window.open(whatsappUrl(this.message(order, '')), '_blank', 'noopener');
  }

  protected paymentLabel(id: string): string {
    return this.payments.find((method) => method.id === id)?.label ?? id;
  }

  private message(order: Order, notes: string): string {
    const lines = order.items.map((item) =>
      `• ${item.name} (${item.variant}) x${item.quantity} — ${this.currency.format(item.price * item.quantity, 'PEN')}`);
    return [
      `Hola The King Moss 🌿, quiero procesar mi pedido ${order.code}:`,
      ...lines,
      `Total: ${this.currency.format(order.total, 'PEN')} + envío`,
      '',
      `Nombre: ${order.customer.name}`,
      `Celular: ${order.customer.phone}`,
      `Correo: ${order.customer.email}`,
      `Envío: ${order.delivery === 'agencia' ? 'Recojo en agencia' : 'A domicilio'} · ${order.department} · ${order.address}`,
      `Pago: ${this.paymentLabel(order.payment)}`,
      notes.trim() ? `Notas: ${notes.trim()}` : '',
    ].filter((line, index, all) => line !== '' || all[index - 1] !== '').join('\n');
  }
}
