export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  createdAt: Date;
  updatedAt: Date;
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
