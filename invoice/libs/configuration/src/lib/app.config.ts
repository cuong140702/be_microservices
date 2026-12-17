import { z } from 'zod';
import { validateWithZod } from './base.config';

const AppConfigurationSchema = z.object({
  PORT: z.number(),
});

export class AppConfiguration {
  PORT: number;

  constructor() {
    this.PORT = Number(process.env['PORT']) || 3300;
  }

  validate(): void {
    validateWithZod(AppConfigurationSchema, this, AppConfiguration.name);
  }
}
