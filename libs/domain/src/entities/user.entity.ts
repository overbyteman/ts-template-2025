import { PasswordHashResult } from '../interfaces/password-hasher.interface';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  createdAt: Date;
  updatedAt: Date;
}

// Atributos para ABAC (Attribute-Based Access Control)
export interface UserAttributes {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  department?: string;
  location?: string;
  clearanceLevel?: number;
  isActive: boolean;
  permissions: string[];
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthUser extends User {
  passwordHash: PasswordHashResult;
  isEmailVerified: boolean;
  lastLoginAt?: Date;
  refreshTokens: RefreshToken[];
}

export interface RefreshToken {
  id: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;
  isRevoked: boolean;
}

export class UserEntity implements User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly name: string,
    public readonly role: 'admin' | 'user',
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  static create(data: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): UserEntity {
    const now = new Date();
    const id = crypto.randomUUID();
    
    return new UserEntity(
      id,
      data.email,
      data.name,
      data.role,
      now,
      now
    );
  }

  isAdmin(): boolean {
    return this.role === 'admin';
  }

  canManage(other: UserEntity): boolean {
    return this.isAdmin() || this.id === other.id;
  }
}

// Entidade com atributos ABAC
export class UserWithAttributesEntity extends UserEntity implements UserAttributes {
  constructor(
    id: string,
    email: string,
    name: string,
    role: 'admin' | 'user',
    createdAt: Date,
    updatedAt: Date,
    public readonly department: string | undefined,
    public readonly location: string | undefined,
    public readonly clearanceLevel: number | undefined,
    public readonly isActive: boolean,
    public readonly permissions: string[],
    public readonly metadata: Record<string, any>
  ) {
    super(id, email, name, role, createdAt, updatedAt);
  }

  static create(data: Omit<UserAttributes, 'id' | 'createdAt' | 'updatedAt'>): UserWithAttributesEntity {
    const now = new Date();
    const id = crypto.randomUUID();
    
    return new UserWithAttributesEntity(
      id,
      data.email,
      data.name,
      data.role,
      now,
      now,
      data.department,
      data.location,
      data.clearanceLevel,
      data.isActive,
      data.permissions,
      data.metadata
    );
  }

  static fromUserEntity(
    user: UserEntity,
    attributes: {
      department?: string;
      location?: string;
      clearanceLevel?: number;
      isActive: boolean;
      permissions: string[];
      metadata: Record<string, any>;
    }
  ): UserWithAttributesEntity {
    return new UserWithAttributesEntity(
      user.id,
      user.email,
      user.name,
      user.role,
      user.createdAt,
      user.updatedAt,
      attributes.department,
      attributes.location,
      attributes.clearanceLevel,
      attributes.isActive,
      attributes.permissions,
      attributes.metadata
    );
  }

  // Verifica se tem permissão específica
  hasPermission(permission: string): boolean {
    return this.permissions.includes(permission);
  }

  // Verifica se tem clearance suficiente
  hasClearanceLevel(requiredLevel: number): boolean {
    const userLevel = this.clearanceLevel || 0;
    return userLevel >= requiredLevel;
  }

  // Verifica se está na localização específica
  isInLocation(location: string): boolean {
    return this.location === location;
  }

  // Verifica se está no departamento específico
  isInDepartment(department: string): boolean {
    return this.department === department;
  }

  // Adiciona permissão
  addPermission(permission: string): UserWithAttributesEntity {
    if (this.permissions.includes(permission)) {
      return this;
    }

    return new UserWithAttributesEntity(
      this.id,
      this.email,
      this.name,
      this.role,
      this.createdAt,
      this.updatedAt,
      this.department,
      this.location,
      this.clearanceLevel,
      this.isActive,
      [...this.permissions, permission],
      this.metadata
    );
  }

  // Remove permissão
  removePermission(permission: string): UserWithAttributesEntity {
    if (!this.permissions.includes(permission)) {
      return this;
    }

    return new UserWithAttributesEntity(
      this.id,
      this.email,
      this.name,
      this.role,
      this.createdAt,
      this.updatedAt,
      this.department,
      this.location,
      this.clearanceLevel,
      this.isActive,
      this.permissions.filter(p => p !== permission),
      this.metadata
    );
  }

  // Atualiza metadados
  updateMetadata(metadata: Record<string, any>): UserWithAttributesEntity {
    return new UserWithAttributesEntity(
      this.id,
      this.email,
      this.name,
      this.role,
      this.createdAt,
      this.updatedAt,
      this.department,
      this.location,
      this.clearanceLevel,
      this.isActive,
      this.permissions,
      { ...this.metadata, ...metadata }
    );
  }
}

export class AuthUserEntity extends UserEntity implements AuthUser {
  constructor(
    id: string,
    email: string,
    name: string,
    role: 'admin' | 'user',
    createdAt: Date,
    updatedAt: Date,
    public readonly passwordHash: PasswordHashResult,
    public readonly isEmailVerified: boolean,
    public readonly lastLoginAt: Date | undefined,
    public readonly refreshTokens: RefreshToken[]
  ) {
    super(id, email, name, role, createdAt, updatedAt);
  }

  static create(data: Omit<AuthUser, 'id' | 'createdAt' | 'updatedAt' | 'refreshTokens'>): AuthUserEntity {
    const now = new Date();
    const id = crypto.randomUUID();
    
    return new AuthUserEntity(
      id,
      data.email,
      data.name,
      data.role,
      now,
      now,
      data.passwordHash,
      data.isEmailVerified,
      data.lastLoginAt,
      []
    );
  }

  static reconstruct(data: Omit<AuthUser, 'refreshTokens'> & { id: string; createdAt: Date; updatedAt: Date }): AuthUserEntity {
    return new AuthUserEntity(
      data.id,
      data.email,
      data.name,
      data.role,
      data.createdAt,
      data.updatedAt,
      data.passwordHash,
      data.isEmailVerified,
      data.lastLoginAt,
      []
    );
  }

  addRefreshToken(token: string, expiresAt: Date): void {
    const refreshToken: RefreshToken = {
      id: crypto.randomUUID(),
      token,
      expiresAt,
      createdAt: new Date(),
      isRevoked: false
    };
    
    this.refreshTokens.push(refreshToken);
  }

  revokeRefreshToken(tokenId: string): void {
    const token = this.refreshTokens.find(t => t.id === tokenId);
    if (token) {
      token.isRevoked = true;
    }
  }

  revokeAllRefreshTokens(): void {
    this.refreshTokens.forEach(token => {
      token.isRevoked = true;
    });
  }

  getValidRefreshTokens(): RefreshToken[] {
    const now = new Date();
    return this.refreshTokens.filter(
      token => !token.isRevoked && token.expiresAt > now
    );
  }
}
