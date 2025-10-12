import { db } from '../database/connection';
import { AuditLog, NewAuditLog } from '../database/schema';

export class AuditLogRepository {
  async create(auditLog: Omit<NewAuditLog, 'id' | 'timestamp' | 'created_at' | 'updated_at'>): Promise<AuditLog> {
    const newAuditLog: NewAuditLog = {
      id: crypto.randomUUID(),
      timestamp: new Date(),
      created_at: new Date(),
      updated_at: new Date(),
      ...auditLog,
      // Ensure details is a JSON string
      details: typeof auditLog.details === 'string' ? auditLog.details : JSON.stringify(auditLog.details || {})
    };

    const result = await db.query(
      `INSERT INTO audit_logs (id, user_id, action, resource, resource_id, details, ip_address, user_agent, timestamp, created_at, updated_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) 
       RETURNING *`,
      [
        newAuditLog.id,
        newAuditLog.user_id,
        newAuditLog.action,
        newAuditLog.resource,
        newAuditLog.resource_id,
        newAuditLog.details,
        newAuditLog.ip_address,
        newAuditLog.user_agent,
        newAuditLog.timestamp,
        newAuditLog.created_at,
        newAuditLog.updated_at
      ]
    );

    return result.rows[0];
  }

  async findByUserId(userId: string, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    const result = await db.query(
      'SELECT * FROM audit_logs WHERE user_id = $1 ORDER BY timestamp DESC LIMIT $2 OFFSET $3',
      [userId, limit, offset]
    );
    return result.rows;
  }

  async findByAction(action: string, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    const result = await db.query(
      'SELECT * FROM audit_logs WHERE action = $1 ORDER BY timestamp DESC LIMIT $2 OFFSET $3',
      [action, limit, offset]
    );
    return result.rows;
  }

  async findByResource(resource: string, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    const result = await db.query(
      'SELECT * FROM audit_logs WHERE resource = $1 ORDER BY timestamp DESC LIMIT $2 OFFSET $3',
      [resource, limit, offset]
    );
    return result.rows;
  }

  async findByDateRange(startDate: Date, endDate: Date, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    const result = await db.query(
      'SELECT * FROM audit_logs WHERE timestamp BETWEEN $1 AND $2 ORDER BY timestamp DESC LIMIT $3 OFFSET $4',
      [startDate, endDate, limit, offset]
    );
    return result.rows;
  }

  async query(filters: {
    userId?: string;
    action?: string;
    resource?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
    sortBy?: string;
    sortOrder?: string;
  }): Promise<{ logs: AuditLog[]; total: number }> {
    const { userId, action, resource, startDate, endDate, limit = 100, offset = 0, sortBy = 'timestamp', sortOrder = 'desc' } = filters;
    
    let whereClause = '';
    const params: any[] = [];
    let paramIndex = 1;

    const conditions: string[] = [];
    
    if (userId) {
      conditions.push(`user_id = $${paramIndex++}`);
      params.push(userId);
    }
    
    if (action) {
      conditions.push(`action = $${paramIndex++}`);
      params.push(action);
    }
    
    if (resource) {
      conditions.push(`resource = $${paramIndex++}`);
      params.push(resource);
    }
    
    if (startDate) {
      conditions.push(`timestamp >= $${paramIndex++}`);
      params.push(startDate);
    }
    
    if (endDate) {
      conditions.push(`timestamp <= $${paramIndex++}`);
      params.push(endDate);
    }

    if (conditions.length > 0) {
      whereClause = `WHERE ${conditions.join(' AND ')}`;
    }

    // Get total count
    const countResult = await db.query(`SELECT COUNT(*) as total FROM audit_logs ${whereClause}`, params);
    const total = parseInt(countResult.rows[0].total);

    // Get logs with pagination
    const orderBy = `ORDER BY ${sortBy} ${sortOrder.toUpperCase()}`;
    const limitClause = `LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, offset);

    const logsResult = await db.query(
      `SELECT * FROM audit_logs ${whereClause} ${orderBy} ${limitClause}`,
      params
    );

    return {
      logs: logsResult.rows,
      total
    };
  }

  async deleteOldLogs(olderThan: Date): Promise<number> {
    const result = await db.query(
      'DELETE FROM audit_logs WHERE timestamp < $1',
      [olderThan]
    );
    return result.rowCount || 0;
  }

  async getStats(): Promise<{
    totalLogs: number;
    logsByAction: Record<string, number>;
    logsByResource: Record<string, number>;
    logsByDay: Array<{ date: string; count: number }>;
  }> {
    // Total logs
    const totalResult = await db.query('SELECT COUNT(*) as total FROM audit_logs');
    const totalLogs = parseInt(totalResult.rows[0].total);

    // Logs by action
    const actionResult = await db.query('SELECT action, COUNT(*) as count FROM audit_logs GROUP BY action');
    const logsByAction: Record<string, number> = {};
    actionResult.rows.forEach(row => {
      logsByAction[row.action] = parseInt(row.count);
    });

    // Logs by resource
    const resourceResult = await db.query('SELECT resource, COUNT(*) as count FROM audit_logs GROUP BY resource');
    const logsByResource: Record<string, number> = {};
    resourceResult.rows.forEach(row => {
      logsByResource[row.resource] = parseInt(row.count);
    });

    // Logs by day (last 30 days)
    const dayResult = await db.query(`
      SELECT DATE(timestamp) as date, COUNT(*) as count 
      FROM audit_logs 
      WHERE timestamp >= NOW() - INTERVAL '30 days'
      GROUP BY DATE(timestamp) 
      ORDER BY date DESC
    `);
    const logsByDay = dayResult.rows.map(row => ({
      date: row.date.toISOString().split('T')[0],
      count: parseInt(row.count)
    }));

    return {
      totalLogs,
      logsByAction,
      logsByResource,
      logsByDay
    };
  }
}
