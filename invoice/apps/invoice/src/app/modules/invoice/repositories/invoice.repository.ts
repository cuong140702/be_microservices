import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Invoice, InvoiceModel, InvoiceModelName } from '@common/schemas/invoice.schema';
import { INVOICE_STATUS } from '@common/constants/enum/invoice.enum';

@Injectable()
export class InvoiceRepository {
  constructor(@InjectModel(InvoiceModelName) private readonly invoiceModel: InvoiceModel) {}

  create(data: Partial<Invoice>) {
    return this.invoiceModel.create({
      ...data,
      status: INVOICE_STATUS.CREATED,
    });
  }

  getAll(query?: { status?: INVOICE_STATUS; search?: string }) {
    const filter: Record<string, unknown> = {};
    if (query?.status) {
      filter.status = query.status;
    }
    if (query?.search?.trim()) {
      const regex = new RegExp(query.search.trim(), 'i');
      filter.$or = [{ 'client.name': regex }, { 'client.email': regex }];
    }
    return this.invoiceModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  getById(id: string) {
    return this.invoiceModel.findById(id);
  }

  updateById(id: string, data: Partial<Invoice>) {
    return this.invoiceModel.findByIdAndUpdate(id, data, { new: true });
  }

  deleteById(id: string) {
    return this.invoiceModel.findByIdAndDelete(id);
  }
}
