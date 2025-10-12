export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export class InputValidator {
  static validateEmail(email: string): ValidationError[] {
    const errors: ValidationError[] = [];
    
    if (!email) {
      errors.push({ field: 'email', message: 'Email is required' });
      return errors;
    }

    if (typeof email !== 'string') {
      errors.push({ field: 'email', message: 'Email must be a string' });
      return errors;
    }

    if (email.length < 5) {
      errors.push({ field: 'email', message: 'Email must be at least 5 characters long' });
    }

    if (email.length > 254) {
      errors.push({ field: 'email', message: 'Email must be at most 254 characters long' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push({ field: 'email', message: 'Email format is invalid' });
    }

    return errors;
  }

  static validatePassword(password: string): ValidationError[] {
    const errors: ValidationError[] = [];
    
    if (!password) {
      errors.push({ field: 'password', message: 'Password is required' });
      return errors;
    }

    if (typeof password !== 'string') {
      errors.push({ field: 'password', message: 'Password must be a string' });
      return errors;
    }

    if (password.length < 6) {
      errors.push({ field: 'password', message: 'Password must be at least 6 characters long' });
    }

    if (password.length > 128) {
      errors.push({ field: 'password', message: 'Password must be at most 128 characters long' });
    }

    // Verificar se contém pelo menos um número
    if (!/\d/.test(password)) {
      errors.push({ field: 'password', message: 'Password must contain at least one number' });
    }

    // Verificar se contém pelo menos uma letra
    if (!/[a-zA-Z]/.test(password)) {
      errors.push({ field: 'password', message: 'Password must contain at least one letter' });
    }

    return errors;
  }

  static validateName(name: string): ValidationError[] {
    const errors: ValidationError[] = [];
    
    if (!name) {
      errors.push({ field: 'name', message: 'Name is required' });
      return errors;
    }

    if (typeof name !== 'string') {
      errors.push({ field: 'name', message: 'Name must be a string' });
      return errors;
    }

    if (name.trim().length < 2) {
      errors.push({ field: 'name', message: 'Name must be at least 2 characters long' });
    }

    if (name.length > 100) {
      errors.push({ field: 'name', message: 'Name must be at most 100 characters long' });
    }

    // Verificar se contém apenas letras, espaços e caracteres especiais básicos
    const nameRegex = /^[a-zA-ZÀ-ÿ\s\-'\.]+$/;
    if (!nameRegex.test(name)) {
      errors.push({ field: 'name', message: 'Name contains invalid characters' });
    }

    return errors;
  }

  static validateRole(role: string): ValidationError[] {
    const errors: ValidationError[] = [];
    
    if (!role) {
      errors.push({ field: 'role', message: 'Role is required' });
      return errors;
    }

    if (typeof role !== 'string') {
      errors.push({ field: 'role', message: 'Role must be a string' });
      return errors;
    }

    const validRoles = ['admin', 'user'];
    if (!validRoles.includes(role)) {
      errors.push({ field: 'role', message: `Role must be one of: ${validRoles.join(', ')}` });
    }

    return errors;
  }

  static validateRegisterInput(data: any): ValidationResult {
    const errors: ValidationError[] = [];

    // Validar email
    errors.push(...this.validateEmail(data.email));

    // Validar password
    errors.push(...this.validatePassword(data.password));

    // Validar name
    errors.push(...this.validateName(data.name));

    // Validar role (opcional)
    if (data.role) {
      errors.push(...this.validateRole(data.role));
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateLoginInput(data: any): ValidationResult {
    const errors: ValidationError[] = [];

    // Validar email
    errors.push(...this.validateEmail(data.email));

    // Validar password
    errors.push(...this.validatePassword(data.password));

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateRefreshTokenInput(data: any): ValidationResult {
    const errors: ValidationError[] = [];

    if (!data.refreshToken) {
      errors.push({ field: 'refreshToken', message: 'Refresh token is required' });
    } else if (typeof data.refreshToken !== 'string') {
      errors.push({ field: 'refreshToken', message: 'Refresh token must be a string' });
    } else if (data.refreshToken.length < 10) {
      errors.push({ field: 'refreshToken', message: 'Refresh token is too short' });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateLogoutInput(data: any): ValidationResult {
    const errors: ValidationError[] = [];

    if (!data.userId) {
      errors.push({ field: 'userId', message: 'User ID is required' });
    } else if (typeof data.userId !== 'string') {
      errors.push({ field: 'userId', message: 'User ID must be a string' });
    }

    // refreshToken é opcional
    if (data.refreshToken && typeof data.refreshToken !== 'string') {
      errors.push({ field: 'refreshToken', message: 'Refresh token must be a string' });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
