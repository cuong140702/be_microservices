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

export interface UpdateInvoiceRequest {
  client?: InvoiceClient;
  items?: InvoiceItem[];
}

export interface InvoiceQueryParams {
  status?: InvoiceStatus;
  search?: string;
}

export interface Invoice {
  id: string;
  _id?: string;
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

export interface SagaStepRecord {
  stepName: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'COMPENSATING' | 'COMPENSATED' | string;
  startedAt?: string;
  completedAt?: string;
  error?: string;
}

export interface SagaInstance {
  _id: string;
  id?: string;
  sagaType: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'COMPENSATING' | 'COMPENSATED' | string;
  currentStep: number;
  steps: SagaStepRecord[];
  error?: string;
  createdAt: string;
  updatedAt: string;
}
