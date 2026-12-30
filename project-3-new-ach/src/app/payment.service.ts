import { Injectable } from '@angular/core';
import { AchAccountType } from './checkout/ach-validators';

export type PaymentDetails =
  | { type: 'card'; number: string; expiry: string; cvc: string }
  | { type: 'ach'; routingNumber: string; accountNumber: string; accountType: AchAccountType };

export interface PaymentRequest {
  amount: number;
  currency: 'USD';
  customer: { name: string; email: string };
  payment: PaymentDetails;
}

export interface PaymentResult {
  orderId: string;
}

/**
 * Pagamento SIMULATO: nessun dato esce dal browser.
 *
 * Per un pagamento reale sostituisci il corpo di `pay()` con la chiamata al tuo
 * backend / gateway (es. Authorize.net, Stripe, NMI: addebito ACH / eCheck),
 * così i dati di carta e conto bancario non passano mai dal tuo codice.
 *
 * Dati di test che simulano un rifiuto:
 *  - carta: 4000 0000 0000 0002
 *  - ACH:   021000021/1111111111
 */
@Injectable({ providedIn: 'root' })
export class PaymentService {
  async pay(request: PaymentRequest): Promise<PaymentResult> {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const { payment } = request;

    if (payment.type === 'card' && payment.number.replace(/\s/g, '') === '4000000000000002') {
      throw new Error('Your card was declined. Please try a different payment method.');
    }

    if (
      payment.type === 'ach' &&
      payment.routingNumber === '021000021' &&
      payment.accountNumber === '1111111111'
    ) {
      throw new Error('Your bank rejected this ACH debit. Try another account or pay by card.');
    }

    return { orderId: 'ORD-' + Date.now().toString(36).toUpperCase() };
  }
}
