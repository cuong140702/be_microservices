import { z } from 'zod';
import { validateWithZod } from './base.config';

const StripeConfigurationSchema = z.object({
  WEBHOOK_SECRET: z.string().min(1),
  SECRET_KEY: z.string().min(1),
  SUCCESS_URL: z.string().min(1),
  CANCEL_URL: z.string().min(1),
});

export class StripeConfiguration {
  WEBHOOK_SECRET: string;
  SECRET_KEY: string;
  SUCCESS_URL: string;
  CANCEL_URL: string;

  constructor(data?: Partial<StripeConfiguration>) {
    this.WEBHOOK_SECRET = data?.WEBHOOK_SECRET || process.env['STRIPE_WEBHOOK_SECRET'] || '';
    this.SECRET_KEY = data?.SECRET_KEY || process.env['STRIPE_SECRET_KEY'] || '';
    this.SUCCESS_URL = data?.SUCCESS_URL || process.env['STRIPE_SUCCESS_URL'] || '';
    this.CANCEL_URL = data?.CANCEL_URL || process.env['STRIPE_CANCEL_URL'] || '';
  }

  validate(): void {
    validateWithZod(StripeConfigurationSchema, this, StripeConfiguration.name);
  }
}
