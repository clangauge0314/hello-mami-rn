export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  isActive: boolean;
  createdAt: any;
}

export type SortOption = 'price-asc' | 'price-desc' | 'date-desc' | 'date-asc';

