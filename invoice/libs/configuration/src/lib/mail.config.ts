import { z } from 'zod';
import { validateWithZod } from './base.config';

const MailConfigurationSchema = z.object({
  HOST: z.string().min(1),
  PORT: z.string().min(1),
  USER: z.string().min(1),
  PASS: z.string().min(1),
  SENDER_NAME: z.string().min(1),
  SENDER_EMAIL: z.string().min(1),
});

export class MailConfiguration {
  HOST: string;
  PORT: string;
  USER: string;
  PASS: string;
  SENDER_NAME: string;
  SENDER_EMAIL: string;

  constructor() {
    this.HOST = process.env['MAIL_HOST'] || '';
    this.PORT = process.env['MAIL_PORT'] || '';
    this.USER = process.env['MAIL_USER'] || '';
    this.PASS = process.env['MAIL_PASS'] || '';
    this.SENDER_NAME = process.env['MAIL_SENDER_NAME'] || '';
    this.SENDER_EMAIL = process.env['MAIL_SENDER_EMAIL'] || '';
  }

  validate(): void {
    validateWithZod(MailConfigurationSchema, this, MailConfiguration.name);
  }
}
