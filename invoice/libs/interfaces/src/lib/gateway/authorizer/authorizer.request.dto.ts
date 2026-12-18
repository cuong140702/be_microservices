import { ApiProperty } from '@nestjs/swagger';
import { z } from 'zod';

export const LoginRequestSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export class LoginRequestDto {
  @ApiProperty()
  username: string;

  @ApiProperty()
  password: string;
}

export const RefreshTokenRequestSchema = z.object({
  refreshToken: z.string().min(1),
});

export class RefreshTokenRequestDto {
  @ApiProperty()
  refreshToken: string;
}
