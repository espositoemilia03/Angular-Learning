import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CartService } from '../cart.service';
import { PaymentService } from '../payment.service';
import { Checkout } from './checkout';
import { passesLuhn } from './card-validators';
import { abaChecksumOk, achValidator, normalizeAch, parseAch } from './ach-validators';
import { FormControl } from '@angular/forms';

const product = { id: 1, name: 'Keyboard', category: 'Tech', price: 10, inStock: true, icon: '⌨️' } as const;

describe('Card validation', () => {
  it('accepts valid and rejects invalid card numbers', () => {
    expect(passesLuhn('4242424242424242')).toBe(true);
    expect(passesLuhn('4242424242424241')).toBe(false);
  });
});

describe('ACH validation', () => {
  const check = (value: string) => achValidator(new FormControl(value));

  it('accepts a valid RoutingNumber/AccountNumber', () => {
    expect(check('022000046/1234567890')).toBeNull();
    expect(check('021000021/1234')).toBeNull();
    expect(check('021000021/12345678901234567')).toBeNull();
  });

  it('ignores spaces and stray symbols', () => {
    expect(check(' 022 000 046 / 1234-567890 ')).toBeNull();
  });

  it('rejects a routing number with a wrong ABA checksum', () => {
    expect(abaChecksumOk('022000046')).toBe(true);
    expect(abaChecksumOk('022000047')).toBe(false);
    expect(check('022000047/1234567890')).toEqual({ achRouting: true });
  });

  it('rejects a routing number that is not 9 digits', () => {
    expect(check('02200004/1234567890')).toEqual({ achRouting: true });
    expect(check('0220000466/1234567890')).toEqual({ achRouting: true });
  });

  it('rejects an account number that is too short or too long', () => {
    expect(check('022000046/123')).toEqual({ achAccount: true });
    expect(check('022000046/123456789012345678')).toEqual({ achAccount: true });
  });

  it('rejects input without the slash separator', () => {
    expect(check('0220000461234567890')).toEqual({ achFormat: true });
    expect(check('022000046/')).toEqual({ achFormat: true });
    expect(check('/1234567890')).toEqual({ achFormat: true });
  });

  it('normalizes and parses input', () => {
    expect(normalizeAch(' 022-000 046 / 12 34//56 ')).toBe('022000046/123456');
    expect(parseAch('022000046/1234567890')).toEqual({
      routingNumber: '022000046',
      accountNumber: '1234567890',
    });
  });
});

describe('Checkout', () => {
  let cart: CartService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Checkout],
      providers: [provideRouter([])],
    }).compileComponents();
    cart = TestBed.inject(CartService);
  });

  const details = { name: 'Mario Rossi', email: 'mario@example.com' };

  it('shows an empty-cart message when there is nothing to pay', async () => {
    const fixture = TestBed.createComponent(Checkout);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('order is empty');
  });

  it('does not pay when the form is invalid', async () => {
    cart.add(product);
    const pay = vi.spyOn(TestBed.inject(PaymentService), 'pay');
    const fixture = TestBed.createComponent(Checkout);
    await fixture.componentInstance['submit']();
    expect(pay).not.toHaveBeenCalled();
    expect(cart.totalItems()).toBe(1);
  });

  it('clears the cart after a successful card payment', async () => {
    cart.add(product);
    const pay = vi.spyOn(TestBed.inject(PaymentService), 'pay').mockResolvedValue({ orderId: 'ORD-TEST' });
    const component = TestBed.createComponent(Checkout).componentInstance as any;
    component.form.patchValue({
      ...details,
      cardNumber: '4242 4242 4242 4242',
      expiry: '12/99',
      cvc: '123',
    });
    await component.submit();
    expect(pay.mock.calls[0][0].payment).toMatchObject({ type: 'card' });
    expect(cart.totalItems()).toBe(0);
    expect(component.status()).toBe('success');
    expect(component.orderId()).toBe('ORD-TEST');
    expect(component.receiptNote()).toContain('4242');
  });

  it('pays by ACH once the account and the authorization are provided', async () => {
    cart.add(product);
    const pay = vi.spyOn(TestBed.inject(PaymentService), 'pay').mockResolvedValue({ orderId: 'ORD-ACH' });
    const component = TestBed.createComponent(Checkout).componentInstance as any;
    component.selectMethod('ach');

    component.form.patchValue({ ...details, ach: '022000046/1234567890', accountType: 'savings' });
    await component.submit();
    expect(pay).not.toHaveBeenCalled(); // manca l'autorizzazione

    component.form.patchValue({ mandate: true });
    await component.submit();
    expect(pay.mock.calls[0][0].currency).toBe('USD');
    expect(pay.mock.calls[0][0].payment).toEqual({
      type: 'ach',
      routingNumber: '022000046',
      accountNumber: '1234567890',
      accountType: 'savings',
    });
    expect(cart.totalItems()).toBe(0);
    expect(component.status()).toBe('success');
    expect(component.receiptNote()).toContain('7890');
  });

  it('does not offer the IBAN method any more', () => {
    const fixture = TestBed.createComponent(Checkout);
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('IBAN');
  });

  it('ignores the fields of the other method and clears them when switching', () => {
    const component = TestBed.createComponent(Checkout).componentInstance as any;
    component.form.patchValue({ ...details, cardNumber: '4242 4242 4242 4242' });

    component.selectMethod('ach');
    expect(component.form.controls.cardNumber.disabled).toBe(true);
    expect(component.form.controls.cardNumber.value).toBe('');
    expect(component.form.controls.ach.enabled).toBe(true);
    expect(component.form.controls.accountType.value).toBe('checking');

    component.selectMethod('card');
    expect(component.form.controls.ach.disabled).toBe(true);
    expect(component.form.controls.cardNumber.enabled).toBe(true);
  });

  it('shows an error and keeps the cart when the bank rejects the debit', async () => {
    cart.add(product);
    const component = TestBed.createComponent(Checkout).componentInstance as any;
    component.selectMethod('ach');
    component.form.patchValue({ ...details, ach: '021000021/1111111111', mandate: true });
    await component.submit();
    expect(component.status()).toBe('idle');
    expect(component.errorMessage()).toContain('rejected');
    expect(cart.totalItems()).toBe(1);
  });
});
