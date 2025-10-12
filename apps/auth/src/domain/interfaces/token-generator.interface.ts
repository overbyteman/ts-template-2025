export interface PQCJWTPayload {
  sub: string; // Subject (user ID)
  iat: number; // Issued at
  exp: number; // Expiration time
  iss: string; // Issuer
  aud: string; // Audience
  jti: string; // JWT ID
  type: 'access' | 'refresh';
  pqc: {
    algorithm: string;
    securityLevel: string;
    hybridMode: boolean;
  };
  claims?: Record<string, any>;
}

export interface PQCJWTResult {
  token: string;
  payload: PQCJWTPayload;
  signature: string;
  algorithm: string;
  expiresAt: Date;
}

export interface TokenGenerator {
  generateAccessToken(userId: string, email: string, role: string, claims?: Record<string, any>): Promise<PQCJWTResult>;
  generateRefreshToken(userId: string): Promise<PQCJWTResult>;
  verifyAccessToken(token: string): Promise<{ valid: boolean; payload?: PQCJWTPayload; error?: string }>;
  verifyRefreshToken(token: string): Promise<{ valid: boolean; payload?: PQCJWTPayload; error?: string }>;
  getAlgorithmInfo(algorithm: string): { name: string; security: string; description: string; pqcResistant: boolean };
}
