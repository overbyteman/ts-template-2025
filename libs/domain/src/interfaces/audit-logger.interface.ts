// Interface para comportamentos de auditoria
export interface AuditLogEntry {
  id: string;
  userId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  details: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}

export interface AuditLogger {
  // Comportamento: registrar ação do usuário
  logUserAction(
    userId: string,
    action: string,
    resource: string,
    resourceId?: string,
    details?: Record<string, any>
  ): Promise<void>;
  
  // Comportamento: registrar tentativa de login
  logLoginAttempt(
    email: string,
    success: boolean,
    ipAddress?: string,
    userAgent?: string,
    details?: Record<string, any>
  ): Promise<void>;
  
  // Comportamento: registrar mudança de senha
  logPasswordChange(
    userId: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void>;
  
  // Comportamento: obter logs de auditoria
  getAuditLogs(
    userId?: string,
    action?: string,
    startDate?: Date,
    endDate?: Date,
    limit?: number
  ): Promise<AuditLogEntry[]>;
}
