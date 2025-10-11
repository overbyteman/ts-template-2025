import { DomainEvent } from './event-bus';

export class UserRegisteredEvent implements DomainEvent {
  id: string;
  type: string = 'UserRegistered';
  aggregateId: string;
  aggregateType: string = 'User';
  version: number = 1;
  data: {
    userId: string;
    email: string;
    name: string;
    role: string;
  };
  occurredOn: Date;

  constructor(userId: string, email: string, name: string, role: string) {
    this.id = crypto.randomUUID();
    this.aggregateId = userId;
    this.data = { userId, email, name, role };
    this.occurredOn = new Date();
  }
}

export class UserLoggedInEvent implements DomainEvent {
  id: string;
  type: string = 'UserLoggedIn';
  aggregateId: string;
  aggregateType: string = 'User';
  version: number = 1;
  data: {
    userId: string;
    email: string;
    loginAt: Date;
  };
  occurredOn: Date;

  constructor(userId: string, email: string, loginAt: Date) {
    this.id = crypto.randomUUID();
    this.aggregateId = userId;
    this.data = { userId, email, loginAt };
    this.occurredOn = new Date();
  }
}

export class UserLoggedOutEvent implements DomainEvent {
  id: string;
  type: string = 'UserLoggedOut';
  aggregateId: string;
  aggregateType: string = 'User';
  version: number = 1;
  data: {
    userId: string;
    logoutAt: Date;
  };
  occurredOn: Date;

  constructor(userId: string, logoutAt: Date) {
    this.id = crypto.randomUUID();
    this.aggregateId = userId;
    this.data = { userId, logoutAt };
    this.occurredOn = new Date();
  }
}
