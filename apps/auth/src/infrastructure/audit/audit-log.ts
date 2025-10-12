import { Database, AuditLog, NewAuditLog } from '../database/schema';
import { AuditLogRepository } from '../repositories/audit-log.repository';
import { logger } from '../logging/enhanced-logger';

export interface AuditLogger {
  log(auditLog: Omit<NewAuditLog, 'id' | 'timestamp' | 'created_at' | 'updated_at'>): Promise<void>;
  findByUserId(userId: string, limit?: number, offset?: number): Promise<AuditLog[]>;
  findByAction(action: string, limit?: number, offset?: number): Promise<AuditLog[]>;
  findByResource(resource: string, limit?: number, offset?: number): Promise<AuditLog[]>;
  findByDateRange(startDate: Date, endDate: Date, limit?: number, offset?: number): Promise<AuditLog[]>;
  query(query: any): Promise<{ logs: AuditLog[]; total: number }>;
  deleteOldLogs(olderThan: Date): Promise<number>;
  getStats(): Promise<{
    totalLogs: number;
    logsByAction: Record<string, number>;
    logsByResource: Record<string, number>;
    logsByDay: Array<{ date: string; count: number }>;
  }>;
}

export class ConsoleAuditLogger implements AuditLogger {
  async log(auditLog: Omit<NewAuditLog, 'id' | 'timestamp' | 'created_at' | 'updated_at'>): Promise<void> {
    const log: AuditLog = {
      id: crypto.randomUUID(),
      timestamp: new Date(),
      created_at: new Date(),
      updated_at: new Date(),
      ...auditLog
    };

    console.log(`🔍 Audit Log:`, {
      id: log.id,
      user_id: log.user_id,
      action: log.action,
      resource: log.resource,
      resource_id: log.resource_id,
      timestamp: log.timestamp.toISOString(),
      ip_address: log.ip_address,
      user_agent: log.user_agent,
      details: log.details
    });
  }

  async findByUserId(userId: string, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    logger.info(`🔍 Finding audit logs for user: ${userId} (limit: ${limit}, offset: ${offset})`);
    return [];
  }

  async findByAction(action: string, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    logger.info(`🔍 Finding audit logs for action: ${action} (limit: ${limit}, offset: ${offset})`);
    return [];
  }

  async findByResource(resource: string, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    logger.info(`🔍 Finding audit logs for resource: ${resource} (limit: ${limit}, offset: ${offset})`);
    return [];
  }

  async findByDateRange(startDate: Date, endDate: Date, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    logger.info(`🔍 Finding audit logs from ${startDate.toISOString()} to ${endDate.toISOString()} (limit: ${limit}, offset: ${offset})`);
    return [];
  }

  async query(query: any): Promise<{ logs: AuditLog[]; total: number }> {
    logger.info(`🔍 Querying audit logs with filters:`, { data: query });
    return { logs: [], total: 0 };
  }

  async deleteOldLogs(olderThan: Date): Promise<number> {
    logger.info(`🔍 Deleting audit logs older than: ${olderThan.toISOString()}`);
    return 0;
  }

  async getStats(): Promise<{
    totalLogs: number;
    logsByAction: Record<string, number>;
    logsByResource: Record<string, number>;
    logsByDay: Array<{ date: string; count: number }>;
  }> {
    logger.info(`🔍 Getting audit log statistics`);
    return {
      totalLogs: 0,
      logsByAction: {},
      logsByResource: {},
      logsByDay: []
    };
  }
}

export class DatabaseAuditLogger implements AuditLogger {
  private repository: AuditLogRepository;

  constructor(repository?: AuditLogRepository) {
    this.repository = repository || new AuditLogRepository();
  }

  async log(auditLog: Omit<NewAuditLog, 'id' | 'timestamp' | 'created_at' | 'updated_at'>): Promise<void> {
    try {
      logger.info(`🔍 DatabaseAuditLogger.log called with:`, { data: auditLog });
      const savedLog = await this.repository.create(auditLog);
      console.log(`🔍 Audit Log saved:`, {
        id: savedLog.id,
        user_id: savedLog.user_id,
        action: savedLog.action,
        resource: savedLog.resource,
        resource_id: savedLog.resource_id,
        timestamp: savedLog.timestamp.toISOString(),
        ip_address: savedLog.ip_address,
        user_agent: savedLog.user_agent
      });
    } catch (error) {
      logger.error('❌ Failed to save audit log:', error);
      // Fallback to console logging
      const consoleLogger = new ConsoleAuditLogger();
      await consoleLogger.log(auditLog);
    }
  }

