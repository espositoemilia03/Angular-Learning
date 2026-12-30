import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Algoritmo di Luhn: controlla che il numero di carta sia formalmente valido. */
export function passesLuhn(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

export function cardNumberValidator(control: AbstractControl): ValidationErrors | null {
  const digits = String(control.value ?? '').replace(/\s/g, '');
  if (!digits) return null; // ci pensa Validators.required
  if (!/^\d{13,19}$/.test(digits) || !passesLuhn(digits)) return { cardNumber: true };
  return null;
}

/** Formato MM/YY, mese 01-12, non scaduta (valida fino alla fine del mese indicato). */
export function expiryValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '');
  if (!value) return null;

  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return { expiry: true };

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return { expiry: true };

  const now = new Date();
  const expired = year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1);
  return expired ? { expired: true } : null;
}
