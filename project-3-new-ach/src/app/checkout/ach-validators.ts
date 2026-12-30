import { AbstractControl, ValidationErrors } from '@angular/forms';

export type AchAccountType = 'checking' | 'savings';

/**
 * Pulisce il campo unico "RoutingNumber/AccountNumber":
 * tiene solo cifre e un unico "/", senza spazi né altri simboli.
 * "022 000 046 / 1234-567890" → "022000046/1234567890"
 */
export function normalizeAch(value: unknown): string {
  const cleaned = String(value ?? '').replace(/[^\d/]/g, '');
  const slash = cleaned.indexOf('/');
  if (slash === -1) return cleaned;
  return cleaned.slice(0, slash + 1) + cleaned.slice(slash + 1).replace(/\//g, '');
}

/** Separa "RoutingNumber/AccountNumber" nelle due parti (già ripulite). */
export function parseAch(value: unknown): { routingNumber: string; accountNumber: string } {
  const [routingNumber = '', accountNumber = ''] = normalizeAch(value).split('/');
  return { routingNumber, accountNumber };
}

/**
 * Checksum ABA del routing number (9 cifre):
 * 3·(d1+d4+d7) + 7·(d2+d5+d8) + (d3+d6+d9) deve essere multiplo di 10.
 */
export function abaChecksumOk(routing: string): boolean {
  if (!/^\d{9}$/.test(routing)) return false;
  const d = [...routing].map(Number);
  const sum =
    3 * (d[0] + d[3] + d[6]) +
    7 * (d[1] + d[4] + d[7]) +
    (d[2] + d[5] + d[8]);
  return sum % 10 === 0;
}

/**
 * Valida il formato "RoutingNumber/AccountNumber":
 *  - routing number di 9 cifre con checksum ABA valido
 *  - account number di 4–17 cifre
 */
export function achValidator(control: AbstractControl): ValidationErrors | null {
  const value = normalizeAch(control.value);
  if (!value) return null; // ci pensa Validators.required

  if (!/^\d+\/\d+$/.test(value)) return { achFormat: true };

  const { routingNumber, accountNumber } = parseAch(value);
  if (routingNumber.length !== 9 || !abaChecksumOk(routingNumber)) return { achRouting: true };
  if (accountNumber.length < 4 || accountNumber.length > 17) return { achAccount: true };
  return null;
}
