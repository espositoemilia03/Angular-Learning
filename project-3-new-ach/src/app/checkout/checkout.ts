import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../cart.service';
import { PaymentDetails, PaymentService } from '../payment.service';
import { cardNumberValidator, expiryValidator } from './card-validators';
import { AchAccountType, achValidator, normalizeAch, parseAch } from './ach-validators';

type CheckoutStatus = 'idle' | 'processing' | 'success';
export type PaymentMethod = 'card' | 'ach';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout {
  protected readonly cart = inject(CartService);
  private readonly payment = inject(PaymentService);

  protected readonly status = signal<CheckoutStatus>('idle');
  protected readonly method = signal<PaymentMethod>('card');
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly orderId = signal('');
  protected readonly paidTotal = signal(0);
  protected readonly customerEmail = signal('');
  protected readonly receiptNote = signal('');

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    // Pagamento con carta
    cardNumber: ['', [Validators.required, cardNumberValidator]],
    expiry: ['', [Validators.required, expiryValidator]],
    cvc: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
    // Pagamento ACH / eCheck (campo unico "RoutingNumber/AccountNumber")
    ach: ['', [Validators.required, achValidator]],
    accountType: ['checking' as AchAccountType, [Validators.required]],
    mandate: [false, [Validators.requiredTrue]],
  });

  constructor() {
    this.applyMethodControls('card');
  }

  selectMethod(method: PaymentMethod) {
    if (this.status() === 'processing' || method === this.method()) return;
    this.method.set(method);
    this.errorMessage.set(null);
    this.applyMethodControls(method);
  }

  // Solo i campi del metodo scelto restano attivi: gli altri vengono svuotati e
  // disabilitati, così non bloccano la validazione e non conservano dati.
  private applyMethodControls(method: PaymentMethod) {
    const { cardNumber, expiry, cvc, ach, accountType, mandate } = this.form.controls;
    const card: AbstractControl[] = [cardNumber, expiry, cvc];
    const bank: AbstractControl[] = [ach, accountType, mandate];
    const [active, inactive] = method === 'card' ? [card, bank] : [bank, card];

    inactive.forEach((control) => {
      control.reset();
      control.disable();
    });
    // reset() svuota anche il tipo di conto: lo riportiamo al valore predefinito.
    accountType.setValue('checking');
    active.forEach((control) => control.enable());
  }

  // Formatta mentre si scrive: "4242 4242 4242 4242"
  onCardNumberInput(event: Event) {
    const digits = (event.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 19);
    this.form.controls.cardNumber.setValue(digits.replace(/(\d{4})(?=\d)/g, '$1 '));
  }

  // Formatta mentre si scrive: "12/28"
  onExpiryInput(event: Event) {
    const digits = (event.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 4);
    this.form.controls.expiry.setValue(
      digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits,
    );
  }

  onCvcInput(event: Event) {
    const digits = (event.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 4);
    this.form.controls.cvc.setValue(digits);
  }

  // Tiene solo cifre e "/": "022000046/1234567890" (max 9 + "/" + 17 cifre)
  onAchInput(event: Event) {
    const clean = normalizeAch((event.target as HTMLInputElement).value);
    const [routing, account] = clean.split('/');
    const limited =
      clean.includes('/') ? `${routing.slice(0, 9)}/${account.slice(0, 17)}` : routing.slice(0, 9);
    this.form.controls.ach.setValue(limited);
  }

  async submit() {
    if (this.status() === 'processing') return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, email, cardNumber, expiry, cvc, ach, accountType } = this.form.getRawValue();
    const total = this.cart.totalPrice();
    const method = this.method();

    const { routingNumber, accountNumber } = parseAch(ach);

    const details: PaymentDetails =
      method === 'card'
        ? { type: 'card', number: cardNumber, expiry, cvc }
        : { type: 'ach', routingNumber, accountNumber, accountType };

    // Dal ricevuta mostriamo solo le ultime 4 cifre, mai il numero completo.
    const last4 = (method === 'card' ? cardNumber.replace(/\s/g, '') : accountNumber).slice(-4);
    const note =
      method === 'card'
        ? `Paid with the card ending in ${last4}.`
        : `The amount will be debited via ACH from the ${accountType} account ending in ${last4}. ACH payments usually settle within 1–3 business days.`;

    this.errorMessage.set(null);
    this.status.set('processing');

    try {
      const result = await this.payment.pay({
        amount: total,
        currency: 'USD',
        customer: { name, email },
        payment: details,
      });

      this.orderId.set(result.orderId);
      this.paidTotal.set(total);
      this.customerEmail.set(email);
      this.receiptNote.set(note);
      this.cart.clear();
      this.form.reset(); // non teniamo i dati di pagamento in memoria
      this.status.set('success');
    } catch (err) {
      this.errorMessage.set(
        err instanceof Error ? err.message : 'Something went wrong. Please try again.',
      );
      this.status.set('idle');
    }
  }
}
