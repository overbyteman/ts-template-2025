import { Elysia } from "elysia";
import { ResponseUtil } from '@shared/utils/response.util';
import { container } from '../../infrastructure/container';

export const auditRoutes = new Elysia({ prefix: "/audit" })
  .get("/logs", async ({ query, set }) => {
    try {
      const auditLogger = container.auditLogger;
      
      // Parse and validate query parameters
      const queryParams = {
        userId: query.userId as string,
        action: query.action as string,
        resource: query.resource as string,
        startDate: query.startDate ? new Date(query.startDate as string) : undefined,
        endDate: query.endDate ? new Date(query.endDate as string) : undefined,
        limit: query.limit ? parseInt(query.limit as string) : 100,
        offset: query.offset ? parseInt(query.offset as string) : 0,
        sortBy: (query.sortBy as string) || 'timestamp',
        sortOrder: (query.sortOrder as string) || 'desc',
      };

      const result = await auditLogger.query(queryParams);
      
      const response = ResponseUtil.success(
        {
          logs: result.logs,
          pagination: {
            total: result.total,
            limit: queryParams.limit,
            offset: queryParams.offset,
            hasMore: result.logs.length === queryParams.limit
          }
        },
        "Audit logs retrieved successfully"
      );
      
      set.status = 200;
      return response;
    } catch (error) {
      const response = ResponseUtil.error(
        error instanceof Error ? error.message : "Failed to retrieve audit logs",
        "Failed to retrieve audit logs",
        400
      );
      
      set.status = 400;
      return response;
    }
  }, {
    detail: {
      tags: ['Audit'],
      summary: 'Get audit logs',
      description: 'Retrieve audit logs with optional filtering and pagination',
      query: {
        type: 'object',
        properties: {
          userId: { type: 'string', format: 'uuid', description: 'Filter by user ID' },
          action: { type: 'string', description: 'Filter by action type' },
          resource: { type: 'string', description: 'Filter by resource type' },
          startDate: { type: 'string', format: 'date-time', description: 'Filter logs from this date' },
          endDate: { type: 'string', format: 'date-time', description: 'Filter logs until this date' },
          limit: { type: 'number', minimum: 1, maximum: 1000, default: 100, description: 'Number of logs to return' },
          offset: { type: 'number', minimum: 0, default: 0, description: 'Number of logs to skip' },
          sortBy: { type: 'string', enum: ['timestamp', 'action', 'resource'], default: 'timestamp', description: 'Field to sort by' },
          sortOrder: { type: 'string', enum: ['asc', 'desc'], default: 'desc', description: 'Sort order' }
        }
      },
      responses: {
        200: {
          description: 'Audit logs retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'object',
                    properties: {
                      logs: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            id: { type: 'string' },
                            userId: { type: 'string' },
                            action: { type: 'string' },
                            resource: { type: 'string' },
                            resourceId: { type: 'string' },
                            details: { type: 'object' },
                            ipAddress: { type: 'string' },
                            userAgent: { type: 'string' },
                            timestamp: { type: 'string', format: 'date-time' }
                          }
                        }
                      },
                      pagination: {
                        type: 'object',
                        properties: {
                          total: { type: 'number' },
                          limit: { type: 'number' },
                          offset: { type: 'number' },
                          hasMore: { type: 'boolean' }
                        }
                      }
                    }
                  },
                  message: { type: 'string' }
                }
              }
            }
          }
        },
        400: {
          description: 'Bad request - invalid query parameters',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  error: { type: 'string' },
                  message: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  })
  .get("/logs/user/:userId", async ({ params, query, set }) => {
    try {
      const auditLogger = container.auditLogger;
      const limit = query.limit ? parseInt(query.limit as string) : 100;
      const offset = query.offset ? parseInt(query.offset as string) : 0;
      
      const logs = await auditLogger.findByUserId(params.userId, limit, offset);
      
      const response = ResponseUtil.success(
        { logs },
        "User audit logs retrieved successfully"
      );
      
      set.status = 200;
      return response;
    } catch (error) {
      const response = ResponseUtil.error(
        error instanceof Error ? error.message : "Failed to retrieve user audit logs",
        "Failed to retrieve user audit logs",
        400
      );
      
      set.status = 400;
      return response;
    }
  }, {
    detail: {
      tags: ['Audit'],
      summary: 'Get audit logs for a specific user',
      description: 'Retrieve audit logs for a specific user with pagination',
      params: {
        type: 'object',
        properties: {
          userId: { type: 'string', format: 'uuid', description: 'User ID' }
        },
        required: ['userId']
      },
      query: {
        type: 'object',
        properties: {
          limit: { type: 'number', minimum: 1, maximum: 1000, default: 100 },
          offset: { type: 'number', minimum: 0, default: 0 }
        }
      },
      responses: {
        200: {
          description: 'User audit logs retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'object',
                    properties: {
                      logs: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            id: { type: 'string' },
                            userId: { type: 'string' },
                            action: { type: 'string' },
                            resource: { type: 'string' },
                            resourceId: { type: 'string' },
                            details: { type: 'object' },
                            ipAddress: { type: 'string' },
                            userAgent: { type: 'string' },
                            timestamp: { type: 'string', format: 'date-time' }
                          }
                        }
                      }
                    }
                  },
                  message: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  })
  .get("/stats", async ({ set }) => {
    try {
      const auditLogger = container.auditLogger;
      const stats = await auditLogger.getStats();
      
      const response = ResponseUtil.success(
        { stats },
        "Audit log statistics retrieved successfully"
      );
      
      set.status = 200;
      return response;
    } catch (error) {
      const response = ResponseUtil.error(
        error instanceof Error ? error.message : "Failed to retrieve audit log statistics",
        "Failed to retrieve audit log statistics",
        400
      );
      
      set.status = 400;
      return response;
    }
  }, {
    detail: {
      tags: ['Audit'],
      summary: 'Get audit log statistics',
      description: 'Retrieve statistics about audit logs including counts by action, resource, and daily trends',
      responses: {
        200: {
          description: 'Audit log statistics retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'object',
                    properties: {
                      stats: {
                        type: 'object',
                        properties: {
                          totalLogs: { type: 'number' },
                          logsByAction: { type: 'object' },
                          logsByResource: { type: 'object' },
                          logsByDay: {
                            type: 'array',
                            items: {
                              type: 'object',
                              properties: {
                                date: { type: 'string' },
                                count: { type: 'number' }
                              }
                            }
                          }
                        }
                      }
                    }
                  },
                  message: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  })
  .delete("/logs/cleanup", async ({ query, set }) => {
    try {
      const auditLogger = container.auditLogger;
      
      // Default to 90 days ago if no date provided
      const daysToKeep = query.days ? parseInt(query.days as string) : 90;
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
      
      const deletedCount = await auditLogger.deleteOldLogs(cutoffDate);
      
      const response = ResponseUtil.success(
        { 
          deletedCount,
          cutoffDate: cutoffDate.toISOString(),
          daysToKeep
        },
        `Successfully deleted ${deletedCount} old audit logs`
      );
      
      set.status = 200;
      return response;
    } catch (error) {
      const response = ResponseUtil.error(
        error instanceof Error ? error.message : "Failed to cleanup old audit logs",
        "Failed to cleanup old audit logs",
        400
      );
      
      set.status = 400;
      return response;
    }
  }, {
    detail: {
      tags: ['Audit'],
      summary: 'Cleanup old audit logs',
      description: 'Delete audit logs older than specified number of days',
      query: {
        type: 'object',
        properties: {
          days: { type: 'number', minimum: 1, default: 90, description: 'Number of days to keep logs' }
        }
      },
      responses: {
        200: {
          description: 'Old audit logs deleted successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean' },
                  data: {
                    type: 'object',
                    properties: {
                      deletedCount: { type: 'number' },
                      cutoffDate: { type: 'string', format: 'date-time' },
                      daysToKeep: { type: 'number' }
                    }
                  },
                  message: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  });
