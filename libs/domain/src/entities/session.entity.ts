// Entidade para Sessão de Usuário (Better Auth)
export interface SessionData {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  deviceInfo: {
    userAgent: string;
    ipAddress: string;
    deviceId?: string;
    deviceType?: 'mobile' | 'desktop' | 'tablet';
    os?: string;
    browser?: string;
  };
  createdAt: Date;
  lastActivityAt: Date;
  isActive: boolean;
  metadata?: Record<string, any>;
}

export class SessionEntity {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly token: string,
    public readonly expiresAt: Date,
    public readonly deviceInfo: SessionData['deviceInfo'],
    public readonly createdAt: Date,
    public readonly lastActivityAt: Date,
    public readonly isActive: boolean,
    public readonly metadata: Record<string, any> = {}
  ) {
    this.validate();
  }

  private validate(): void {
    if (!this.id || this.id.trim() === '') {
      throw new Error('Session ID is required');
    }
    if (!this.userId || this.userId.trim() === '') {
      throw new Error('User ID is required');
    }
    if (!this.token || this.token.trim() === '') {
      throw new Error('Session token is required');
    }
    if (!this.expiresAt || !(this.expiresAt instanceof Date)) {
      throw new Error('Valid expiration date is required');
    }
    if (!this.deviceInfo || !this.deviceInfo.userAgent || !this.deviceInfo.ipAddress) {
      throw new Error('Device info with userAgent and ipAddress is required');
    }
    if (!this.createdAt || !(this.createdAt instanceof Date)) {
      throw new Error('Valid creation date is required');
    }
    if (!this.lastActivityAt || !(this.lastActivityAt instanceof Date)) {
      throw new Error('Valid last activity date is required');
    }
  }

  static create(data: Omit<SessionData, 'id' | 'createdAt' | 'lastActivityAt'>): SessionEntity {
    const now = new Date();
    const id = crypto.randomUUID();
    
    return new SessionEntity(
      id,
      data.userId,
      data.token,
      data.expiresAt,
      data.deviceInfo,
      now,
      now,
      data.isActive,
      data.metadata
    );
  }

  static reconstruct(data: SessionData): SessionEntity {
    return new SessionEntity(
      data.id,
      data.userId,
      data.token,
      data.expiresAt,
      data.deviceInfo,
      data.createdAt,
      data.lastActivityAt,
      data.isActive,
      data.metadata
    );
  }

  // Verifica se a sessão está expirada
  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  // Verifica se a sessão está ativa e não expirada
  isValid(): boolean {
    return this.isActive && !this.isExpired();
  }

  // Atualiza a última atividade
  updateActivity(): SessionEntity {
    return new SessionEntity(
      this.id,
      this.userId,
      this.token,
      this.expiresAt,
      this.deviceInfo,
      this.createdAt,
      new Date(),
      this.isActive,
      this.metadata
    );
  }

  // Revoga a sessão
  revoke(): SessionEntity {
    return new SessionEntity(
      this.id,
      this.userId,
      this.token,
      this.expiresAt,
      this.deviceInfo,
      this.createdAt,
      this.lastActivityAt,
      false,
      this.metadata
    );
  }

  // Estende a expiração da sessão
  extendExpiration(newExpiresAt: Date): SessionEntity {
    if (newExpiresAt <= this.expiresAt) {
      throw new Error('New expiration date must be after current expiration');
    }

    return new SessionEntity(
      this.id,
      this.userId,
      this.token,
      newExpiresAt,
      this.deviceInfo,
      this.createdAt,
      this.lastActivityAt,
      this.isActive,
      this.metadata
    );
  }

  // Atualiza informações do dispositivo
  updateDeviceInfo(deviceInfo: Partial<SessionData['deviceInfo']>): SessionEntity {
    return new SessionEntity(
      this.id,
      this.userId,
      this.token,
      this.expiresAt,
      { ...this.deviceInfo, ...deviceInfo },
      this.createdAt,
      this.lastActivityAt,
      this.isActive,
      this.metadata
    );
  }

  // Adiciona metadados
  addMetadata(key: string, value: any): SessionEntity {
    return new SessionEntity(
      this.id,
      this.userId,
      this.token,
      this.expiresAt,
      this.deviceInfo,
      this.createdAt,
      this.lastActivityAt,
      this.isActive,
      { ...this.metadata, [key]: value }
    );
  }

  // Obtém tempo de inatividade em minutos
  getInactivityMinutes(): number {
    const now = new Date();
    const diffMs = now.getTime() - this.lastActivityAt.getTime();
    return Math.floor(diffMs / (1000 * 60));
  }

  // Obtém tempo restante até expiração em minutos
  getTimeToExpirationMinutes(): number {
    const now = new Date();
    const diffMs = this.expiresAt.getTime() - now.getTime();
    return Math.max(0, Math.floor(diffMs / (1000 * 60)));
  }

  equals(other: SessionEntity): boolean {
    return this.id === other.id && this.token === other.token;
  }
}
