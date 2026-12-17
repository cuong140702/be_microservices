import { BaseConfiguration } from '@common/configuration/base.config';
import { AppConfiguration } from '@common/configuration/app.config';
import { TcpConfiguration } from '@common/configuration/tcp.config';
import { CloudinaryConfiguration } from '@common/configuration/cloudinary.config';

class Configuration extends BaseConfiguration {
  APP_CONFIG = new AppConfiguration();
  TCP_SERV = new TcpConfiguration();
  CLOUDINARY_CONFIG = new CloudinaryConfiguration();
}

export const CONFIGURATION = new Configuration();

export type TConfiguration = typeof CONFIGURATION;

CONFIGURATION.validate();
