import { eq, and, gte, lte, desc, asc, count, sql } from 'drizzle-orm';
import { db } from '../database/connection';
import { auditLogs, AuditLog, NewAuditLog, AuditLogQuery, AuditLogActionType, AuditLogResourceType } from '../database/schemas/audit-log.schema';

export interface AuditLogRepository {
  create(auditLog: NewAuditLog): Promise<AuditLog>;
  findById(id: string): Promise<AuditLog | null>;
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

export class DrizzleAuditLogRepository implements AuditLogRepository {
  async create(auditLog: NewAuditLog): Promise<AuditLog> {
    const [created] = await db.insert(auditLogs).values(auditLog).returning();
    return created;
  }

  async findById(id: string): Promise<AuditLog | null> {
    const [log] = await db.select().from(auditLogs).where(eq(auditLogs.id, id)).limit(1);
    return log || null;
  }

  async findByUserId(userId: string, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    return await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.userId, userId))
      .orderBy(desc(auditLogs.timestamp))
      .limit(limit)
      .offset(offset);
  }

  async findByAction(action: AuditLogActionType, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    return await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.action, action))
      .orderBy(desc(auditLogs.timestamp))
      .limit(limit)
      .offset(offset);
  }

  async findByResource(resource: AuditLogResourceType, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    return await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.resource, resource))
      .orderBy(desc(auditLogs.timestamp))
      .limit(limit)
      .offset(offset);
  }

  async findByDateRange(startDate: Date, endDate: Date, limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    return await db
      .select()
      .from(auditLogs)
      .where(and(
        gte(auditLogs.timestamp, startDate),
        lte(auditLogs.timestamp, endDate)
      ))
      .orderBy(desc(auditLogs.timestamp))
      .limit(limit)
      .offset(offset);
  }

  async query(query: AuditLogQuery): Promise<{ logs: AuditLog[]; total: number }> {
    const conditions = [];

    if (query.userId) {
      conditions.push(eq(auditLogs.userId, query.userId));
    }

    if (query.action) {
      conditions.push(eq(auditLogs.action, query.action));
    }

    if (query.resource) {
      conditions.push(eq(auditLogs.resource, query.resource));
    }

    if (query.startDate) {
      conditions.push(gte(auditLogs.timestamp, new Date(query.startDate)));
    }

    if (query.endDate) {
      conditions.push(lte(auditLogs.timestamp, new Date(query.endDate)));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Get total count
    const [totalResult] = await db
      .select({ count: count() })
      .from(auditLogs)
      .where(whereClause);
    
    const total = totalResult.count;

    // Get logs with pagination
    const orderBy = query.sortOrder === 'asc' 
      ? asc(auditLogs[query.sortBy])
      : desc(auditLogs[query.sortBy]);

    const logs = await db
      .select()
      .from(auditLogs)
      .where(whereClause)
      .orderBy(orderBy)
      .limit(query.limit)
      .offset(query.offset);

    return { logs, total };
  }

  async deleteOldLogs(olderThan: Date): Promise<number> {
    const result = await db
      .delete(auditLogs)
      .where(lte(auditLogs.timestamp, olderThan));
    
    return result.changes || 0;
  }

  async getStats(): Promise<{
    totalLogs: number;
    logsByAction: Record<string, number>;
    logsByResource: Record<string, number>;
    logsByDay: Array<{ date: string; count: number }>;
  }> {
    // Total logs
    const [totalResult] = await db
      .select({ count: count() })
      .from(auditLogs);
    
    const totalLogs = totalResult.count;

    // Logs by action
    const actionStats = await db
      .select({
        action: auditLogs.action,
        count: count()
      })
      .from(auditLogs)
      .groupBy(auditLogs.action);
    
    const logsByAction = actionStats.reduce((acc, stat) => {
      acc[stat.action] = stat.count;
      return acc;
    }, {} as Record<string, number>);

    // Logs by resource
    const resourceStats = await db
      .select({
        resource: auditLogs.resource,
        count: count()
      })
      .from(auditLogs)
      .groupBy(auditLogs.resource);
    
    const logsByResource = resourceStats.reduce((acc, stat) => {
      acc[stat.resource] = stat.count;
      return acc;
    }, {} as Record<string, number>);

    // Logs by day (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyStats = await db
      .select({
        date: sql<string>`DATE(${auditLogs.timestamp})`,
        count: count()
      })
      .from(auditLogs)
      .where(gte(auditLogs.timestamp, thirtyDaysAgo))
      .groupBy(sql`DATE(${auditLogs.timestamp})`)
      .orderBy(asc(sql`DATE(${auditLogs.timestamp})`));

    const logsByDay = dailyStats.map(stat => ({
      date: stat.date,
      count: stat.count
    }));

    return {
      totalLogs,
      logsByAction,
      logsByResource,
      logsByDay
    };
  }
}
