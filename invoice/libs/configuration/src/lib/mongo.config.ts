import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Connection } from 'mongoose';
import { Logger } from '@nestjs/common';
import { z } from 'zod';
import { validateWithZod } from './base.config';

const MongoConfigurationSchema = z.object({
  URL: z.string().min(1),
  DB_NAME: z.string().min(1),
  POOL_SIZE: z.number().optional(),
  CONNECT_TIMEOUT_MS: z.number().optional(),
  SOCKET_TIMEOUT_MS: z.number().optional(),
});

export class MongoConfiguration {
  URL: string;
  DB_NAME: string;
  POOL_SIZE?: number;
  CONNECT_TIMEOUT_MS?: number;
  SOCKET_TIMEOUT_MS?: number;

  constructor(data?: Partial<MongoConfiguration>) {
    this.URL = data?.URL || process.env['MONGODB_URI'] || '';
    this.DB_NAME = data?.DB_NAME || process.env['MONGODB_DB_NAME'] || '';
    this.POOL_SIZE = data?.POOL_SIZE || Number(process.env['MONGODB_POOL_SIZE']) || 10;
    this.CONNECT_TIMEOUT_MS = data?.CONNECT_TIMEOUT_MS || Number(process.env['MONGODB_CONNECT_TIMEOUT_MS']) || 15000;
    this.SOCKET_TIMEOUT_MS = data?.SOCKET_TIMEOUT_MS || Number(process.env['MONGODB_SOCKET_TIMEOUT_MS']) || 360000;
  }

  validate(): void {
    validateWithZod(MongoConfigurationSchema, this, MongoConfiguration.name);
  }
}

export const MongoProvider = MongooseModule.forRootAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: async (configService: ConfigService) => ({
    uri: configService.get('MONGO_CONFIG.URL'),
    dbName: configService.get('MONGO_CONFIG.DB_NAME'),
    maxPoolSize: configService.get('MONGO_CONFIG.POOL_SIZE'),
    connectTimeoutMS: configService.get('MONGO_CONFIG.CONNECT_TIMEOUT_MS'),
    socketTimeoutMS: configService.get('MONGO_CONFIG.SOCKET_TIMEOUT_MS'),
    onConnectionCreate: (connection: Connection) => {
      connection.on('connected', () => Logger.log(' 🟢   🟢   🟢   >>  connected'));
      connection.on('open', () => Logger.log(' 🟢   🟢   🟢   >>  open'));
      connection.on('disconnected', () => Logger.log(' 🪓   🪓   🪓   >>  disconnected'));
      connection.on('reconnected', () => Logger.log(' 🧡   🧡   🧡   >>  reconnected'));
      connection.on('disconnecting', () => Logger.log(' 🪓   🪓   🪓   >>  disconnecting'));

      return connection;
    },
  }),
});
