import { Resource } from './resource.vo';

// Value Object para Contexto de Ação (ABAC)
export interface ActionContextData {
  action: string;
  resource: Resource;
  environment: {
    time: Date;
    location?: string;
    ipAddress?: string;
    userAgent?: string;
    deviceId?: string;
  };
  user: {
    id: string;
    email: string;
    role: string;
    department?: string;
    location?: string;
    clearanceLevel?: number;
    isActive: boolean;
    permissions: string[];
    metadata: Record<string, any>;
  };
}

export class ActionContext {
  constructor(
    public readonly action: string,
    public readonly resource: Resource,
    public readonly environment: {
      time: Date;
      location?: string;
      ipAddress?: string;
      userAgent?: string;
      deviceId?: string;
    },
    public readonly user: {
      id: string;
      email: string;
      role: string;
      department?: string;
      location?: string;
      clearanceLevel?: number;
      isActive: boolean;
      permissions: string[];
      metadata: Record<string, any>;
    }
  ) {
    this.validate();
  }

  private validate(): void {
    if (!this.action || this.action.trim() === '') {
      throw new Error('Action is required');
    }
    if (!this.resource) {
      throw new Error('Resource is required');
    }
    if (!this.environment || !this.environment.time) {
      throw new Error('Environment with time is required');
    }
    if (!this.user || !this.user.id) {
      throw new Error('User with ID is required');
    }
  }

  static create(data: ActionContextData): ActionContext {
    return new ActionContext(
      data.action,
      data.resource,
      data.environment,
      data.user
    );
  }

  // Verifica se a ação é permitida no horário atual
  isAllowedByTime(): boolean {
    const now = new Date();
    const actionTime = this.environment.time;
    
    // Verifica se a ação está dentro do horário de trabalho (8h-18h)
    const hour = actionTime.getHours();
    return hour >= 8 && hour <= 18;
  }

  // Verifica se a ação é permitida pela localização
  isAllowedByLocation(): boolean {
    if (!this.environment.location || !this.user.location) {
      return true; // Se não há restrição de localização
    }
    
    return this.environment.location === this.user.location;
  }

  // Verifica se o usuário tem clearance suficiente
  hasRequiredClearance(requiredLevel: number): boolean {
    const userLevel = this.user.clearanceLevel || 0;
    return userLevel >= requiredLevel;
  }

  // Verifica se o usuário tem uma permissão específica
  hasPermission(permission: string): boolean {
    return this.user.permissions.includes(permission);
  }

  // Verifica se o usuário é dono do recurso
  isResourceOwner(): boolean {
    return this.resource.isOwnedBy(this.user.id);
  }

  // Verifica se o usuário é admin
  isAdmin(): boolean {
    return this.user.role === 'admin';
  }

  // Obtém contexto para verificação de condições
  getContextForConditions(): Record<string, any> {
    return {
      // User attributes
      userId: this.user.id,
      userEmail: this.user.email,
      userRole: this.user.role,
      userDepartment: this.user.department,
      userLocation: this.user.location,
      userClearanceLevel: this.user.clearanceLevel,
      userIsActive: this.user.isActive,
      userPermissions: this.user.permissions,
      
      // Resource attributes
      resourceId: this.resource.id,
      resourceType: this.resource.type,
      resourceOwnerId: this.resource.ownerId,
      resourceAttributes: this.resource.attributes,
      
      // Environment attributes
      action: this.action,
      time: this.environment.time,
      location: this.environment.location,
      ipAddress: this.environment.ipAddress,
      userAgent: this.environment.userAgent,
      deviceId: this.environment.deviceId,
      
      // Computed attributes
      isResourceOwner: this.isResourceOwner(),
      isAdmin: this.isAdmin(),
      isAllowedByTime: this.isAllowedByTime(),
      isAllowedByLocation: this.isAllowedByLocation(),
      
      // User metadata
      ...this.user.metadata
    };
  }

  // Cria uma cópia do contexto com usuário atualizado
  withUser(user: ActionContextData['user']): ActionContext {
    return new ActionContext(
      this.action,
      this.resource,
      this.environment,
      user
    );
  }

  // Cria uma cópia do contexto com recurso atualizado
  withResource(resource: Resource): ActionContext {
    return new ActionContext(
      this.action,
      resource,
      this.environment,
      this.user
    );
  }

  equals(other: ActionContext): boolean {
    return (
      this.action === other.action &&
      this.resource.equals(other.resource) &&
      this.user.id === other.user.id &&
      this.environment.time.getTime() === other.environment.time.getTime()
    );
  }
}
