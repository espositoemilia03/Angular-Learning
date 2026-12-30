export interface Product {
  id: number;
  name: string;
  category: 'Tech' | 'Books' | 'Lifestyle';
  price: number;
  inStock: boolean;
  icon: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
