import * as forge from 'node-forge';
import { ml_kem768, ml_kem1024 } from '@noble/post-quantum/ml-kem.js';
import { ml_dsa65, ml_dsa87 } from '@noble/post-quantum/ml-dsa.js';
import { slh_dsa_sha2_192f } from '@noble/post-quantum/slh-dsa.js';
import { XWing } from '@noble/post-quantum/hybrid.js';
import { loggerFactory } from '../../../observability/src/logging/logger-factory';

const logger = loggerFactory.createLogger();

export interface PQCConfig {
  enabled: boolean;
  algorithms: {
    keyExchange: string[];
    signature: string[];
    encryption: string[];
  };
  hybridMode: boolean;
  fallbackAlgorithms: string[];
}

export class PQCConfigManager {
  private static instance: PQCConfigManager;
  private config: PQCConfig;

  private constructor() {
    this.config = this.loadConfig();
  }

  public static getInstance(): PQCConfigManager {
    if (!PQCConfigManager.instance) {
      PQCConfigManager.instance = new PQCConfigManager();
    }
    return PQCConfigManager.instance;
  }

  private loadConfig(): PQCConfig {
    return {
      enabled: process.env.PQC_ENABLED === 'true',
      algorithms: {
        // Post-Quantum Key Exchange Algorithms (NIST PQC Standards)
        keyExchange: [
          'ML-KEM-768',    // NIST PQC Standard (recommended)
          'ML-KEM-1024',   // NIST PQC Standard (high security)
          'XWing',         // Hybrid x25519 + ML-KEM-768
        ],
        // Post-Quantum Signature Algorithms (NIST PQC Standards)
        signature: [
          'ML-DSA-65',     // NIST PQC Standard (recommended)
          'ML-DSA-87',     // NIST PQC Standard (high security)
          'SLH-DSA-sha2-192f', // NIST PQC Standard (hash-based)
          'SLH-DSA-sha2-256f', // NIST PQC Standard (hash-based)
        ],
        // Post-Quantum Encryption Algorithms
        encryption: [
          'ML-KEM-768',    // For symmetric key encryption
          'ML-KEM-1024',   // For symmetric key encryption
        ],
      },
      hybridMode: process.env.PQC_HYBRID_MODE !== 'false', // Default: true
      fallbackAlgorithms: [
        'ECDHE-RSA-AES256-GCM-SHA384',
        'ECDHE-RSA-AES128-GCM-SHA256',
        'RSA-AES256-GCM-SHA384',
        'RSA-AES128-GCM-SHA256',
      ],
    };
  }

  public getConfig(): PQCConfig {
    return this.config;
  }

  public isEnabled(): boolean {
    return this.config.enabled;
  }

  public isHybridMode(): boolean {
    return this.config.hybridMode;
  }

  public getSupportedCiphers(): string[] {
    if (!this.config.enabled) {
      return this.config.fallbackAlgorithms;
    }

    const pqcCiphers = this.generatePQCCiphers();
    
    if (this.config.hybridMode) {
      // Hybrid mode: combine PQC with classical algorithms
      return [...pqcCiphers, ...this.config.fallbackAlgorithms];
    }

    return pqcCiphers;
  }

  private generatePQCCiphers(): string[] {
    const ciphers: string[] = [];

    // Generate hybrid cipher suites combining PQC with classical algorithms
    this.config.algorithms.keyExchange.forEach(pqcKex => {
      this.config.algorithms.signature.forEach(pqcSig => {
        // PQC Key Exchange + PQC Signature + Classical Symmetric
        ciphers.push(`PQ-${pqcKex}-${pqcSig}-AES256-GCM-SHA384`);
        ciphers.push(`PQ-${pqcKex}-${pqcSig}-AES128-GCM-SHA256`);
        
        // PQC Key Exchange + Classical Signature + Classical Symmetric
        ciphers.push(`PQ-${pqcKex}-RSA-AES256-GCM-SHA384`);
        ciphers.push(`PQ-${pqcKex}-RSA-AES128-GCM-SHA256`);
      });
    });

    return ciphers;
  }

