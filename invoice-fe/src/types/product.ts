export interface Product {
  id: number;
  name: string;
  description?: string;
  sku: string;
  unit: string;
  price: number;
  vatRate: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  sku: string;
  unit: string;
  price: number;
  vatRate: number;
}

export type UpdateProductRequest = Partial<CreateProductRequest>;
