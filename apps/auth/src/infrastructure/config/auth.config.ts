export interface AuthConfig {
  secret: string;
  accessTokenExpiresIn: string;
  refreshTokenExpiresIn: string;
  bcryptRounds: number;
  issuer: string;
  audience: string;
}

export const authConfig: AuthConfig = {
  secret: process.env.AUTH_SECRET || 'default-secret-key-change-in-production',
  accessTokenExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
  bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '12'),
  issuer: 'auth-service',
  audience: 'api-service'
};
