import { Controller, UseInterceptors } from '@nestjs/common';
import { InvoiceService } from '../services/invoice.service';
import { MessagePattern } from '@nestjs/microservices';
import { TcpLoggingInterceptor } from '@common/interceptors/tcpLogging.interceptor';
import { Response } from '@common/interfaces/tcp/common/response.interface';
import { RequestParams } from '@common/decorators/request-param.decorator';
import { TCP_REQUEST_MESSAGE } from '@common/constants/enum/tcp-request-message.enum';
import {
  CreateInvoiceTcpRequest,
  GetInvoicesQueryTcpRequest,
  InvoiceTcpResponse,
  SendInvoiceTcpReq,
  UpdateInvoiceTcpRequest,
} from '@common/interfaces/tcp/invoice';
import { ProcessId } from '@common/decorators/processId.decorator';
import { HTTP_MESSAGE } from '@common/constants/enum/http-message.enum';
import { TcpServerTracingInterceptor } from '@common/interceptors/tracing-server.interceptor';

@Controller()
@UseInterceptors(TcpLoggingInterceptor, TcpServerTracingInterceptor)
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  @MessagePattern(TCP_REQUEST_MESSAGE.INVOICE.CREATE)
  async create(@RequestParams() params: CreateInvoiceTcpRequest): Promise<Response<InvoiceTcpResponse>> {
    const result = await this.invoiceService.create(params);

    return Response.success<InvoiceTcpResponse>(result);
  }

  @MessagePattern(TCP_REQUEST_MESSAGE.INVOICE.SEND)
  async sendById(
    @RequestParams() params: SendInvoiceTcpReq,
    @ProcessId() processID: string,
  ): Promise<Response<string>> {
    await this.invoiceService.sendById(params, processID);
    return Response.success<string>(HTTP_MESSAGE.OK);
  }

  @MessagePattern(TCP_REQUEST_MESSAGE.INVOICE.UPDATE_INVOICE_PAID)
  async updateInvoicePaid(@RequestParams() invoiceId: string): Promise<Response<string>> {
    await this.invoiceService.updateInvoicePaid(invoiceId);
    return Response.success<string>(HTTP_MESSAGE.UPDATED);
  }

  @MessagePattern(TCP_REQUEST_MESSAGE.INVOICE.GET_ALL)
  async getAll(@RequestParams() query?: GetInvoicesQueryTcpRequest) {
    const invoices = await this.invoiceService.getAll(query);
    return Response.success<InvoiceTcpResponse[]>(invoices);
  }

  @MessagePattern(TCP_REQUEST_MESSAGE.INVOICE.GET_BY_ID)
  async getInvoiceById(@RequestParams() invoiceId: string) {
    const invoice = await this.invoiceService.getById(invoiceId);
    return Response.success<InvoiceTcpResponse>(invoice);
  }

  @MessagePattern(TCP_REQUEST_MESSAGE.INVOICE.UPDATE_BY_ID)
  async updateById(@RequestParams() params: UpdateInvoiceTcpRequest) {
    const invoice = await this.invoiceService.updateById(params);
    return Response.success<InvoiceTcpResponse>(invoice);
  }

  @MessagePattern(TCP_REQUEST_MESSAGE.INVOICE.DELETE_BY_ID)
  async deleteById(@RequestParams() invoiceId: string) {
    await this.invoiceService.deleteById(invoiceId);
    return Response.success<string>(HTTP_MESSAGE.DELETED);
  }

  @MessagePattern(TCP_REQUEST_MESSAGE.INVOICE.GET_SAGAS)
  async getSagasByInvoiceId(@RequestParams() invoiceId: string) {
    const sagas = await this.invoiceService.getSagasByInvoiceId(invoiceId);
    return Response.success(sagas);
  }
}
