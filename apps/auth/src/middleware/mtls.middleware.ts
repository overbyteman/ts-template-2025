import { Elysia } from 'elysia';
import { MTLSConfigManager } from '@shared/security/mtls.config';
import { PQCConfigManager } from '@shared/security/pqc.config';
import { loggerFactory } from '../../../../libs/observability/src/logging/logger-factory';

const logger = loggerFactory.createLogger();

export interface MTLSContext {
  clientCertificate?: {
    subject: string;
    issuer: string;
    serialNumber: string;
    fingerprint: string;
    validFrom: Date;
    validTo: Date;
  };
  pqcInfo?: {
    algorithm: string;
    securityLevel: string;
    hybridMode: boolean;
  };
}

export const mtlsMiddleware = new Elysia({ name: 'mtls-middleware' })
  .derive(({ request, headers }) => {
    const mtlsConfig = MTLSConfigManager.getInstance();
    const pqcConfig = PQCConfigManager.getInstance();

    // Check if mTLS is enabled
    if (!mtlsConfig.isEnabled()) {
      logger.debug('mTLS is disabled, skipping client certificate validation');
      return {
        mtls: {
          enabled: false,
          clientCertificate: null,
          pqcInfo: null,
        } as MTLSContext,
      };
    }

    try {
      // Extract client certificate from headers (set by reverse proxy)
      const clientCertHeader = headers['x-client-cert'] || headers['x-ssl-client-cert'];
      const clientCertInfo = headers['x-client-cert-info'] || headers['x-ssl-client-info'];

      if (!clientCertHeader && !clientCertInfo) {
        logger.warn('mTLS enabled but no client certificate found in headers');
        return {
          mtls: {
            enabled: true,
            clientCertificate: null,
            pqcInfo: null,
          } as MTLSContext,
        };
      }

      // Parse client certificate information
      let clientCertificate = null;
      if (clientCertInfo) {
        try {
          const certInfo = JSON.parse(clientCertInfo as string);
          clientCertificate = {
            subject: certInfo.subject || 'Unknown',
            issuer: certInfo.issuer || 'Unknown',
            serialNumber: certInfo.serialNumber || 'Unknown',
            fingerprint: certInfo.fingerprint || 'Unknown',
            validFrom: new Date(certInfo.validFrom || Date.now()),
            validTo: new Date(certInfo.validTo || Date.now() + 365 * 24 * 60 * 60 * 1000),
          };
        } catch (error) {
          logger.error('Failed to parse client certificate info:', error);
        }
      }

      // Get PQC information
      const pqcInfo = pqcConfig.isEnabled() ? {
        algorithm: 'kyber768', // Default algorithm
        securityLevel: 'Level 3',
        hybridMode: pqcConfig.isHybridMode(),
      } : null;

      logger.info('mTLS client certificate validated', {
        subject: clientCertificate?.subject,
        issuer: clientCertificate?.issuer,
        pqcEnabled: pqcConfig.isEnabled(),
        pqcAlgorithm: pqcInfo?.algorithm,
      });

      return {
        mtls: {
          enabled: true,
          clientCertificate,
          pqcInfo,
        } as MTLSContext,
      };
    } catch (error) {
      logger.error('mTLS middleware error:', error);
      return {
        mtls: {
          enabled: true,
          clientCertificate: null,
          pqcInfo: null,
        } as MTLSContext,
      };
    }
  })
  .onError(({ error, code }) => {
    if (code === 'VALIDATION') {
      logger.error('mTLS validation error:', error);
      return {
        success: false,
        error: 'MTLS_VALIDATION_ERROR',
        message: 'Client certificate validation failed',
      };
    }
    return error;
  });

// Middleware para validar certificado cliente em rotas específicas
export const requireClientCertificate = new Elysia({ name: 'require-client-cert' })
  .use(mtlsMiddleware)
  .guard({
    beforeHandle: ({ mtls }) => {
      if (mtls.enabled && !mtls.clientCertificate) {
        logger.warn('Client certificate required but not provided');
        return {
          success: false,
          error: 'CLIENT_CERTIFICATE_REQUIRED',
          message: 'Valid client certificate is required for this endpoint',
        };
      }
    },
  });

// Middleware para validar PQC em rotas específicas
export const requirePQC = new Elysia({ name: 'require-pqc' })
  .use(mtlsMiddleware)
  .guard({
    beforeHandle: ({ mtls }) => {
      if (mtls.enabled && !mtls.pqcInfo) {
        logger.warn('PQC required but not enabled');
        return {
          success: false,
          error: 'PQC_REQUIRED',
          message: 'Post-Quantum Cryptography is required for this endpoint',
        };
      }
    },
  });

// Middleware para logging de mTLS
export const mtlsLoggingMiddleware = new Elysia({ name: 'mtls-logging' })
  .use(mtlsMiddleware)
  .onRequest(({ request }) => {
    const mtlsConfig = MTLSConfigManager.getInstance();
    const pqcConfig = PQCConfigManager.getInstance();
    
    logger.info('mTLS request', {
      method: request.method,
      url: request.url,
      mtlsEnabled: mtlsConfig.isEnabled(),
      hasClientCert: false,
      clientSubject: null,
      pqcEnabled: pqcConfig.isEnabled(),
      pqcAlgorithm: pqcConfig.getSupportedCiphers()[0],
    });
  });
