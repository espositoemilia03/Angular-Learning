import { Injectable, computed, signal } from '@angular/core';
import { CartItem, Product } from './models';

/** Stato del carrello condiviso tra catalogo, drawer e pagina di checkout. */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _items = signal<CartItem[]>([]);

  readonly items = this._items.asReadonly();

  readonly totalItems = computed(() =>
    this._items().reduce((total, item) => total + item.quantity, 0),
  );

  /** Totale calcolato in centesimi per evitare errori di arrotondamento sui float. */
  readonly totalPrice = computed(
    () =>
      this._items().reduce(
        (total, item) => total + Math.round(item.product.price * 100) * item.quantity,
        0,
      ) / 100,
  );

  add(product: Product): void {
    if (!product.inStock) return;

    this._items.update((items) =>
      items.some((item) => item.product.id === product.id)
        ? items.map((item) =>
            item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
          )
        : [...items, { product, quantity: 1 }],
    );
  }

  remove(productId: number): void {
    this._items.update((items) =>
      items
        .map((item) =>
          item.product.id === productId ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  clear(): void {
    this._items.set([]);
  }
}
