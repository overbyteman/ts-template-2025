export interface PasswordHashResult {
  hash: string;
  salt: string;
  algorithm: string;
  parameters: Record<string, any>;
  timestamp: Date;
}

export interface PasswordHasher {
  hash(password: string): Promise<PasswordHashResult>;
  verify(password: string, hashResult: PasswordHashResult): Promise<boolean>;
  getAlgorithmInfo(algorithm: string): { name: string; security: string; description: string; pqcResistant: boolean };
}
