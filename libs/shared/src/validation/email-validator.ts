export interface EmailValidator {
  isValid(email: string): boolean;
  normalize(email: string): string;
}

export class EmailValidatorImpl implements EmailValidator {
  private readonly emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  isValid(email: string): boolean {
    if (!email || typeof email !== 'string') {
      return false;
    }

    return this.emailRegex.test(email.trim());
  }

  normalize(email: string): string {
    if (!email || typeof email !== 'string') {
      throw new Error('Invalid email format');
    }

    return email.trim().toLowerCase();
  }
}
