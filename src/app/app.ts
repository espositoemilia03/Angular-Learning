import { Component } from '@angular/core';
    import { FormsModule } from '@angular/forms';
    
    // Product model
    export interface Product {
      id: number;
      name: string;
      category: 'Tech' | 'Books' | 'Lifestyle';
      price: number;
      inStock: boolean;
      icon: string;
    }
    
    // Cart Item model
    export interface CartItem {
      product: Product;
      quantity: number;
    }
    
    @Component({
      selector: 'app-root',
      imports: [FormsModule],
      templateUrl: './app.html',
      styleUrl: './app.css'
    })
    export class App {
      shopTitle = 'Tech & Goods Store';
      searchQuery = '';
      selectedCategory: string = 'All';
      isCartOpen = false;
      orderCompleted = false;
    
      // Available categories for filtering
      categories = ['All', 'Tech', 'Books', 'Lifestyle'];
    
      // Product Catalog
      products: Product[] = [
        { id: 1, name: 'Mechanical Keyboard', category: 'Tech', price: 89.99,
  inStock: true, icon: '⌨️' },
        { id: 2, name: 'Wireless Ergonomic Mouse', category: 'Tech', price: 49.50,
  inStock: true, icon: '🖱️' },
        { id: 3, name: 'Clean Code Handbook', category: 'Books', price: 32.00,
  inStock: true, icon: '📘' },
        { id: 4, name: 'Noise-Cancelling Headphones', category: 'Tech', price: 
  199.00, inStock: false, icon: '🎧' },
        { id: 5, name: 'Stainless Steel Water Bottle', category: 'Lifestyle',
  price: 24.90, inStock: true, icon: '🍶' },
        { id: 6, name: 'TypeScript Deep Dive', category: 'Books', price: 29.99,
  inStock: true, icon: '📗' }
      ];
    
      // Shopping cart array
      cart: CartItem[] = [];
    
      // Filter products by category AND search keyword
      get filteredProducts(): Product[] {
        return this.products.filter(product => {
          const matchesCategory = this.selectedCategory === 'All' || product.
  category === this.selectedCategory;
          const matchesSearch = product.name.toLowerCase().includes(this.
  searchQuery.toLowerCase());
          return matchesCategory && matchesSearch;
        });
      }
    
      // Add product to cart (or increase quantity if already present)
      addToCart(product: Product) {
        if (!product.inStock) return;
    
        const existingItem = this.cart.find(item => item.product.id === product.
  id);
        if (existingItem) {
          existingItem.quantity++;
        } else {
          this.cart.push({ product, quantity: 1 });
        }
      }
    
      // Remove one item from cart (or decrement)
      removeFromCart(productId: number) {
        const existingIndex = this.cart.findIndex(item => item.product.id ===
  productId);
        if (existingIndex > -1) {
          if (this.cart[existingIndex].quantity > 1) {
            this.cart[existingIndex].quantity--;
          } else {
            this.cart.splice(existingIndex, 1);
          }
        }
      }
    
      // Total items in cart
      get totalCartItems(): number {
        return this.cart.reduce((total, item) => total + item.quantity, 0);
      }
    
      // Total price of items in cart
      get totalCartPrice(): number {
        return this.cart.reduce((total, item) => total + (item.product.price *
  item.quantity), 0);
      }
    
      // Toggle cart drawer visibility
      toggleCart() {
        this.isCartOpen = !this.isCartOpen;
        this.orderCompleted = false;
      }
    
      // Checkout process simulation
      checkout() {
        if (this.cart.length === 0) return;
        this.cart = [];
        this.orderCompleted = true;
      }
    }
