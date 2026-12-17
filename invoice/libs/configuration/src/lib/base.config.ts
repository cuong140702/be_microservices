import { Logger } from '@nestjs/common';
import { z } from 'zod';

export function validateWithZod<T extends z.ZodType>(schema: T, value: unknown, name: string): void {
  const result = schema.safeParse(value);
  if (!result.success) {
    Logger.error(result.error.issues, name);
    throw new Error(`Configuration "${name}" is invalid`);
  }
}

const BaseConfigurationSchema = z.object({
  NODE_ENV: z.string().min(1),
  IS_DEV: z.boolean(),
  GLOBAL_PREFIX: z.string().min(1),
});

export class BaseConfiguration {
  NODE_ENV: string;
  IS_DEV: boolean;
  GLOBAL_PREFIX: string;

  constructor() {
    this.NODE_ENV = process.env['NODE_ENV'] || 'development';
    this.IS_DEV = this.NODE_ENV === 'development';
    this.GLOBAL_PREFIX = process.env['GLOBAL_PREFIX'] || 'api/v1';
  }

  validate(): void {
    validateWithZod(BaseConfigurationSchema, this, BaseConfiguration.name);

    for (const value of Object.values(this)) {
      if (value && typeof value === 'object' && 'validate' in value && typeof value.validate === 'function') {
        value.validate();
      }
    }
  }
}
