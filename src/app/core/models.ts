export type Currency = 'PEN' | 'USD';

export interface Category {
  slug: string;
  name: string;
  blurb: string;
  image: string;
  icon: string;
  tone: 'moss' | 'sage' | 'trap' | 'straw' | 'mist';
}

export interface Variant {
  id: string;
  label: string;
  price: number;
  size: string;
  weight: string;
  stock: number;
}

export interface Product {
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  image: string;
  gallery?: string[]; // fotos reales extra para la ficha del producto
  variants: Variant[];
  onSale?: boolean;
}

export interface CartLine {
  productSlug: string;
  variantId: string;
  quantity: number;
}

export interface CartItem extends CartLine {
  product: Product;
  variant: Variant;
  total: number;
}

export interface Customer {
  name: string;
  email: string;
  phone: string;
}

export type PaymentMethod = 'yape' | 'plin' | 'bcp' | 'bbva' | 'bn';

export interface Order {
  code: string;
  createdAt: string;
  customer: Customer;
  department: string;
  address: string;
  delivery: 'domicilio' | 'agencia';
  payment: PaymentMethod;
  items: { name: string; variant: string; quantity: number; price: number }[];
  total: number;
  currency: Currency;
}
