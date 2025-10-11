export interface AuditLog {
  id: string;
  userId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  details: any;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}

export interface AuditLogger {
  log(auditLog: Omit<AuditLog, 'id' | 'timestamp'>): Promise<void>;
  findByUserId(userId: string): Promise<AuditLog[]>;
  findByAction(action: string): Promise<AuditLog[]>;
}

export class ConsoleAuditLogger implements AuditLogger {
  async log(auditLog: Omit<AuditLog, 'id' | 'timestamp'>): Promise<void> {
    const log: AuditLog = {
      id: crypto.randomUUID(),
      timestamp: new Date(),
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
      userAgent: log.userAgent
    });
  }

  async findByUserId(userId: string): Promise<AuditLog[]> {
    // TODO: Implementar busca em banco de dados
    console.log(`🔍 Finding audit logs for user: ${userId}`);
    return [];
  }

  async findByAction(action: string): Promise<AuditLog[]> {
    // TODO: Implementar busca em banco de dados
    console.log(`🔍 Finding audit logs for action: ${action}`);
    return [];
  }
}
