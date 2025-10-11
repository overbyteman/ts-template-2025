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
  port: parseInt(process.env.PORT || '3001'),
  host: process.env.HOST || '0.0.0.0',
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
    credentials: true
  },
  swagger: {
    enabled: process.env.SWAGGER_ENABLED !== 'false',
    path: '/swagger'
  }
};
