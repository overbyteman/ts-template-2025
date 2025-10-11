import { AuditLogRepository, DrizzleAuditLogRepository } from '../repositories/audit-log-repository';
import { AuditLog, NewAuditLog, AuditLogQuery, AuditLogActionType, AuditLogResourceType } from '../database/schemas/audit-log.schema';

export interface AuditLogger {
  log(auditLog: Omit<NewAuditLog, 'id' | 'timestamp' | 'createdAt' | 'updatedAt'>): Promise<void>;
  findByUserId(userId: string, limit?: number, offset?: number): Promise<AuditLog[]>;
  findByAction(action: AuditLogActionType, limit?: number, offset?: number): Promise<AuditLog[]>;
  findByResource(resource: AuditLogResourceType, limit?: number, offset?: number): Promise<AuditLog[]>;
  findByDateRange(startDate: Date, endDate: Date, limit?: number, offset?: number): Promise<AuditLog[]>;
  query(query: AuditLogQuery): Promise<{ logs: AuditLog[]; total: number }>;
  deleteOldLogs(olderThan: Date): Promise<number>;
  getStats(): Promise<{
    totalLogs: number;
    logsByAction: Record<string, number>;
    logsByResource: Record<string, number>;
    logsByDay: Array<{ date: string; count: number }>;
  }>;
}

export class ConsoleAuditLogger implements AuditLogger {
  async log(auditLog: Omit<NewAuditLog, 'id' | 'timestamp' | 'createdAt' | 'updatedAt'>): Promise<void> {
    const log: AuditLog = {
      id: crypto.randomUUID(),
      timestamp: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
      ...auditLog
    };

    console.log(`🔍 Audit Log:`, {
      id: log.id,
      userId: log.userId,
      action: log.action,
      resource: log.resource,
      resourceId: log.resourceId,
      timestamp: log.timestamp.toISOString(),
      ipAddress: log.ipAddress,
      userAgent: log.userAgent,
      details: log.details
    });
  }

  async findByUserId(userId: string, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    console.log(`🔍 Finding audit logs for user: ${userId} (limit: ${limit}, offset: ${offset})`);
    return [];
  }

  async findByAction(action: AuditLogActionType, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    console.log(`🔍 Finding audit logs for action: ${action} (limit: ${limit}, offset: ${offset})`);
    return [];
  }

  async findByResource(resource: AuditLogResourceType, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    console.log(`🔍 Finding audit logs for resource: ${resource} (limit: ${limit}, offset: ${offset})`);
    return [];
  }

  async findByDateRange(startDate: Date, endDate: Date, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    console.log(`🔍 Finding audit logs from ${startDate.toISOString()} to ${endDate.toISOString()} (limit: ${limit}, offset: ${offset})`);
    return [];
  }

  async query(query: AuditLogQuery): Promise<{ logs: AuditLog[]; total: number }> {
    console.log(`🔍 Querying audit logs with filters:`, query);
    return { logs: [], total: 0 };
  }

  async deleteOldLogs(olderThan: Date): Promise<number> {
    console.log(`🔍 Deleting audit logs older than: ${olderThan.toISOString()}`);
    return 0;
  }

  async getStats(): Promise<{
    totalLogs: number;
    logsByAction: Record<string, number>;
    logsByResource: Record<string, number>;
    logsByDay: Array<{ date: string; count: number }>;
  }> {
    console.log(`🔍 Getting audit log statistics`);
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
    this.repository = repository || new DrizzleAuditLogRepository();
  }

  async log(auditLog: Omit<NewAuditLog, 'id' | 'timestamp' | 'createdAt' | 'updatedAt'>): Promise<void> {
    try {
      const newAuditLog: NewAuditLog = {
        ...auditLog,
        timestamp: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const savedLog = await this.repository.create(newAuditLog);
      
      console.log(`🔍 Audit Log saved:`, {
        id: savedLog.id,
        userId: savedLog.userId,
        action: savedLog.action,
        resource: savedLog.resource,
        resourceId: savedLog.resourceId,
        timestamp: savedLog.timestamp.toISOString(),
        ipAddress: savedLog.ipAddress,
        userAgent: savedLog.userAgent
      });
    } catch (error) {
      console.error('❌ Failed to save audit log:', error);
      // Fallback to console logging
      const consoleLogger = new ConsoleAuditLogger();
      await consoleLogger.log(auditLog);
    }
  }

  async findByUserId(userId: string, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    try {
      return await this.repository.findByUserId(userId, limit, offset);
    } catch (error) {
      console.error('❌ Failed to find audit logs by user ID:', error);
      return [];
    }
  }

  async findByAction(action: AuditLogActionType, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    try {
      return await this.repository.findByAction(action, limit, offset);
    } catch (error) {
      console.error('❌ Failed to find audit logs by action:', error);
      return [];
    }
  }

  async findByResource(resource: AuditLogResourceType, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    try {
      return await this.repository.findByResource(resource, limit, offset);
    } catch (error) {
      console.error('❌ Failed to find audit logs by resource:', error);
      return [];
    }
  }

  async findByDateRange(startDate: Date, endDate: Date, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    try {
      return await this.repository.findByDateRange(startDate, endDate, limit, offset);
    } catch (error) {
      console.error('❌ Failed to find audit logs by date range:', error);
      return [];
    }
  }

  async query(query: AuditLogQuery): Promise<{ logs: AuditLog[]; total: number }> {
    try {
      return await this.repository.query(query);
    } catch (error) {
      console.error('❌ Failed to query audit logs:', error);
      return { logs: [], total: 0 };
    }
  }

  async deleteOldLogs(olderThan: Date): Promise<number> {
    try {
      return await this.repository.deleteOldLogs(olderThan);
    } catch (error) {
      console.error('❌ Failed to delete old audit logs:', error);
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
      return await this.repository.getStats();
    } catch (error) {
      console.error('❌ Failed to get audit log stats:', error);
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
      userId,
      action: 'USER_REGISTER' as AuditLogActionType,
      resource: 'User' as AuditLogResourceType,
      resourceId: userId,
      details: { email },
      ipAddress,
      userAgent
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
      userId,
      action: 'USER_LOGIN' as AuditLogActionType,
      resource: 'User' as AuditLogResourceType,
      resourceId: userId,
      details: { email },
      ipAddress,
      userAgent
    });
  }

  static async logUserLogout(
    auditLogger: AuditLogger,
    userId: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await auditLogger.log({
      userId,
      action: 'USER_LOGOUT' as AuditLogActionType,
      resource: 'User' as AuditLogResourceType,
      resourceId: userId,
      details: {},
      ipAddress,
      userAgent
    });
  }

  static async logPasswordChange(
    auditLogger: AuditLogger,
    userId: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await auditLogger.log({
      userId,
      action: 'PASSWORD_CHANGE' as AuditLogActionType,
      resource: 'Auth' as AuditLogResourceType,
      resourceId: userId,
      details: {},
      ipAddress,
      userAgent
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
      userId: undefined, // No user ID for failed login
      action: 'LOGIN_FAILED' as AuditLogActionType,
      resource: 'Auth' as AuditLogResourceType,
      resourceId: email,
      details: { email, reason },
      ipAddress,
      userAgent
    });
  }

  static async logTokenRefresh(
    auditLogger: AuditLogger,
    userId: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await auditLogger.log({
      userId,
      action: 'TOKEN_REFRESH' as AuditLogActionType,
      resource: 'Token' as AuditLogResourceType,
      resourceId: userId,
      details: {},
      ipAddress,
      userAgent
    });
  }
}