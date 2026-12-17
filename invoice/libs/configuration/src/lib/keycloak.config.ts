import { z } from 'zod';
import { validateWithZod } from './base.config';

const KeycloakConfigurationSchema = z.object({
  HOST: z.string().min(1),
  REALM: z.string().min(1),
  CLIENT_ID: z.string().min(1),
  CLIENT_SECRET: z.string().min(1),
});

export class KeycloakConfiguration {
  HOST: string;
  REALM: string;
  CLIENT_ID: string;
  CLIENT_SECRET: string;

  constructor() {
    this.HOST = process.env['KEYCLOAK_HOST'] || '';
    this.REALM = process.env['KEYCLOAK_REALM'] || '';
    this.CLIENT_ID = process.env['KEYCLOAK_CLIENT_ID'] || '';
    this.CLIENT_SECRET = process.env['KEYCLOAK_CLIENT_SECRET'] || '';
  }

  validate(): void {
    validateWithZod(KeycloakConfigurationSchema, this, KeycloakConfiguration.name);
  }
}
