import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';

export const CreateProductRequestSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  sku: z.string().min(1),
  unit: z.string().min(1),
  price: z.number(),
  vatRate: z.number(),
});

export const UpdateProductRequestSchema = CreateProductRequestSchema.partial();

export class CreateProductRequestDto {
  @ApiProperty()
  name: string;

  @ApiProperty({ required: false })
  description?: string;

  @ApiProperty()
  sku: string;

  @ApiProperty()
  unit: string;

  @ApiProperty()
  price: number;

  @ApiProperty()
  vatRate: number;
}

export class UpdateProductRequestDto {
  @ApiProperty({ required: false })
  name?: string;

  @ApiProperty({ required: false })
  description?: string;

  @ApiProperty({ required: false })
  sku?: string;

  @ApiProperty({ required: false })
  unit?: string;

  @ApiProperty({ required: false })
  price?: number;

  @ApiProperty({ required: false })
  vatRate?: number;
}
