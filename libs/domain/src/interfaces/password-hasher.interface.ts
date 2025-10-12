// Interface para comportamentos de hash de senha
export interface PasswordHashResult {
  hash: string;
  algorithm: string;
  salt?: string;
  metadata?: Record<string, any>;
}

export interface PasswordHasher {
  // Comportamento: hash de senha com algoritmo específico
  hash(password: string): Promise<PasswordHashResult>;
  
  // Comportamento: verificação de senha
  verify(password: string, hashResult: PasswordHashResult): Promise<boolean>;
  
  // Comportamento: obter informações do algoritmo
  getAlgorithmInfo(algorithm: string): {
    name: string;
    security: string;
    description: string;
    pqcResistant: boolean;
  };
}
