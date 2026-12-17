import { z } from 'zod';
import { validateWithZod } from './base.config';

const CloudinaryConfigurationSchema = z.object({
  CLOUD_NAME: z.string().min(1),
  API_KEY: z.string().min(1),
  API_SECRET: z.string().min(1),
});

export class CloudinaryConfiguration {
  CLOUD_NAME: string;
  API_KEY: string;
  API_SECRET: string;

  constructor() {
    this.CLOUD_NAME = process.env['CLOUDINARY_CLOUD_NAME'] || '';
    this.API_KEY = process.env['CLOUDINARY_API_KEY'] || '';
    this.API_SECRET = process.env['CLOUDINARY_API_SECRET'] || '';
  }

  validate(): void {
    validateWithZod(CloudinaryConfigurationSchema, this, CloudinaryConfiguration.name);
  }
}
