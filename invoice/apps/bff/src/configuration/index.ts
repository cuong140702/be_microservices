import { BaseConfiguration } from '@common/configuration/base.config';
import { AppConfiguration } from '@common/configuration/app.config';
import { TcpConfiguration } from '@common/configuration/tcp.config';
import { RedisConfiguration } from '@common/configuration/redis.config';
import { GrpcConfiguration } from '@common/configuration/grpc.config';
import { StripeConfiguration } from '@common/configuration/stripe.config';
import { LogiConfiguration } from '@common/configuration/loki.config';

class Configuration extends BaseConfiguration {
  APP_CONFIG = new AppConfiguration();
  TCP_SERV = new TcpConfiguration();
  REDIS_CONFIG = new RedisConfiguration();
  GRPC_SERV = new GrpcConfiguration();
  STRIPE_CONFIG = new StripeConfiguration();
  LOKI_CONFIG = new LogiConfiguration();
}

export const CONFIGURATION = new Configuration();

export type TConfiguration = typeof CONFIGURATION;

CONFIGURATION.validate();
