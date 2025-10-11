import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id'),
  action: text('action').notNull(), // USER_LOGIN, USER_REGISTER, PASSWORD_CHANGE, etc.
  resource: text('resource').notNull(), // User, Auth, etc.
  resourceId: text('resource_id').notNull(),
  details: text('details', { mode: 'json' }).$type<Record<string, any>>(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
}, (table) => ({
  userIdIdx: index('audit_logs_user_id_idx').on(table.userId),
  actionIdx: index('audit_logs_action_idx').on(table.action),
  resourceIdx: index('audit_logs_resource_idx').on(table.resource),
  timestampIdx: index('audit_logs_timestamp_idx').on(table.timestamp),
  compositeIdx: index('audit_logs_user_action_idx').on(table.userId, table.action),
}));

// Zod schemas for validation
export const insertAuditLogSchema = createInsertSchema(auditLogs);
export const selectAuditLogSchema = createSelectSchema(auditLogs);

// TypeScript types
export type AuditLog = typeof auditLogs.$inferSelect;
export type NewAuditLog = typeof auditLogs.$inferInsert;

// Custom validation schemas
export const auditLogQuerySchema = z.object({
  userId: z.string().uuid().optional(),
  action: z.string().optional(),
  resource: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  limit: z.number().min(1).max(1000).default(100),
  offset: z.number().min(0).default(0),
  sortBy: z.enum(['timestamp', 'action', 'resource']).default('timestamp'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type AuditLogQuery = z.infer<typeof auditLogQuerySchema>;

// Audit log actions enum
export const AuditLogAction = {
  // User actions
  USER_REGISTER: 'USER_REGISTER',
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
  USER_UPDATE: 'USER_UPDATE',
  USER_DELETE: 'USER_DELETE',
  
  // Authentication actions
  PASSWORD_CHANGE: 'PASSWORD_CHANGE',
  PASSWORD_RESET_REQUEST: 'PASSWORD_RESET_REQUEST',
  PASSWORD_RESET_COMPLETE: 'PASSWORD_RESET_COMPLETE',
  EMAIL_VERIFICATION_SENT: 'EMAIL_VERIFICATION_SENT',
  EMAIL_VERIFICATION_COMPLETE: 'EMAIL_VERIFICATION_COMPLETE',
  
  // Token actions
  TOKEN_REFRESH: 'TOKEN_REFRESH',
  TOKEN_REVOKE: 'TOKEN_REVOKE',
  
  // Security actions
  LOGIN_FAILED: 'LOGIN_FAILED',
  SUSPICIOUS_ACTIVITY: 'SUSPICIOUS_ACTIVITY',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  
  // System actions
  SYSTEM_STARTUP: 'SYSTEM_STARTUP',
  SYSTEM_SHUTDOWN: 'SYSTEM_SHUTDOWN',
  CONFIGURATION_CHANGE: 'CONFIGURATION_CHANGE',
} as const;

export type AuditLogActionType = typeof AuditLogAction[keyof typeof AuditLogAction];

// Audit log resources enum
export const AuditLogResource = {
  USER: 'User',
  AUTH: 'Auth',
  TOKEN: 'Token',
  SYSTEM: 'System',
  CONFIG: 'Config',
} as const;

export type AuditLogResourceType = typeof AuditLogResource[keyof typeof AuditLogResource];
