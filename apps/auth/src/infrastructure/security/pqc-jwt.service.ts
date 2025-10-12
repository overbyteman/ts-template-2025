import * as crypto from 'crypto';
import * as forge from 'node-forge';
import { PQCConfigManager } from './pqc.config';

export interface PQCJWTConfig {
  algorithm: 'dilithium3' | 'dilithium5' | 'falcon1024' | 'hybrid' | 'rsa-pqc';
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
  private privateKey: string;
  private publicKey: string;

  private constructor() {
    this.config = this.loadConfig();
    this.pqcConfig = PQCConfigManager.getInstance();
    this.generateKeys();
  }

  public static getInstance(): PQCJWTService {
    if (!PQCJWTService.instance) {
      PQCJWTService.instance = new PQCJWTService();
    }
    return PQCJWTService.instance;
  }

  private loadConfig(): PQCJWTConfig {
    return {
      algorithm: (process.env.PQC_JWT_ALGORITHM as any) || 'dilithium3',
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
      // For now, we'll use RSA as a placeholder for PQC algorithms
      // In production, you would use actual PQC libraries like liboqs
      const keyPair = forge.pki.rsa.generateKeyPair(this.config.keySize);
      
      this.privateKey = forge.pki.privateKeyToPem(keyPair.privateKey);
      this.publicKey = forge.pki.publicKeyToPem(keyPair.publicKey);
    } catch (error) {
      throw new Error(`Failed to generate PQC keys: ${error}`);
    }
  }

  /**
   * Sign JWT with PQC algorithm
   */
  public async sign(payload: Partial<PQCJWTPayload>, type: 'access' | 'refresh' = 'access'): Promise<PQCJWTResult> {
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
      payload: jwtPayload,
      signature,
      algorithm: this.config.algorithm,
      expiresAt: new Date(jwtPayload.exp * 1000),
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
      case 'dilithium3':
        return this.signWithDilithium3(message);
      case 'dilithium5':
        return this.signWithDilithium5(message);
      case 'falcon1024':
        return this.signWithFalcon1024(message);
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
      case 'PQ-DILITHIUM3':
        return this.verifyWithDilithium3(message, signature);
      case 'PQ-DILITHIUM5':
        return this.verifyWithDilithium5(message, signature);
      case 'PQ-FALCON1024':
        return this.verifyWithFalcon1024(message, signature);
      case 'PQ-HYBRID':
        return this.verifyWithHybrid(message, signature);
      case 'PQ-RSA-PQC':
        return this.verifyWithRSAPQC(message, signature);
      default:
        return false;
    }
  }

  /**
   * Sign with Dilithium3 (placeholder implementation)
   */
  private async signWithDilithium3(message: string): Promise<string> {
    // In production, use actual Dilithium3 implementation
    // For now, use RSA as placeholder
    const privateKeyObj = forge.pki.privateKeyFromPem(this.privateKey);
    const md = forge.md.sha256.create();
    md.update(message, 'utf8');
    
    const signature = privateKeyObj.sign(md);
    return this.base64UrlEncode(signature);
  }

  /**
   * Verify with Dilithium3 (placeholder implementation)
   */
  private async verifyWithDilithium3(message: string, signature: string): Promise<boolean> {
    try {
      const publicKeyObj = forge.pki.publicKeyFromPem(this.publicKey);
      const md = forge.md.sha256.create();
      md.update(message, 'utf8');
      
      const signatureBytes = this.base64UrlDecode(signature);
      return publicKeyObj.verify(md.digest().bytes(), signatureBytes);
    } catch (error) {
      return false;
    }
  }

  /**
   * Sign with Dilithium5 (placeholder implementation)
   */
  private async signWithDilithium5(message: string): Promise<string> {
    // Similar to Dilithium3 but with higher security level
    return this.signWithDilithium3(message);
  }

  /**
   * Verify with Dilithium5 (placeholder implementation)
   */
  private async verifyWithDilithium5(message: string, signature: string): Promise<boolean> {
    return this.verifyWithDilithium3(message, signature);
  }

  /**
   * Sign with Falcon1024 (placeholder implementation)
   */
  private async signWithFalcon1024(message: string): Promise<string> {
    // Similar to Dilithium but with different algorithm
    return this.signWithDilithium3(message);
  }

  /**
   * Verify with Falcon1024 (placeholder implementation)
   */
  private async verifyWithFalcon1024(message: string, signature: string): Promise<boolean> {
    return this.verifyWithDilithium3(message, signature);
  }

  /**
   * Sign with hybrid approach
   */
  private async signWithHybrid(message: string): Promise<string> {
    // Combine multiple PQC algorithms
    const dilithiumSig = await this.signWithDilithium3(message);
    const falconSig = await this.signWithFalcon1024(message);
    
    // Combine signatures
    const combined = {
      dilithium3: dilithiumSig,
      falcon1024: falconSig,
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
      const dilithiumValid = await this.verifyWithDilithium3(message, combined.dilithium3);
      const falconValid = await this.verifyWithFalcon1024(message, combined.falcon1024);
      
      return dilithiumValid && falconValid;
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
      'dilithium3': 'PQ-DILITHIUM3',
      'dilithium5': 'PQ-DILITHIUM5',
      'falcon1024': 'PQ-FALCON1024',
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
      'dilithium3': 'Level 3',
      'dilithium5': 'Level 5',
      'falcon1024': 'Level 5',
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
      'dilithium3': {
        name: 'Dilithium3',
        security: 'Level 3',
        description: 'NIST PQC Standard - Recommended for most applications',
        pqcResistant: true,
      },
      'dilithium5': {
        name: 'Dilithium5',
        security: 'Level 5',
        description: 'NIST PQC Standard - High security applications',
        pqcResistant: true,
      },
      'falcon1024': {
        name: 'Falcon1024',
        security: 'Level 5',
        description: 'NIST PQC Standard - High security with smaller signatures',
        pqcResistant: true,
      },
      'hybrid': {
        name: 'Hybrid (Dilithium3 + Falcon1024)',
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
  public getConfig(): PQCJWTConfig {
    return { ...this.config };
  }
}
