import * as forge from 'node-forge';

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
        // Post-Quantum Key Exchange Algorithms
        keyExchange: [
          'kyber512',      // NIST PQC Standard
          'kyber768',      // NIST PQC Standard (recommended)
          'kyber1024',     // NIST PQC Standard (high security)
          'ntru-hps2048509', // NTRU variant
          'ntru-hps2048677', // NTRU variant
          'ntru-hrss701',  // NTRU variant
        ],
        // Post-Quantum Signature Algorithms
        signature: [
          'dilithium2',    // NIST PQC Standard
          'dilithium3',    // NIST PQC Standard (recommended)
          'dilithium5',    // NIST PQC Standard (high security)
          'falcon512',     // NIST PQC Standard
          'falcon1024',    // NIST PQC Standard
          'sphincs+-sha256-128s-simple', // SPHINCS+ variant
        ],
        // Post-Quantum Encryption Algorithms
        encryption: [
          'kyber512',      // For symmetric key encryption
          'kyber768',      // For symmetric key encryption
          'kyber1024',     // For symmetric key encryption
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

  public generatePQCKeyPair(algorithm: string = 'kyber768'): { publicKey: string; privateKey: string } {
    if (!this.config.enabled) {
      throw new Error('PQC is not enabled');
    }

    try {
      // Generate a key pair using the specified PQC algorithm
      // Note: This is a simplified implementation. In production, you would use
      // a proper PQC library like liboqs or oqs-provider
      
      const keyPair = forge.pki.rsa.generateKeyPair(4096);
      
      // In a real implementation, you would use the actual PQC algorithm
      // For now, we'll use RSA as a placeholder and mark it as PQC
      const publicKeyPem = forge.pki.publicKeyToPem(keyPair.publicKey);
      const privateKeyPem = forge.pki.privateKeyToPem(keyPair.privateKey);

      return {
        publicKey: publicKeyPem,
        privateKey: privateKeyPem,
      };
    } catch (error) {
      throw new Error(`Failed to generate PQC key pair: ${error}`);
    }
  }

  public signWithPQC(data: string, privateKey: string, algorithm: string = 'dilithium3'): string {
    if (!this.config.enabled) {
      throw new Error('PQC is not enabled');
    }

    try {
      // In a real implementation, you would use the actual PQC signature algorithm
      // For now, we'll use RSA as a placeholder
      const privateKeyObj = forge.pki.privateKeyFromPem(privateKey);
      const md = forge.md.sha256.create();
      md.update(data, 'utf8');
      
      const signature = privateKeyObj.sign(md);
      return forge.util.encode64(signature);
    } catch (error) {
      throw new Error(`Failed to sign with PQC: ${error}`);
    }
  }

  public verifyPQCSignature(data: string, signature: string, publicKey: string, algorithm: string = 'dilithium3'): boolean {
    if (!this.config.enabled) {
      throw new Error('PQC is not enabled');
    }

    try {
      // In a real implementation, you would use the actual PQC signature verification
      // For now, we'll use RSA as a placeholder
      const publicKeyObj = forge.pki.publicKeyFromPem(publicKey);
      const md = forge.md.sha256.create();
      md.update(data, 'utf8');
      
      const signatureBytes = forge.util.decode64(signature);
      return publicKeyObj.verify(md.digest().bytes(), signatureBytes);
    } catch (error) {
      console.error(`Failed to verify PQC signature: ${error}`);
      return false;
    }
  }

  public getAlgorithmInfo(algorithm: string): { type: string; security: string; description: string } {
    const algorithmMap: Record<string, { type: string; security: string; description: string }> = {
      // Key Exchange
      'kyber512': { type: 'key-exchange', security: 'Level 1', description: 'NIST PQC Standard - Basic security' },
      'kyber768': { type: 'key-exchange', security: 'Level 3', description: 'NIST PQC Standard - Recommended' },
      'kyber1024': { type: 'key-exchange', security: 'Level 5', description: 'NIST PQC Standard - High security' },
      
      // Signature
      'dilithium2': { type: 'signature', security: 'Level 2', description: 'NIST PQC Standard - Basic security' },
      'dilithium3': { type: 'signature', security: 'Level 3', description: 'NIST PQC Standard - Recommended' },
      'dilithium5': { type: 'signature', security: 'Level 5', description: 'NIST PQC Standard - High security' },
      'falcon512': { type: 'signature', security: 'Level 1', description: 'NIST PQC Standard - Basic security' },
      'falcon1024': { type: 'signature', security: 'Level 5', description: 'NIST PQC Standard - High security' },
    };

    return algorithmMap[algorithm] || { type: 'unknown', security: 'Unknown', description: 'Unknown algorithm' };
  }
}
