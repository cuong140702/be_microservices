import { z } from 'zod';
import { validateWithZod } from './base.config';

const LogiConfigurationSchema = z.object({
  HOST: z.string().min(1),
  ENABLE_LOKI_PUSH: z.boolean(),
});

export class LogiConfiguration {
  HOST: string;
  ENABLE_LOKI_PUSH: boolean;

  constructor() {
    this.HOST = process.env['LOKI_HOST'] || 'http://localhost:3100';
    this.ENABLE_LOKI_PUSH = process.env['ENABLE_LOKI_PUSH'] === 'true' || false;
  }

  validate(): void {
    validateWithZod(LogiConfigurationSchema, this, LogiConfiguration.name);
  }
}
