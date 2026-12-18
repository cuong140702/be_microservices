import { INVOICE_STATUS } from '@common/constants/enum/invoice.enum';
import { CreateInvoiceRequestDto, UpdateInvoiceRequestDto } from '../../gateway/invoice';

export type CreateInvoiceTcpRequest = CreateInvoiceRequestDto;

export type UpdateInvoiceTcpRequest = {
  id: string;
  data: UpdateInvoiceRequestDto;
};

export type GetInvoicesQueryTcpRequest = {
  status?: INVOICE_STATUS;
  search?: string;
};

export type SendInvoiceTcpReq = {
  invoiceId: string;
  userId: string;
};
