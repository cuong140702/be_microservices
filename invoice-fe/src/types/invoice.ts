export type InvoiceStatus = 'created' | 'sent' | 'paid';

export interface InvoiceClient {
  name: string;
  email: string;
  address: string;
}

export interface InvoiceItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
  total: number;
}

export interface CreateInvoiceRequest {
  client: InvoiceClient;
  items: InvoiceItem[];
}

export interface Invoice {
  id: string;
  client: InvoiceClient;
  totalAmount: number;
  vatAmount: number;
  status: InvoiceStatus;
  items: InvoiceItem[];
  supervisorId?: string;
  fileUrl?: string;
  createdAt: string;
  updatedAt: string;
}
