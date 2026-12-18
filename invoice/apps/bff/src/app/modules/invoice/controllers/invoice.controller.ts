import { Body, Controller, Delete, Get, Inject, Logger, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import {
  CreateInvoiceRequestDto,
  CreateInvoiceRequestSchema,
  InvoiceResponseDto,
  UpdateInvoiceRequestDto,
  UpdateInvoiceRequestSchema,
} from '@common/interfaces/gateway/invoice';
import { ResponseDto } from '@common/interfaces/gateway/response.interface';
import { TCP_SERVICES } from '@common/configuration/tcp.config';
import { TcpClient } from '@common/interfaces/tcp/common/tcp-client.interface';
import { TCP_REQUEST_MESSAGE } from '@common/constants/enum/tcp-request-message.enum';
import {
  CreateInvoiceTcpRequest,
  GetInvoicesQueryTcpRequest,
  InvoiceTcpResponse,
  SendInvoiceTcpReq,
  UpdateInvoiceTcpRequest,
} from '@common/interfaces/tcp/invoice';
import { ProcessId } from '@common/decorators/processId.decorator';
import { map } from 'rxjs';
import { Authorization } from '@common/decorators/authorizer.decorator';
import { UserData } from '@common/decorators/userData.decorator';
import { AuthorizedMetadata } from '@common/interfaces/tcp/authorizer';
import { Permissions } from '@common/decorators/permission.decorator';
import { PERMISSION } from '@common/constants/enum/role.enum';
import { INVOICE_STATUS } from '@common/constants/enum/invoice.enum';

@ApiTags('Invoice')
@Controller('invoice')
export class InvoiceController {
  constructor(@Inject(TCP_SERVICES.INVOICE_SERVICE) private readonly invoiceClient: TcpClient) {}

  @Get()
  @ApiOkResponse({ type: ResponseDto<InvoiceResponseDto[]> })
  @ApiOperation({ summary: 'Get all invoices with optional status & search filters' })
  @ApiQuery({ name: 'status', enum: INVOICE_STATUS, required: false })
  @ApiQuery({ name: 'search', type: String, required: false })
  @Authorization({ secured: true })
  @Permissions([PERMISSION.INVOICE_GET_ALL])
  getAll(
    @ProcessId() processId: string,
    @Query('status') status?: INVOICE_STATUS,
    @Query('search') search?: string,
  ) {
    return this.invoiceClient
      .send<InvoiceTcpResponse[], GetInvoicesQueryTcpRequest>(TCP_REQUEST_MESSAGE.INVOICE.GET_ALL, {
        data: { status, search },
        processId,
      })
      .pipe(map((data) => new ResponseDto(data)));
  }

  @Get(':id')
  @ApiOkResponse({ type: ResponseDto<InvoiceResponseDto> })
  @ApiOperation({ summary: 'Get invoice by id' })
  @Authorization({ secured: true })
  @Permissions([PERMISSION.INVOICE_GET_BY_ID])
  getById(@Param('id') id: string, @ProcessId() processId: string) {
    return this.invoiceClient
      .send<InvoiceTcpResponse, string>(TCP_REQUEST_MESSAGE.INVOICE.GET_BY_ID, {
        data: id,
        processId,
      })
      .pipe(map((data) => new ResponseDto(data)));
  }

  @Get(':id/sagas')
  @ApiOkResponse({ type: ResponseDto })
  @ApiOperation({ summary: 'Get saga execution history for an invoice' })
  @Authorization({ secured: true })
  @Permissions([PERMISSION.INVOICE_GET_BY_ID])
  getSagas(@Param('id') id: string, @ProcessId() processId: string) {
    return this.invoiceClient
      .send(TCP_REQUEST_MESSAGE.INVOICE.GET_SAGAS, {
        data: id,
        processId,
      })
      .pipe(map((data) => new ResponseDto(data)));
  }

  @Post()
  @ApiOkResponse({ type: ResponseDto<InvoiceResponseDto> })
  @ApiOperation({ summary: 'Create a new invoice' })
  @Authorization({ secured: true })
  @Permissions([PERMISSION.INVOICE_CREATE, PERMISSION.INVOICE_GET_BY_ID])
  create(
    @Body({ schema: CreateInvoiceRequestSchema }) body: CreateInvoiceRequestDto,
    @ProcessId() processId: string,
    @UserData() userData: AuthorizedMetadata,
  ) {
    Logger.debug('User data', userData);

    return this.invoiceClient
      .send<InvoiceTcpResponse, CreateInvoiceTcpRequest>(TCP_REQUEST_MESSAGE.INVOICE.CREATE, {
        data: body,
        processId,
      })
      .pipe(map((data) => new ResponseDto(data)));
  }

  @Patch(':id')
  @ApiOkResponse({ type: ResponseDto<InvoiceResponseDto> })
  @ApiOperation({ summary: 'Update invoice by id (only CREATED status)' })
  @Authorization({ secured: true })
  @Permissions([PERMISSION.INVOICE_UPDATE])
  update(
    @Param('id') id: string,
    @Body({ schema: UpdateInvoiceRequestSchema }) body: UpdateInvoiceRequestDto,
    @ProcessId() processId: string,
  ) {
    return this.invoiceClient
      .send<InvoiceTcpResponse, UpdateInvoiceTcpRequest>(TCP_REQUEST_MESSAGE.INVOICE.UPDATE_BY_ID, {
        data: { id, data: body },
        processId,
      })
      .pipe(map((data) => new ResponseDto(data)));
  }

  @Delete(':id')
  @ApiOkResponse({ type: ResponseDto<string> })
  @ApiOperation({ summary: 'Delete invoice by id (only CREATED status)' })
  @Authorization({ secured: true })
  @Permissions([PERMISSION.INVOICE_DELETE])
  delete(@Param('id') id: string, @ProcessId() processId: string) {
    return this.invoiceClient
      .send<string, string>(TCP_REQUEST_MESSAGE.INVOICE.DELETE_BY_ID, {
        data: id,
        processId,
      })
      .pipe(map((data) => new ResponseDto(data)));
  }

  @Post(':id/send')
  @ApiOkResponse({ type: ResponseDto<string> })
  @ApiOperation({
    summary: 'Send invoice by id',
  })
  @Authorization({ secured: true })
  @Permissions([PERMISSION.INVOICE_SEND])
  send(@Param('id') id: string, @ProcessId() processId: string, @UserData() userData: AuthorizedMetadata) {
    return this.invoiceClient
      .send<string, SendInvoiceTcpReq>(TCP_REQUEST_MESSAGE.INVOICE.SEND, {
        data: { invoiceId: id, userId: userData.userId },
        processId,
      })
      .pipe(map((data) => new ResponseDto(data)));
  }
}