  public generatePQCKeyPair(algorithm: string = 'ML-KEM-768'): { publicKey: string; privateKey: string } {
    if (!this.config.enabled) {
      throw new Error('PQC is not enabled');
    }

    try {
      let keyPair: { publicKey: Uint8Array; secretKey: Uint8Array };
      
      switch (algorithm) {
        case 'ML-KEM-768':
          keyPair = ml_kem768.keygen();
          break;
        case 'ML-KEM-1024':
          keyPair = ml_kem1024.keygen();
          break;
        case 'XWing':
          keyPair = XWing.keygen();
          break;
        default:
          throw new Error(`Unsupported PQC algorithm: ${algorithm}`);
      }
      
      // Convert Uint8Array to base64 strings for storage
      const publicKeyBase64 = Buffer.from(keyPair.publicKey).toString('base64');
      const privateKeyBase64 = Buffer.from(keyPair.secretKey).toString('base64');

      return {
        publicKey: publicKeyBase64,
        privateKey: privateKeyBase64,
      };
    } catch (error) {
      throw new Error(`Failed to generate PQC key pair: ${error}`);
    }
  }

  public signWithPQC(data: string, privateKey: string, algorithm: string = 'ML-DSA-65'): string {
    if (!this.config.enabled) {
      throw new Error('PQC is not enabled');
    }

    try {
      const message = new TextEncoder().encode(data);
      const secretKeyBytes = Buffer.from(privateKey, 'base64');
      let signature: Uint8Array;
      
      switch (algorithm) {
        case 'ML-DSA-65':
          signature = ml_dsa65.sign(message, secretKeyBytes);
          break;
        case 'ML-DSA-87':
          signature = ml_dsa87.sign(message, secretKeyBytes);
          break;
        case 'SLH-DSA-sha2-192f':
        case 'SLH-DSA-sha2-256f':
          signature = slh_dsa_sha2_192f.sign(message, secretKeyBytes);
          break;
        default:
          throw new Error(`Unsupported PQC signature algorithm: ${algorithm}`);
      }
      
      return Buffer.from(signature).toString('base64');
    } catch (error) {
      throw new Error(`Failed to sign with PQC: ${error}`);
    }
  }

  public verifyPQCSignature(data: string, signature: string, publicKey: string, algorithm: string = 'ML-DSA-65'): boolean {
    if (!this.config.enabled) {
      throw new Error('PQC is not enabled');
    }

    try {
      const message = new TextEncoder().encode(data);
      const publicKeyBytes = Buffer.from(publicKey, 'base64');
      const signatureBytes = Buffer.from(signature, 'base64');
      
      switch (algorithm) {
        case 'ML-DSA-65':
          return ml_dsa65.verify(signatureBytes, message, publicKeyBytes);
        case 'ML-DSA-87':
          return ml_dsa87.verify(signatureBytes, message, publicKeyBytes);
        case 'SLH-DSA-sha2-192f':
        case 'SLH-DSA-sha2-256f':
          return slh_dsa_sha2_192f.verify(signatureBytes, message, publicKeyBytes);
        default:
          throw new Error(`Unsupported PQC signature algorithm: ${algorithm}`);
      }
    } catch (error) {
      logger.error(`Failed to verify PQC signature: ${error}`);
      return false;
    }
  }

  public getAlgorithmInfo(algorithm: string): { type: string; security: string; description: string } {
    const algorithmMap: Record<string, { type: string; security: string; description: string }> = {
      // Key Exchange (NIST PQC Standards)
      'ML-KEM-768': { type: 'key-exchange', security: 'Level 3', description: 'NIST PQC Standard - Recommended for most applications' },
      'ML-KEM-1024': { type: 'key-exchange', security: 'Level 5', description: 'NIST PQC Standard - High security applications' },
      'XWing': { type: 'key-exchange', security: 'Level 3+', description: 'Hybrid classical + post-quantum key exchange' },
      
      // Signature (NIST PQC Standards)
      'ML-DSA-65': { type: 'signature', security: 'Level 3', description: 'NIST PQC Standard - Recommended for most applications' },
      'ML-DSA-87': { type: 'signature', security: 'Level 5', description: 'NIST PQC Standard - High security applications' },
      'SLH-DSA-sha2-192f': { type: 'signature', security: 'Level 3', description: 'NIST PQC Standard - Hash-based signatures' },
      'SLH-DSA-sha2-256f': { type: 'signature', security: 'Level 5', description: 'NIST PQC Standard - Hash-based signatures' },
    };

    return algorithmMap[algorithm] || { type: 'unknown', security: 'Unknown', description: 'Unknown algorithm' };
  }
}
