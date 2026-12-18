import { TCP_SERVICES } from '@common/configuration/tcp.config';
import { ResponseDto } from '@common/interfaces/gateway/response.interface';
import { TcpClient } from '@common/interfaces/tcp/common/tcp-client.interface';
import { Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CreateProductRequestDto,
  CreateProductRequestSchema,
  ProductResponseDto,
  UpdateProductRequestDto,
  UpdateProductRequestSchema,
} from '@common/interfaces/gateway/product';
import { ProcessId } from '@common/decorators/processId.decorator';
import { CreateProductTcpRequest, ProductTcpResponse, UpdateProductTcpRequest } from '@common/interfaces/tcp/product';
import { TCP_REQUEST_MESSAGE } from '@common/constants/enum/tcp-request-message.enum';
import { map } from 'rxjs';
import { Authorization } from '@common/decorators/authorizer.decorator';
import { Permissions } from '@common/decorators/permission.decorator';
import { PERMISSION } from '@common/constants/enum/role.enum';

@ApiTags('Product')
@Controller('product')
export class ProductController {
  constructor(@Inject(TCP_SERVICES.PRODUCT_SERVICE) private readonly productClient: TcpClient) {}

  @Post()
  @ApiOkResponse({ type: ResponseDto<ProductResponseDto> })
  @ApiOperation({ summary: 'Create a new product' })
  create(@Body({ schema: CreateProductRequestSchema }) body: CreateProductRequestDto, @ProcessId() processId: string) {
    return this.productClient
      .send<ProductTcpResponse, CreateProductTcpRequest>(TCP_REQUEST_MESSAGE.PRODUCT.CREATE, {
        data: body,
        processId,
      })
      .pipe(map((data) => new ResponseDto(data)));
  }

  @Get()
  @ApiOkResponse({ type: ResponseDto<ProductResponseDto[]> })
  @ApiOperation({ summary: 'Get list products' })
  getList(@ProcessId() processId: string) {
    return this.productClient
      .send<ProductTcpResponse[]>(TCP_REQUEST_MESSAGE.PRODUCT.GET_LIST, { processId })
      .pipe(map((data) => new ResponseDto(data)));
  }

  @Get(':id')
  @ApiOkResponse({ type: ResponseDto<ProductResponseDto> })
  @ApiOperation({ summary: 'Get product by id' })
  getById(@Param('id', ParseIntPipe) id: number, @ProcessId() processId: string) {
    return this.productClient
      .send<ProductTcpResponse, number>(TCP_REQUEST_MESSAGE.PRODUCT.GET_BY_ID, { data: id, processId })
      .pipe(map((data) => new ResponseDto(data)));
  }

  @Patch(':id')
  @ApiOkResponse({ type: ResponseDto<ProductResponseDto> })
  @ApiOperation({ summary: 'Update product by id' })
  @Authorization({ secured: true })
  @Permissions([PERMISSION.PRODUCT_UPDATE])
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body({ schema: UpdateProductRequestSchema }) body: UpdateProductRequestDto,
    @ProcessId() processId: string,
  ) {
    return this.productClient
      .send<ProductTcpResponse, UpdateProductTcpRequest>(TCP_REQUEST_MESSAGE.PRODUCT.UPDATE_BY_ID, {
        data: { id, data: body },
        processId,
      })
      .pipe(map((data) => new ResponseDto(data)));
  }

  @Delete(':id')
  @ApiOkResponse({ type: ResponseDto<string> })
  @ApiOperation({ summary: 'Delete product by id' })
  @Authorization({ secured: true })
  @Permissions([PERMISSION.PRODUCT_DELETE])
  delete(@Param('id', ParseIntPipe) id: number, @ProcessId() processId: string) {
    return this.productClient
      .send<string, number>(TCP_REQUEST_MESSAGE.PRODUCT.DELETE_BY_ID, { data: id, processId })
      .pipe(map((data) => new ResponseDto(data)));
  }
}
