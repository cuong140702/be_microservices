import { BaseConfiguration } from '@common/configuration/base.config';
import { AppConfiguration } from '@common/configuration/app.config';
import { TcpConfiguration } from '@common/configuration/tcp.config';
import { MongoConfiguration } from '@common/configuration/mongo.config';
import { GrpcConfiguration } from '@common/configuration/grpc.config';

class Configuration extends BaseConfiguration {
  APP_CONFIG = new AppConfiguration();
  TCP_SERV = new TcpConfiguration();
  MONGO_CONFIG = new MongoConfiguration();
  GRPC_SERV = new GrpcConfiguration();
}

export const CONFIGURATION = new Configuration();

export type TConfiguration = typeof CONFIGURATION;

CONFIGURATION.validate();
