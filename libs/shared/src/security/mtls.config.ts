import { readFileSync } from 'fs';
import { join } from 'path';
import { loggerFactory } from '../../../observability/src/logging/logger-factory';

const logger = loggerFactory.createLogger();

export interface MTLSConfig {
  enabled: boolean;
  server: {
    key: string;
    cert: string;
    bundle: string;
  };
  client: {
    key: string;
    cert: string;
    bundle: string;
  };
  ca: {
    cert: string;
  };
  options: {
    requestCert: boolean;
    rejectUnauthorized: boolean;
    minVersion: string;
    maxVersion: string;
    ciphers: string[];
  };
}

export class MTLSConfigManager {
  private static instance: MTLSConfigManager;
  private config: MTLSConfig;

  private constructor() {
    this.config = this.loadConfig();
  }

  public static getInstance(): MTLSConfigManager {
    if (!MTLSConfigManager.instance) {
      MTLSConfigManager.instance = new MTLSConfigManager();
    }
    return MTLSConfigManager.instance;
  }

  private loadConfig(): MTLSConfig {
    // Handle both cases: running from root or from apps/auth directory
    const isInAuthDir = process.cwd().endsWith('apps/auth');
    const certsPath = isInAuthDir 
      ? join(process.cwd(), 'certs')
      : join(process.cwd(), 'certs'); // In Docker, certs are mounted at /app/certs
    
    try {
      return {
        enabled: process.env.MTLS_ENABLED === 'true',
        server: {
          key: readFileSync(join(certsPath, 'server-key.pem'), 'utf8'),
          cert: readFileSync(join(certsPath, 'server-cert.pem'), 'utf8'),
          bundle: readFileSync(join(certsPath, 'server-bundle.pem'), 'utf8'),
        },
        client: {
          key: readFileSync(join(certsPath, 'client-key.pem'), 'utf8'),
          cert: readFileSync(join(certsPath, 'client-cert.pem'), 'utf8'),
          bundle: readFileSync(join(certsPath, 'client-bundle.pem'), 'utf8'),
        },
        ca: {
          cert: readFileSync(join(certsPath, 'ca-cert.pem'), 'utf8'),
        },
        options: {
          requestCert: true,
          rejectUnauthorized: process.env.MTLS_REJECT_UNAUTHORIZED !== 'false',
          minVersion: process.env.MTLS_MIN_VERSION || 'TLSv1.2',
          maxVersion: process.env.MTLS_MAX_VERSION || 'TLSv1.3',
          ciphers: [
            'ECDHE-RSA-AES256-GCM-SHA384',
            'ECDHE-RSA-AES128-GCM-SHA256',
            'ECDHE-RSA-AES256-SHA384',
            'ECDHE-RSA-AES128-SHA256',
            'AES256-GCM-SHA384',
            'AES128-GCM-SHA256',
            'AES256-SHA256',
            'AES128-SHA256',
          ],
        },
      };
    } catch (error) {
      logger.warn('⚠️  mTLS certificates not found, mTLS will be disabled');
      return {
        enabled: false,
        server: { key: '', cert: '', bundle: '' },
        client: { key: '', cert: '', bundle: '' },
        ca: { cert: '' },
        options: {
          requestCert: false,
          rejectUnauthorized: false,
          minVersion: 'TLSv1.2',
          maxVersion: 'TLSv1.3',
          ciphers: [],
        },
      };
    }
  }

  public getConfig(): MTLSConfig {
    return this.config;
  }

  public isEnabled(): boolean {
    return this.config.enabled;
  }

  public getServerOptions() {
    if (!this.config.enabled) {
      return {};
    }

    return {
      key: this.config.server.key,
      cert: this.config.server.cert,
      ca: this.config.ca.cert,
      requestCert: this.config.options.requestCert,
      rejectUnauthorized: this.config.options.rejectUnauthorized,
      minVersion: this.config.options.minVersion,
      maxVersion: this.config.options.maxVersion,
      ciphers: this.config.options.ciphers.join(':'),
    };
  }

  public getTlsOptions() {
    if (!this.config.enabled) {
      return {};
    }

    return {
      key: this.config.server.key,
      cert: this.config.server.cert,
      ca: this.config.ca.cert,
      requestCert: this.config.options.requestCert,
      rejectUnauthorized: this.config.options.rejectUnauthorized,
      minVersion: this.config.options.minVersion,
      maxVersion: this.config.options.maxVersion,
      ciphers: this.config.options.ciphers.join(':'),
      // HTTP/2 configuration
      alpnProtocols: ['h2', 'http/1.1'], // HTTP/2 with fallback to HTTP/1.1
    };
  }

  public getClientOptions() {
    if (!this.config.enabled) {
      return {};
    }

    return {
      key: this.config.client.key,
      cert: this.config.client.cert,
      ca: this.config.ca.cert,
      rejectUnauthorized: this.config.options.rejectUnauthorized,
      minVersion: this.config.options.minVersion,
      maxVersion: this.config.options.maxVersion,
      ciphers: this.config.options.ciphers.join(':'),
    };
  }
}
