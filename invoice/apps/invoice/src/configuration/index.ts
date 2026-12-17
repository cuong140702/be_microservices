import { BaseConfiguration } from '@common/configuration/base.config';
import { AppConfiguration } from '@common/configuration/app.config';
import { TcpConfiguration } from '@common/configuration/tcp.config';
import { MongoConfiguration } from '@common/configuration/mongo.config';
import { StripeConfiguration } from '@common/configuration/stripe.config';
import { KafkaConfiguration } from '@common/configuration/kafka.config';
import { LogiConfiguration } from '@common/configuration/loki.config';

class Configuration extends BaseConfiguration {
  APP_CONFIG = new AppConfiguration();
  TCP_SERV = new TcpConfiguration();
  MONGO_CONFIG = new MongoConfiguration();
  STRIPE_CONFIG = new StripeConfiguration();
  KAFKA_CONFIG = new KafkaConfiguration();
  LOKI_CONFIG = new LogiConfiguration();
}

export const CONFIGURATION = new Configuration();

export type TConfiguration = typeof CONFIGURATION;

CONFIGURATION.validate();
