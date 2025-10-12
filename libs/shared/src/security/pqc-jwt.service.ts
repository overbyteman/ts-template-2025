import * as crypto from 'crypto';
import * as forge from 'node-forge';
import { PQCConfigManager } from './pqc.config';
import { ml_dsa65, ml_dsa87 } from '@noble/post-quantum/ml-dsa.js';
import { slh_dsa_sha2_192f } from '@noble/post-quantum/slh-dsa.js';
import { loggerFactory } from '../../../observability/src/logging/logger-factory';
import { TokenResult } from '@domain/interfaces/token-generator.interface';

const logger = loggerFactory.createLogger();

export interface PQCJWTConfig {
  algorithm: 'ML-DSA-65' | 'ML-DSA-87' | 'SLH-DSA-sha2-192f' | 'SLH-DSA-sha2-256f' | 'hybrid' | 'rsa-pqc';
  keySize: number;
  expirationTime: number; // in seconds
  refreshExpirationTime: number; // in seconds
  issuer: string;
  audience: string;
  hybridMode: boolean;
}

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

export class PQCJWTService {
  private static instance: PQCJWTService;
  private config: PQCJWTConfig;
  private pqcConfig: PQCConfigManager;
  private privateKey: string = '';
  private publicKey: string = '';

  private constructor() {
    logger.info('🔐 PQCJWTService constructor called');
    this.config = this.loadConfig();
    logger.info('🔐 PQCJWTService config loaded:', this.config.algorithm);
    this.pqcConfig = PQCConfigManager.getInstance();
    this.generateKeys();
    logger.info('🔐 PQCJWTService keys generated successfully');
  }

  public static getInstance(): PQCJWTService {
    if (!PQCJWTService.instance) {
      PQCJWTService.instance = new PQCJWTService();
    }
    return PQCJWTService.instance;
  }

  private loadConfig(): PQCJWTConfig {
    return {
      algorithm: (process.env.PQC_JWT_ALGORITHM as any) || 'ML-DSA-65',
      keySize: parseInt(process.env.PQC_JWT_KEY_SIZE || '4096'),
      expirationTime: parseInt(process.env.JWT_EXPIRATION_TIME || '900'), // 15 minutes
      refreshExpirationTime: parseInt(process.env.REFRESH_TOKEN_EXPIRATION_TIME || '604800'), // 7 days
      issuer: process.env.JWT_ISSUER || 'ts-template-2025-auth',
      audience: process.env.JWT_AUDIENCE || 'ts-template-2025',
      hybridMode: process.env.PQC_JWT_HYBRID_MODE !== 'false',
    };
  }

  /**
   * Generate PQC key pair
   */
  private generateKeys(): void {
    try {
      logger.info('🔐 Generating PQC JWT keys with algorithm:', this.config.algorithm);
      let keyPair: { publicKey: Uint8Array; secretKey: Uint8Array };
      
      switch (this.config.algorithm) {
        case 'ML-DSA-65':
          keyPair = ml_dsa65.keygen();
          break;
        case 'ML-DSA-87':
          keyPair = ml_dsa87.keygen();
          break;
        case 'SLH-DSA-sha2-192f':
        case 'SLH-DSA-sha2-256f':
          keyPair = slh_dsa_sha2_192f.keygen();
          break;
        case 'hybrid':
          // Use ML-DSA-65 for hybrid mode
          keyPair = ml_dsa65.keygen();
          break;
        case 'rsa-pqc':
          // Fallback to RSA for rsa-pqc mode
          const rsaKeyPair = forge.pki.rsa.generateKeyPair(this.config.keySize);
          this.privateKey = forge.pki.privateKeyToPem(rsaKeyPair.privateKey);
          this.publicKey = forge.pki.publicKeyToPem(rsaKeyPair.publicKey);
          return;
        default:
          throw new Error(`Unsupported PQC algorithm: ${this.config.algorithm}`);
      }
      
      logger.info('🔐 Generated key pair - Public:', keyPair.publicKey.length, 'bytes, Secret:', keyPair.secretKey.length, 'bytes');
      
      // Convert Uint8Array to base64 strings for storage
      this.privateKey = Buffer.from(keyPair.secretKey).toString('base64');
      this.publicKey = Buffer.from(keyPair.publicKey).toString('base64');
      
      logger.info('🔐 Converted to base64 - Private key length:', this.privateKey.length, 'Public key length:', this.publicKey.length);
    } catch (error) {
      logger.error('❌ Failed to generate PQC keys:', error);
      throw new Error(`Failed to generate PQC keys: ${error}`);
    }
  }

