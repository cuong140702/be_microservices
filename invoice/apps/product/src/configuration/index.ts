import { BaseConfiguration } from '@common/configuration/base.config';
import { AppConfiguration } from '@common/configuration/app.config';
import { TcpConfiguration } from '@common/configuration/tcp.config';
import { TypeOrmConfiguration } from '@common/configuration/type-orm.config';

class Configuration extends BaseConfiguration {
  APP_CONFIG = new AppConfiguration();
  TCP_SERV = new TcpConfiguration();
  TYPEORM_CONFIG = new TypeOrmConfiguration();
}

export const CONFIGURATION = new Configuration();

export type TConfiguration = typeof CONFIGURATION;

CONFIGURATION.validate();
