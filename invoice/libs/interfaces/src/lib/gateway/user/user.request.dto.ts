import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';

export const CreateUserRequestSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.email(),
  roles: z.array(z.string()),
  password: z.string().min(1),
});

export const UpdateUserRolesRequestSchema = z.object({
  roles: z.array(z.string().min(1)).min(1),
});

export class CreateUserRequestDto {
  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ type: [String] })
  roles: string[];

  @ApiProperty()
  password: string;
}

export class UpdateUserRolesRequestDto {
  @ApiProperty({ type: [String] })
  roles: string[];
}