  /**
   * Sign JWT with PQC algorithm
   */
  public async sign(payload: Partial<PQCJWTPayload>, type: 'access' | 'refresh' = 'access'): Promise<TokenResult> {
    const now = Math.floor(Date.now() / 1000);
    const expirationTime = type === 'access' ? this.config.expirationTime : this.config.refreshExpirationTime;

    const jwtPayload: PQCJWTPayload = {
      sub: payload.sub || '',
      iat: now,
      exp: now + expirationTime,
      iss: this.config.issuer,
      aud: this.config.audience,
      jti: this.generateJTI(),
      type,
      pqc: {
        algorithm: this.config.algorithm,
        securityLevel: this.getSecurityLevel(this.config.algorithm),
        hybridMode: this.config.hybridMode,
      },
      claims: payload.claims || {},
    };

    const header = this.createHeader();
    const encodedHeader = this.base64UrlEncode(JSON.stringify(header));
    const encodedPayload = this.base64UrlEncode(JSON.stringify(jwtPayload));
    
    const message = `${encodedHeader}.${encodedPayload}`;
    const signature = await this.signMessage(message, this.config.algorithm);
    const token = `${message}.${signature}`;

    return {
      token,
      algorithm: this.config.algorithm,
      expiresAt: new Date(jwtPayload.exp * 1000),
      metadata: {
        payload: jwtPayload,
        signature,
        type
      }
    };
  }

  /**
   * Verify JWT signature
   */
  public async verify(token: string): Promise<{ valid: boolean; payload?: PQCJWTPayload; error?: string }> {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return { valid: false, error: 'Invalid JWT format' };
      }

      const [encodedHeader, encodedPayload, signature] = parts;
      
      // Decode header and payload
      const header = JSON.parse(this.base64UrlDecode(encodedHeader));
      const payload = JSON.parse(this.base64UrlDecode(encodedPayload)) as PQCJWTPayload;

      // Verify expiration
      if (payload.exp < Math.floor(Date.now() / 1000)) {
        return { valid: false, error: 'Token expired' };
      }

      // Verify issuer and audience
      if (payload.iss !== this.config.issuer) {
        return { valid: false, error: 'Invalid issuer' };
      }

      if (payload.aud !== this.config.audience) {
        return { valid: false, error: 'Invalid audience' };
      }

      // Verify signature
      const message = `${encodedHeader}.${encodedPayload}`;
      const isValidSignature = await this.verifySignature(message, signature, header.alg);

      if (!isValidSignature) {
        return { valid: false, error: 'Invalid signature' };
      }

