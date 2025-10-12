// Value Object para Permissão
export interface PermissionData {
  id: string;
  name: string;
  resource: string;
  action: string;
  conditions?: Record<string, any>;
  description?: string;
}

export class Permission {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly resource: string,
    public readonly action: string,
    public readonly conditions: Record<string, any> = {},
    public readonly description: string = ''
  ) {
    this.validate();
  }

  private validate(): void {
    if (!this.id || this.id.trim() === '') {
      throw new Error('Permission ID is required');
    }
    if (!this.name || this.name.trim() === '') {
      throw new Error('Permission name is required');
    }
    if (!this.resource || this.resource.trim() === '') {
      throw new Error('Permission resource is required');
    }
    if (!this.action || this.action.trim() === '') {
      throw new Error('Permission action is required');
    }
  }

  static create(data: PermissionData): Permission {
    return new Permission(
      data.id,
      data.name,
      data.resource,
      data.action,
      data.conditions,
      data.description
    );
  }

  // Verifica se a permissão se aplica a um recurso específico
  matches(resource: string, action: string): boolean {
    return this.resource === resource && this.action === action;
  }

  // Verifica se as condições são atendidas
  checkConditions(context: Record<string, any>): boolean {
    if (!this.conditions || Object.keys(this.conditions).length === 0) {
      return true;
    }

    return Object.entries(this.conditions).every(([key, value]) => {
      return context[key] === value;
    });
  }

  // Gera identificador único da permissão
  getIdentifier(): string {
    return `${this.resource}:${this.action}`;
  }

  equals(other: Permission): boolean {
    return this.id === other.id && this.getIdentifier() === other.getIdentifier();
  }
}
