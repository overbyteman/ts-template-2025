import { PasswordHasher, PasswordHashResult } from '../../../libs/domain/src/interfaces/password-hasher.interface';
import { PQCPasswordService } from './pqc-password.service';

export class PQCPasswordHasher implements PasswordHasher {
  private pqcService: PQCPasswordService;

  constructor() {
    this.pqcService = PQCPasswordService.getInstance();
  }

  async hash(password: string): Promise<PasswordHashResult> {
    return await this.pqcService.hashPassword(password);
  }

  async verify(password: string, hashResult: PasswordHashResult): Promise<boolean> {
    return await this.pqcService.verifyPassword(password, hashResult);
  }

  getAlgorithmInfo(algorithm: string): { name: string; security: string; description: string; pqcResistant: boolean } {
    return this.pqcService.getAlgorithmInfo(algorithm);
  }
}