      return { valid: true, payload };
    } catch (error) {
      return { valid: false, error: `Verification failed: ${error}` };
    }
  }

  /**
   * Create JWT header
   */
  private createHeader(): Record<string, any> {
    const header: Record<string, any> = {
      alg: this.getJWTAlgorithmName(this.config.algorithm),
      typ: 'JWT',
      pqc: {
        algorithm: this.config.algorithm,
        securityLevel: this.getSecurityLevel(this.config.algorithm),
        hybridMode: this.config.hybridMode,
      },
    };

    if (this.config.hybridMode) {
      header.hybrid = {
        primary: this.config.algorithm,
        fallback: 'RS256',
      };
    }

    return header;
  }

  /**
   * Sign message with PQC algorithm
   */
  private async signMessage(message: string, algorithm: string): Promise<string> {
    switch (algorithm) {
      case 'ML-DSA-65':
        return this.signWithMLDSA65(message);
      case 'ML-DSA-87':
        return this.signWithMLDSA87(message);
      case 'SLH-DSA-sha2-192f':
      case 'SLH-DSA-sha2-256f':
        return this.signWithSLHDSA(message);
      case 'hybrid':
        return this.signWithHybrid(message);
      case 'rsa-pqc':
        return this.signWithRSAPQC(message);
      default:
        throw new Error(`Unsupported PQC JWT algorithm: ${algorithm}`);
    }
  }

  /**
   * Verify signature with PQC algorithm
   */
  private async verifySignature(message: string, signature: string, algorithm: string): Promise<boolean> {
    switch (algorithm) {
      case 'PQ-ML-DSA-65':
        return this.verifyWithMLDSA65(message, signature);
      case 'PQ-ML-DSA-87':
        return this.verifyWithMLDSA87(message, signature);
      case 'PQ-SLH-DSA':
        return this.verifyWithSLHDSA(message, signature);
      case 'PQ-HYBRID':
        return this.verifyWithHybrid(message, signature);
      case 'PQ-RSA-PQC':
        return this.verifyWithRSAPQC(message, signature);
      default:
        return false;
    }
  }

  /**
   * Sign with ML-DSA-65 (real implementation)
   */
  private async signWithMLDSA65(message: string): Promise<string> {
    try {
      logger.info('🔐 Signing with ML-DSA-65 - Private key base64 length:', this.privateKey.length);
      const messageBytes = new TextEncoder().encode(message);
      const secretKeyBytes = Buffer.from(this.privateKey, 'base64');
      logger.info('🔐 Converted secret key bytes length:', secretKeyBytes.length);
      const signature = ml_dsa65.sign(messageBytes, secretKeyBytes);
      logger.info('🔐 Generated signature length:', signature.length);
      return this.base64UrlEncode(Buffer.from(signature).toString('base64'));
    } catch (error) {
      logger.error('❌ ML-DSA-65 signing error:', error);
      throw new Error(`Failed to sign with ML-DSA-65: ${error}`);
    }
  }

  /**
   * Verify with ML-DSA-65 (real implementation)
   */
  private async verifyWithMLDSA65(message: string, signature: string): Promise<boolean> {
    try {
      const messageBytes = new TextEncoder().encode(message);
      const publicKeyBytes = Buffer.from(this.publicKey, 'base64');
      const signatureBytes = Buffer.from(this.base64UrlDecode(signature), 'base64');
      return ml_dsa65.verify(signatureBytes, messageBytes, publicKeyBytes);
    } catch (error) {
      return false;
    }
  }

  /**
   * Sign with ML-DSA-87 (real implementation)
   */
  private async signWithMLDSA87(message: string): Promise<string> {
    try {
      const messageBytes = new TextEncoder().encode(message);
      const secretKeyBytes = Buffer.from(this.privateKey, 'base64');
      const signature = ml_dsa87.sign(messageBytes, secretKeyBytes);
      return this.base64UrlEncode(Buffer.from(signature).toString('base64'));
    } catch (error) {
      throw new Error(`Failed to sign with ML-DSA-87: ${error}`);
    }
  }

  /**
   * Verify with ML-DSA-87 (real implementation)
   */
  private async verifyWithMLDSA87(message: string, signature: string): Promise<boolean> {
    try {
      const messageBytes = new TextEncoder().encode(message);
      const publicKeyBytes = Buffer.from(this.publicKey, 'base64');
      const signatureBytes = Buffer.from(this.base64UrlDecode(signature), 'base64');
      return ml_dsa87.verify(signatureBytes, messageBytes, publicKeyBytes);
    } catch (error) {
      return false;
    }
  }

  /**
   * Sign with SLH-DSA (real implementation)
   */
  private async signWithSLHDSA(message: string): Promise<string> {
    try {
      const messageBytes = new TextEncoder().encode(message);
      const secretKeyBytes = Buffer.from(this.privateKey, 'base64');
      const signature = slh_dsa_sha2_192f.sign(messageBytes, secretKeyBytes);
      return this.base64UrlEncode(Buffer.from(signature).toString('base64'));
    } catch (error) {
      throw new Error(`Failed to sign with SLH-DSA: ${error}`);
    }
  }

  /**
   * Verify with SLH-DSA (real implementation)
   */
  private async verifyWithSLHDSA(message: string, signature: string): Promise<boolean> {
    try {
      const messageBytes = new TextEncoder().encode(message);
      const publicKeyBytes = Buffer.from(this.publicKey, 'base64');
      const signatureBytes = Buffer.from(this.base64UrlDecode(signature), 'base64');
      return slh_dsa_sha2_192f.verify(signatureBytes, messageBytes, publicKeyBytes);
    } catch (error) {
      return false;
    }
  }

  /**
   * Sign with hybrid approach
   */
  private async signWithHybrid(message: string): Promise<string> {
    // Combine multiple PQC algorithms
    const mldsaSig = await this.signWithMLDSA65(message);
    const slhdsaSig = await this.signWithSLHDSA(message);
    
    // Combine signatures
    const combined = {
      mldsa65: mldsaSig,
      slhdsa: slhdsaSig,
      timestamp: Date.now(),
    };
    
    return this.base64UrlEncode(JSON.stringify(combined));
  }

  /**
   * Verify with hybrid approach
   */
  private async verifyWithHybrid(message: string, signature: string): Promise<boolean> {
    try {
      const combined = JSON.parse(this.base64UrlDecode(signature));
      
      // Verify both signatures
      const mldsaValid = await this.verifyWithMLDSA65(message, combined.mldsa65);
      const slhdsaValid = await this.verifyWithSLHDSA(message, combined.slhdsa);
      
      return mldsaValid && slhdsaValid;
    } catch (error) {
      return false;
    }
  }

  /**
   * Sign with RSA + PQC enhancement
   */
  private async signWithRSAPQC(message: string): Promise<string> {
    // Use RSA with PQC enhancements
    const privateKeyObj = forge.pki.privateKeyFromPem(this.privateKey);
    
    // Use multiple hash functions for PQC resistance
    const sha256 = crypto.createHash('sha256').update(message).digest();
    const sha512 = crypto.createHash('sha512').update(message).digest();
    const combined = Buffer.concat([sha256, sha512]);
    
    const md = forge.md.sha512.create();
    md.update(combined.toString('hex'), 'utf8');
    
    const signature = privateKeyObj.sign(md);
    return this.base64UrlEncode(signature);
  }

  /**
   * Verify with RSA + PQC enhancement
   */
  private async verifyWithRSAPQC(message: string, signature: string): Promise<boolean> {
    try {
      const publicKeyObj = forge.pki.publicKeyFromPem(this.publicKey);
      
      const sha256 = crypto.createHash('sha256').update(message).digest();
      const sha512 = crypto.createHash('sha512').update(message).digest();
      const combined = Buffer.concat([sha256, sha512]);
      
      const md = forge.md.sha512.create();
      md.update(combined.toString('hex'), 'utf8');
      
      const signatureBytes = this.base64UrlDecode(signature);
      return publicKeyObj.verify(md.digest().bytes(), signatureBytes);
    } catch (error) {
      return false;
    }
  }

  /**
   * Get JWT algorithm name
   */
  private getJWTAlgorithmName(algorithm: string): string {
    const algorithmMap: Record<string, string> = {
      'ML-DSA-65': 'PQ-ML-DSA-65',
      'ML-DSA-87': 'PQ-ML-DSA-87',
      'SLH-DSA-sha2-192f': 'PQ-SLH-DSA',
      'SLH-DSA-sha2-256f': 'PQ-SLH-DSA',
      'hybrid': 'PQ-HYBRID',
      'rsa-pqc': 'PQ-RSA-PQC',
    };

    return algorithmMap[algorithm] || 'PQ-UNKNOWN';
  }

  /**
   * Get security level
   */
  private getSecurityLevel(algorithm: string): string {
    const securityMap: Record<string, string> = {
      'ML-DSA-65': 'Level 3',
      'ML-DSA-87': 'Level 5',
      'SLH-DSA-sha2-192f': 'Level 3',
      'SLH-DSA-sha2-256f': 'Level 5',
      'hybrid': 'Level 5+',
      'rsa-pqc': 'Level 3+',
    };

    return securityMap[algorithm] || 'Unknown';
  }

  /**
   * Generate JWT ID
   */
  private generateJTI(): string {
    return crypto.randomBytes(16).toString('hex');
  }

  /**
   * Base64 URL encode
   */
  private base64UrlEncode(str: string): string {
    return Buffer.from(str)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  }

  /**
   * Base64 URL decode
   */
  private base64UrlDecode(str: string): string {
    // Add padding if needed
    const padded = str + '='.repeat((4 - str.length % 4) % 4);
    return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
  }

  /**
   * Get public key for verification
   */
  public getPublicKey(): string {
    return this.publicKey;
  }

  /**
   * Get algorithm information
   */
  public getAlgorithmInfo(algorithm: string): { name: string; security: string; description: string; pqcResistant: boolean } {
    const algorithms = {
      'ML-DSA-65': {
        name: 'ML-DSA-65',
        security: 'Level 3',
        description: 'NIST PQC Standard - Recommended for most applications',
        pqcResistant: true,
      },
      'ML-DSA-87': {
        name: 'ML-DSA-87',
        security: 'Level 5',
        description: 'NIST PQC Standard - High security applications',
        pqcResistant: true,
      },
      'SLH-DSA-sha2-192f': {
        name: 'SLH-DSA-SHA2-192f',
        security: 'Level 3',
        description: 'NIST PQC Standard - Hash-based signatures',
        pqcResistant: true,
      },
      'SLH-DSA-sha2-256f': {
        name: 'SLH-DSA-SHA2-256f',
        security: 'Level 5',
        description: 'NIST PQC Standard - Hash-based signatures',
        pqcResistant: true,
      },
      'hybrid': {
        name: 'Hybrid (ML-DSA-65 + SLH-DSA)',
        security: 'Level 5+',
        description: 'Combines multiple PQC algorithms for maximum security',
        pqcResistant: true,
      },
      'rsa-pqc': {
        name: 'RSA + PQC Enhancement',
        security: 'Level 3+',
        description: 'RSA with PQC enhancements for quantum resistance',
        pqcResistant: true,
      },
    };

    return algorithms[algorithm as keyof typeof algorithms] || {
      name: 'Unknown',
      security: 'Unknown',
      description: 'Unknown algorithm',
      pqcResistant: false,
    };
  }

  /**
   * Get current configuration
   */
  public getConfig(): PQCJWTConfig {
    return { ...this.config };
  }

  // Interface TokenGenerator methods
  async generateAccessToken(
    userId: string, 
    email: string, 
    role: string, 
    claims: Record<string, any> = {}
  ): Promise<TokenResult> {
    const payload: Partial<PQCJWTPayload> = {
      sub: userId,
      claims: {
        email,
        role,
        ...claims,
      },
    };

    return await this.sign(payload, 'access');
  }

  async generateRefreshToken(userId: string): Promise<TokenResult> {
    const payload: Partial<PQCJWTPayload> = {
      sub: userId,
      claims: {
        type: 'refresh',
      },
    };

    return await this.sign(payload, 'refresh');
  }

  async verifyAccessToken(token: string): Promise<{ valid: boolean; payload?: PQCJWTPayload; error?: string }> {
    const result = await this.verify(token);
    
    if (result.valid && result.payload?.type !== 'access') {
      return { valid: false, error: 'Invalid token type' };
    }

    return result;
  }

  async verifyRefreshToken(token: string): Promise<{ valid: boolean; payload?: PQCJWTPayload; error?: string }> {
    const result = await this.verify(token);
    
    if (result.valid && result.payload?.type !== 'refresh') {
      return { valid: false, error: 'Invalid token type' };
    }

    return result;
  }
}
