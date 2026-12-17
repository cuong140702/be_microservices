import { z } from 'zod';
import { validateWithZod } from './base.config';

const KafkaConfigurationSchema = z.object({
  HOST: z.string().min(1),
  PORT: z.number(),
  URL: z.string().min(1),
});

export class KafkaConfiguration {
  HOST: string;
  PORT: number;
  URL: string;

  constructor(data?: Partial<KafkaConfiguration>) {
    this.HOST = data?.HOST || process.env['KAFKA_HOST'] || 'localhost';
    this.PORT = data?.PORT || Number(process.env['KAFKA_PORT']) || 9092;
    this.URL = data?.URL || process.env['KAFKA_URL'] || `${this.HOST}:${this.PORT}`;
  }

  validate(): void {
    validateWithZod(KafkaConfigurationSchema, this, KafkaConfiguration.name);
  }
}