  async findByUserId(userId: string, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    try {
      logger.info(`🔍 Finding audit logs for user: ${userId}`);
      return await this.repository.findByUserId(userId, limit, offset);
    } catch (error) {
      logger.error('❌ Failed to find audit logs by user ID:', error);
      return [];
    }
  }

  async findByAction(action: string, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    try {
      logger.info(`🔍 Finding audit logs for action: ${action}`);
      return await this.repository.findByAction(action, limit, offset);
    } catch (error) {
      logger.error('❌ Failed to find audit logs by action:', error);
      return [];
    }
  }

  async findByResource(resource: string, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    try {
      logger.info(`🔍 Finding audit logs for resource: ${resource}`);
      return await this.repository.findByResource(resource, limit, offset);
    } catch (error) {
      logger.error('❌ Failed to find audit logs by resource:', error);
      return [];
    }
  }

  async findByDateRange(startDate: Date, endDate: Date, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    try {
      logger.info(`🔍 Finding audit logs from ${startDate.toISOString()} to ${endDate.toISOString()}`);
      return await this.repository.findByDateRange(startDate, endDate, limit, offset);
    } catch (error) {
      logger.error('❌ Failed to find audit logs by date range:', error);
      return [];
    }
  }

  async query(query: any): Promise<{ logs: AuditLog[]; total: number }> {
    try {
      logger.info(`🔍 Querying audit logs with filters:`, { data: query });
      return await this.repository.query(query);
    } catch (error) {
      logger.error('❌ Failed to query audit logs:', error);
      return { logs: [], total: 0 };
    }
  }

  async deleteOldLogs(olderThan: Date): Promise<number> {
    try {
      logger.info(`🔍 Deleting audit logs older than: ${olderThan.toISOString()}`);
      return await this.repository.deleteOldLogs(olderThan);
    } catch (error) {
      logger.error('❌ Failed to delete old audit logs:', error);
      return 0;
    }
  }

  async getStats(): Promise<{
    totalLogs: number;
    logsByAction: Record<string, number>;
    logsByResource: Record<string, number>;
    logsByDay: Array<{ date: string; count: number }>;
  }> {
    try {
      logger.info(`🔍 Getting audit log statistics`);
      return await this.repository.getStats();
    } catch (error) {
      logger.error('❌ Failed to get audit log stats:', error);
      return {
        totalLogs: 0,
        logsByAction: {},
        logsByResource: {},
        logsByDay: []
      };
    }
  }
}

// Helper functions for common audit log actions
export class AuditLogHelper {
  static async logUserRegistration(
    auditLogger: AuditLogger,
    userId: string,
    email: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await auditLogger.log({
      user_id: userId,
      action: 'USER_REGISTER',
      resource: 'User',
      resource_id: userId,
      details: JSON.stringify({ email }),
      ip_address: ipAddress || null,
      user_agent: userAgent || null
    });
  }

  static async logUserLogin(
    auditLogger: AuditLogger,
    userId: string,
    email: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await auditLogger.log({
      user_id: userId,
      action: 'USER_LOGIN',
      resource: 'User',
      resource_id: userId,
      details: JSON.stringify({ email }),
      ip_address: ipAddress || null,
      user_agent: userAgent || null
    });
  }

  static async logUserLogout(
    auditLogger: AuditLogger,
    userId: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await auditLogger.log({
      user_id: userId,
      action: 'USER_LOGOUT',
      resource: 'User',
      resource_id: userId,
      details: JSON.stringify({}),
      ip_address: ipAddress || null,
      user_agent: userAgent || null
    });
  }

  static async logPasswordChange(
    auditLogger: AuditLogger,
    userId: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await auditLogger.log({
      user_id: userId,
      action: 'PASSWORD_CHANGE',
      resource: 'Auth',
      resource_id: userId,
      details: JSON.stringify({}),
      ip_address: ipAddress || null,
      user_agent: userAgent || null
    });
  }

  static async logLoginFailed(
    auditLogger: AuditLogger,
    email: string,
    reason: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await auditLogger.log({
      user_id: null, // No user ID for failed login
      action: 'LOGIN_FAILED',
      resource: 'Auth',
      resource_id: email,
      details: JSON.stringify({ email, reason }),
      ip_address: ipAddress || null,
      user_agent: userAgent || null
    });
  }

  static async logTokenRefresh(
    auditLogger: AuditLogger,
    userId: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await auditLogger.log({
      user_id: userId,
      action: 'TOKEN_REFRESH',
      resource: 'Token',
      resource_id: userId,
      details: JSON.stringify({}),
      ip_address: ipAddress || null,
      user_agent: userAgent || null
    });
  }
}