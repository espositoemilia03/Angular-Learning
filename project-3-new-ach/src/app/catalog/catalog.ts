import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../cart.service';
import { Product } from '../models';

@Component({
  selector: 'app-catalog',
  imports: [FormsModule, RouterLink],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css',
})
export class Catalog {
  protected readonly cart = inject(CartService);

  searchQuery = '';
  selectedCategory = 'All';

  categories = ['All', 'Tech', 'Books', 'Lifestyle'];

  products: Product[] = [
    { id: 1, name: 'Mechanical Keyboard', category: 'Tech', price: 89.99, inStock: true, icon: '⌨️' },
    { id: 2, name: 'Wireless Ergonomic Mouse', category: 'Tech', price: 49.5, inStock: true, icon: '🖱️' },
    { id: 3, name: 'Clean Code Handbook', category: 'Books', price: 32.0, inStock: true, icon: '📘' },
    { id: 4, name: 'Noise-Cancelling Headphones', category: 'Tech', price: 199.0, inStock: false, icon: '🎧' },
    { id: 5, name: 'Stainless Steel Water Bottle', category: 'Lifestyle', price: 24.9, inStock: true, icon: '🍶' },
    { id: 6, name: 'TypeScript Deep Dive', category: 'Books', price: 29.99, inStock: true, icon: '📗' },
  ];

  get inStockCount(): number {
    return this.products.filter((product) => product.inStock).length;
  }

  // Filtra per categoria E parola chiave
  get filteredProducts(): Product[] {
    return this.products.filter((product) => {
      const matchesCategory =
        this.selectedCategory === 'All' || product.category === this.selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(this.searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }
}
