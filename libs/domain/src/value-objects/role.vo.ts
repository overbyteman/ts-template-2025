import { Permission } from './permission.vo';

// Value Object para Papel (Role)
export interface RoleData {
  id: string;
  name: string;
  permissions: Permission[];
  inherits?: string[]; // IDs de roles que este role herda
  description?: string;
  isSystemRole?: boolean; // Roles do sistema não podem ser deletados
}

export class Role {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly permissions: Permission[],
    public readonly inherits: string[] = [],
    public readonly description: string = '',
    public readonly isSystemRole: boolean = false
  ) {
    this.validate();
  }

  private validate(): void {
    if (!this.id || this.id.trim() === '') {
      throw new Error('Role ID is required');
    }
    if (!this.name || this.name.trim() === '') {
      throw new Error('Role name is required');
    }
    if (!Array.isArray(this.permissions)) {
      throw new Error('Permissions must be an array');
    }
    if (!Array.isArray(this.inherits)) {
      throw new Error('Inherits must be an array');
    }
  }

  static create(data: RoleData): Role {
    return new Role(
      data.id,
      data.name,
      data.permissions,
      data.inherits,
      data.description,
      data.isSystemRole
    );
  }

  // Adiciona uma permissão ao role
  addPermission(permission: Permission): Role {
    const existingPermission = this.permissions.find(p => p.id === permission.id);
    if (existingPermission) {
      throw new Error(`Permission ${permission.id} already exists in role ${this.name}`);
    }

    return new Role(
      this.id,
      this.name,
      [...this.permissions, permission],
      this.inherits,
      this.description,
      this.isSystemRole
    );
  }

  // Remove uma permissão do role
  removePermission(permissionId: string): Role {
    const permissionExists = this.permissions.some(p => p.id === permissionId);
    if (!permissionExists) {
      throw new Error(`Permission ${permissionId} not found in role ${this.name}`);
    }

    return new Role(
      this.id,
      this.name,
      this.permissions.filter(p => p.id !== permissionId),
      this.inherits,
      this.description,
      this.isSystemRole
    );
  }

  // Verifica se o role tem uma permissão específica
  hasPermission(resource: string, action: string): boolean {
    return this.permissions.some(permission => 
      permission.matches(resource, action)
    );
  }

  // Verifica se o role tem uma permissão com condições específicas
  hasPermissionWithConditions(
    resource: string, 
    action: string, 
    context: Record<string, any>
  ): boolean {
    return this.permissions.some(permission => 
      permission.matches(resource, action) && 
      permission.checkConditions(context)
    );
  }

  // Obtém todas as permissões únicas (incluindo herança)
  getAllPermissions(): Permission[] {
    const allPermissions = new Map<string, Permission>();
    
    // Adiciona permissões do próprio role
    this.permissions.forEach(permission => {
      allPermissions.set(permission.getIdentifier(), permission);
    });

    return Array.from(allPermissions.values());
  }

  // Verifica se pode ser deletado
  canBeDeleted(): boolean {
    return !this.isSystemRole;
  }

  equals(other: Role): boolean {
    return this.id === other.id && this.name === other.name;
  }
}
