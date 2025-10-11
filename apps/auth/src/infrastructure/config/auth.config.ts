import { authConfig as envAuthConfig } from './env.config';

export interface AuthConfig {
  secret: string;
  accessTokenExpiresIn: string;
  refreshTokenExpiresIn: string;
  bcryptRounds: number;
  issuer: string;
  audience: string;
}

export const authConfig: AuthConfig = {
  secret: envAuthConfig.jwtSecret,
  accessTokenExpiresIn: envAuthConfig.accessTokenExpiresIn,
  refreshTokenExpiresIn: envAuthConfig.refreshTokenExpiresIn,
  bcryptRounds: envAuthConfig.bcryptRounds,
  issuer: envAuthConfig.issuer,
  audience: envAuthConfig.audience,
};
