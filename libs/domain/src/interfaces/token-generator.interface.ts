// Interface para comportamentos de geração de tokens
export interface TokenResult {
  token: string;
  algorithm: string;
  expiresAt: Date;
  metadata?: Record<string, any>;
}

export interface TokenGenerator {
  // Comportamento: gerar access token
  generateAccessToken(
    userId: string,
    email: string,
    role: string,
    claims: Record<string, any>
  ): Promise<TokenResult>;
  
  // Comportamento: gerar refresh token
  generateRefreshToken(userId: string): Promise<TokenResult>;
  
  // Comportamento: verificar access token
  verifyAccessToken(token: string): Promise<{
    valid: boolean;
    payload?: any;
    error?: string;
  }>;
  
  // Comportamento: verificar refresh token
  verifyRefreshToken(token: string): Promise<{
    valid: boolean;
    payload?: any;
    error?: string;
  }>;
  
  // Comportamento: obter informações do algoritmo
  getAlgorithmInfo(algorithm: string): {
    name: string;
    security: string;
    description: string;
    pqcResistant: boolean;
  };
}
