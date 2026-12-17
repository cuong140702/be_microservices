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
