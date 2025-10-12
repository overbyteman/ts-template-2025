// Value Object para Recurso do Sistema
export interface ResourceData {
  id: string;
  type: 'User' | 'Profile' | 'AuditLog' | 'Session' | 'Token' | 'Role' | 'Permission';
  ownerId?: string;
  attributes: Record<string, any>;
  metadata: Record<string, any>;
}

export class Resource {
  constructor(
    public readonly id: string,
    public readonly type: string,
    public readonly ownerId: string | undefined,
    public readonly attributes: Record<string, any> = {},
    public readonly metadata: Record<string, any> = {}
  ) {
    this.validate();
  }

  private validate(): void {
    if (!this.id || this.id.trim() === '') {
      throw new Error('Resource ID is required');
    }
    if (!this.type || this.type.trim() === '') {
      throw new Error('Resource type is required');
    }
    if (!this.attributes || typeof this.attributes !== 'object') {
      throw new Error('Resource attributes must be an object');
    }
    if (!this.metadata || typeof this.metadata !== 'object') {
      throw new Error('Resource metadata must be an object');
    }
  }

  static create(data: ResourceData): Resource {
    return new Resource(
      data.id,
      data.type,
      data.ownerId,
      data.attributes,
      data.metadata
    );
  }

  // Verifica se o recurso pertence a um usuário específico
  isOwnedBy(userId: string): boolean {
    return this.ownerId === userId;
  }

  // Verifica se o recurso é de um tipo específico
  isOfType(type: string): boolean {
    return this.type === type;
  }

  // Obtém um atributo específico
  getAttribute(key: string): any {
    return this.attributes[key];
  }

  // Obtém um metadado específico
  getMetadata(key: string): any {
    return this.metadata[key];
  }

  // Verifica se tem um atributo específico
  hasAttribute(key: string): boolean {
    return key in this.attributes;
  }

  // Verifica se tem um metadado específico
  hasMetadata(key: string): boolean {
    return key in this.metadata;
  }

  // Cria uma cópia do recurso com atributos atualizados
  withAttributes(attributes: Record<string, any>): Resource {
    return new Resource(
      this.id,
      this.type,
      this.ownerId,
      { ...this.attributes, ...attributes },
      this.metadata
    );
  }

  // Cria uma cópia do recurso com metadados atualizados
  withMetadata(metadata: Record<string, any>): Resource {
    return new Resource(
      this.id,
      this.type,
      this.ownerId,
      this.attributes,
      { ...this.metadata, ...metadata }
    );
  }

  // Gera identificador único do recurso
  getIdentifier(): string {
    return `${this.type}:${this.id}`;
  }

  equals(other: Resource): boolean {
    return this.id === other.id && this.type === other.type;
  }
}
