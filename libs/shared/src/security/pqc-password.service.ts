import * as argon2 from 'argon2';
import * as crypto from 'crypto';
import * as forge from 'node-forge';
import { loggerFactory } from '../../../observability/src/logging/logger-factory';

const logger = loggerFactory.createLogger();

export interface PQCPasswordConfig {
  algorithm: 'argon2id' | 'pbkdf2-pqc' | 'hybrid';
  memoryCost: number;
  timeCost: number;
  parallelism: number;
  saltLength: number;
  keyLength: number;
  hybridMode: boolean;
}

export interface PasswordHashResult {
  hash: string;
  salt: string;
  algorithm: string;
  parameters: Record<string, any>;
  timestamp: Date;
}

export class PQCPasswordService {
  private static instance: PQCPasswordService;
  private config: PQCPasswordConfig;

  private constructor() {
    logger.debug('PQC Password Service - Constructor called', {
      PQC_PASSWORD_ALGORITHM: process.env.PQC_PASSWORD_ALGORITHM,
      NODE_ENV: process.env.NODE_ENV,
      currentWorkingDirectory: process.cwd()
    });
    this.config = this.loadConfig();
  }

  public static getInstance(): PQCPasswordService {
    if (!PQCPasswordService.instance) {
      PQCPasswordService.instance = new PQCPasswordService();
    }
    return PQCPasswordService.instance;
  }
  
  public static resetInstance(): void {
    PQCPasswordService.instance = null as any;
  }

  private loadConfig(): PQCPasswordConfig {
    const config = {
      algorithm: (process.env.PQC_PASSWORD_ALGORITHM as any) || 'argon2id',
      memoryCost: parseInt(process.env.PQC_PASSWORD_MEMORY_COST || '65536'), // 64MB
      timeCost: parseInt(process.env.PQC_PASSWORD_TIME_COST || '3'),
      parallelism: parseInt(process.env.PQC_PASSWORD_PARALLELISM || '4'),
      saltLength: parseInt(process.env.PQC_PASSWORD_SALT_LENGTH || '32'),
      keyLength: parseInt(process.env.PQC_PASSWORD_KEY_LENGTH || '64'),
      hybridMode: process.env.PQC_PASSWORD_HYBRID_MODE !== 'false',
    };
    
    // Debug logging
    logger.debug('PQC Password Service Config', {
      algorithm: config.algorithm,
      PQC_PASSWORD_ALGORITHM: process.env.PQC_PASSWORD_ALGORITHM,
      NODE_ENV: process.env.NODE_ENV,
      currentWorkingDirectory: process.cwd()
    });
    
    return config;
  }

  /**
   * Hash a password using PQC-resistant algorithms
   */
  public async hashPassword(password: string): Promise<PasswordHashResult> {
    const salt = this.generateSalt();
    const timestamp = new Date();

    // Debug logging
    logger.debug('PQC Password Service - hashPassword called', {
      algorithm: this.config.algorithm,
      config: this.config,
      PQC_PASSWORD_ALGORITHM: process.env.PQC_PASSWORD_ALGORITHM
    });

    try {
      switch (this.config.algorithm) {
        case 'argon2id':
          logger.debug('Using argon2id algorithm');
          return await this.hashWithArgon2id(password, salt, timestamp);
        case 'pbkdf2-pqc':
          logger.debug('Using pbkdf2-pqc algorithm');
          return await this.hashWithPBKDF2PQC(password, salt, timestamp);
        case 'hybrid':
          logger.debug('Using hybrid algorithm');
          return await this.hashWithHybrid(password, salt, timestamp);
        default:
          logger.error('Unsupported algorithm', { algorithm: this.config.algorithm });
          throw new Error(`Unsupported PQC password algorithm: ${this.config.algorithm}`);
      }
    } catch (error) {
      logger.error('Password hashing failed', { error: error.message, algorithm: this.config.algorithm });
      throw new Error(`Failed to hash password: ${error}`);
    }
  }

