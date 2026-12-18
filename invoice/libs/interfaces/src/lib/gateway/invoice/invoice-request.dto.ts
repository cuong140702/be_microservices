import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';

export const ClientRequestSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  address: z.string().min(1),
});

export const ItemRequestSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number(),
  unitPrice: z.number(),
  vatRate: z.number(),
  total: z.number(),
  name: z.string().min(1),
});

export const CreateInvoiceRequestSchema = z.object({
  client: ClientRequestSchema,
  items: z.array(ItemRequestSchema).min(1),
});

export const UpdateInvoiceRequestSchema = z.object({
  client: ClientRequestSchema.optional(),
  items: z.array(ItemRequestSchema).min(1).optional(),
});

class ClientRequestDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  address: string;
}

class ItemRequestDto {
  @ApiProperty()
  productId: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty()
  unitPrice: number;

  @ApiProperty()
  vatRate: number;

  @ApiProperty()
  total: number;

  @ApiProperty()
  name: string;
}

export class CreateInvoiceRequestDto {
  @ApiProperty({ type: ClientRequestDto })
  client: ClientRequestDto;

  @ApiProperty({ type: [ItemRequestDto] })
  items: ItemRequestDto[];
}

export class UpdateInvoiceRequestDto {
  @ApiProperty({ type: ClientRequestDto, required: false })
  client?: ClientRequestDto;

  @ApiProperty({ type: [ItemRequestDto], required: false })
  items?: ItemRequestDto[];
}
