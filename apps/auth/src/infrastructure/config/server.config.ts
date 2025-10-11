import { serverConfig as envServerConfig, securityConfig, developmentConfig } from './env.config';

export interface ServerConfig {
  port: number;
  host: string;
  cors: {
    origin: string[];
    credentials: boolean;
  };
  swagger: {
    enabled: boolean;
    path: string;
  };
}

export const serverConfig: ServerConfig = {
  port: envServerConfig.port,
  host: envServerConfig.host,
  cors: {
    origin: securityConfig.corsAllowedOrigins,
    credentials: true
  },
  swagger: {
    enabled: developmentConfig.enableSwagger,
    path: '/swagger'
  }
};