  /**
   * Verify a password against a hash
   */
  public async verifyPassword(password: string, hashResult: PasswordHashResult): Promise<boolean> {
    try {
      switch (hashResult.algorithm) {
        case 'argon2id':
          return await this.verifyArgon2id(password, hashResult);
        case 'pbkdf2-pqc':
          return await this.verifyPBKDF2PQC(password, hashResult);
        case 'hybrid':
          return await this.verifyHybrid(password, hashResult);
        default:
          throw new Error(`Unsupported hash algorithm: ${hashResult.algorithm}`);
      }
    } catch (error) {
      logger.error('Password verification error:', error);
      return false;
    }
  }

  /**
   * Hash with Argon2id (PQC-resistant)
   */
  private async hashWithArgon2id(password: string, salt: string, timestamp: Date): Promise<PasswordHashResult> {
    const hash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: this.config.memoryCost,
      timeCost: this.config.timeCost,
      parallelism: this.config.parallelism,
      salt: Buffer.from(salt, 'hex'),
      hashLength: this.config.keyLength,
    });

    return {
      hash,
      salt,
      algorithm: 'argon2id',
      parameters: {
        memoryCost: this.config.memoryCost,
        timeCost: this.config.timeCost,
        parallelism: this.config.parallelism,
        hashLength: this.config.keyLength,
      },
      timestamp,
    };
  }

  /**
   * Verify Argon2id hash
   */
  private async verifyArgon2id(password: string, hashResult: PasswordHashResult): Promise<boolean> {
    try {
      return await argon2.verify(hashResult.hash, password);
    } catch (error) {
      return false;
    }
  }

  /**
   * Hash with PBKDF2 + PQC enhancement
   */
  private async hashWithPBKDF2PQC(password: string, salt: string, timestamp: Date): Promise<PasswordHashResult> {
    // Use PBKDF2 with high iteration count + PQC enhancement
    const iterations = 100000; // High iteration count for PQC resistance
    const key = crypto.pbkdf2Sync(password, salt, iterations, this.config.keyLength, 'sha512');
    
    // Additional PQC enhancement using multiple hash functions
    const pqcEnhancement = this.enhanceWithPQC(key, salt);
    
    return {
      hash: pqcEnhancement,
      salt,
      algorithm: 'pbkdf2-pqc',
      parameters: {
        iterations,
        keyLength: this.config.keyLength,
        hashFunction: 'sha512',
        pqcEnhancement: true,
      },
      timestamp,
    };
  }

  /**
   * Verify PBKDF2 + PQC hash
   */
  private async verifyPBKDF2PQC(password: string, hashResult: PasswordHashResult): Promise<boolean> {
    try {
      const { iterations, keyLength } = hashResult.parameters;
      const key = crypto.pbkdf2Sync(password, hashResult.salt, iterations, keyLength, 'sha512');
      const pqcEnhancement = this.enhanceWithPQC(key, hashResult.salt);
      return pqcEnhancement === hashResult.hash;
    } catch (error) {
      return false;
    }
  }

  /**
   * Hash with hybrid approach (multiple algorithms)
   */
  private async hashWithHybrid(password: string, salt: string, timestamp: Date): Promise<PasswordHashResult> {
    // Use Argon2id + PBKDF2 hybrid approach
    const argon2Hash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: this.config.memoryCost / 2, // Use half memory for each
      timeCost: this.config.timeCost,
      parallelism: this.config.parallelism,
      salt: Buffer.from(salt, 'hex'),
      hashLength: this.config.keyLength / 2,
    });

    const pbkdf2Key = crypto.pbkdf2Sync(password, salt, 50000, this.config.keyLength / 2, 'sha512');
    const pbkdf2Hash = this.enhanceWithPQC(pbkdf2Key, salt);

    // Combine both hashes
    const combinedHash = this.combineHashes(argon2Hash, pbkdf2Hash);

    return {
      hash: combinedHash,
      salt,
      algorithm: 'hybrid',
      parameters: {
        algorithms: ['argon2id', 'pbkdf2-pqc'],
        memoryCost: this.config.memoryCost,
        timeCost: this.config.timeCost,
        parallelism: this.config.parallelism,
        keyLength: this.config.keyLength,
      },
      timestamp,
    };
  }

  /**
   * Verify hybrid hash
   */
  private async verifyHybrid(password: string, hashResult: PasswordHashResult): Promise<boolean> {
    try {
      const { memoryCost, timeCost, parallelism, keyLength } = hashResult.parameters;
      
      const argon2Hash = await argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: memoryCost / 2,
        timeCost,
        parallelism,
        salt: Buffer.from(hashResult.salt, 'hex'),
        hashLength: keyLength / 2,
      });

      const pbkdf2Key = crypto.pbkdf2Sync(password, hashResult.salt, 50000, keyLength / 2, 'sha512');
      const pbkdf2Hash = this.enhanceWithPQC(pbkdf2Key, hashResult.salt);

      const combinedHash = this.combineHashes(argon2Hash, pbkdf2Hash);
      return combinedHash === hashResult.hash;
    } catch (error) {
      return false;
    }
  }

  /**
   * Generate cryptographically secure salt
   */
  private generateSalt(): string {
    return crypto.randomBytes(this.config.saltLength).toString('hex');
  }

  /**
   * Enhance hash with PQC techniques
   */
  private enhanceWithPQC(key: Buffer, salt: string): string {
    // Use multiple hash functions for PQC resistance
    const sha256 = crypto.createHash('sha256').update(key).update(salt).digest();
    const sha512 = crypto.createHash('sha512').update(key).update(salt).digest();
    const blake2b = crypto.createHash('blake2b512').update(key).update(salt).digest();
    
    // Combine all hashes
    const combined = Buffer.concat([sha256, sha512, blake2b]);
    return combined.toString('hex');
  }

  /**
   * Combine multiple hashes
   */
  private combineHashes(hash1: string, hash2: string): string {
    const buffer1 = Buffer.from(hash1, 'hex');
    const buffer2 = Buffer.from(hash2, 'hex');
    const combined = Buffer.concat([buffer1, buffer2]);
    return crypto.createHash('sha512').update(combined).digest('hex');
  }

  /**
   * Get algorithm information
   */
  public getAlgorithmInfo(algorithm: string): { name: string; security: string; description: string; pqcResistant: boolean } {
    const algorithms = {
      'argon2id': {
        name: 'Argon2id',
        security: 'High',
        description: 'Memory-hard function, winner of Password Hashing Competition',
        pqcResistant: true,
      },
      'pbkdf2-pqc': {
        name: 'PBKDF2 + PQC Enhancement',
        security: 'High',
        description: 'PBKDF2 with high iteration count and PQC enhancements',
        pqcResistant: true,
      },
      'hybrid': {
        name: 'Hybrid (Argon2id + PBKDF2)',
        security: 'Very High',
        description: 'Combines multiple PQC-resistant algorithms for maximum security',
        pqcResistant: true,
      },
    };

    return algorithms[algorithm] || {
      name: 'Unknown',
      security: 'Unknown',
      description: 'Unknown algorithm',
      pqcResistant: false,
    };
  }

  /**
   * Get current configuration
   */
  public getConfig(): PQCPasswordConfig {
    return { ...this.config };
  }

  /**
   * Update configuration
   */
  public updateConfig(newConfig: Partial<PQCPasswordConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  // Interface PasswordHasher methods
  async hash(password: string): Promise<PasswordHashResult> {
    return await this.hashPassword(password);
  }

  async verify(password: string, hashResult: PasswordHashResult): Promise<boolean> {
    return await this.verifyPassword(password, hashResult);
  }
}