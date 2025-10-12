import { describe, test, expect, beforeAll, afterAll } from 'bun:test';

describe('Auth Integration Tests', () => {
  const baseUrl = 'http://localhost:3333';
  let authToken: string;
  let refreshToken: string;
  let userId: string;

  beforeAll(async () => {
    // Aguardar o servidor estar rodando
    await new Promise(resolve => setTimeout(resolve, 1000));
  });

  afterAll(async () => {
    // Cleanup se necessário
  });

  describe('User Registration', () => {
    test('should register a new user successfully', async () => {
      const userData = {
        email: 'integration-test@example.com',
        password: 'password123',
        name: 'Integration Test User',
        role: 'user'
      };

      const response = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      });

      expect(response.status).toBe(201);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.data.user.email).toBe(userData.email);
      expect(result.data.user.name).toBe(userData.name);
      expect(result.data.user.role).toBe(userData.role);
      expect(result.data.user.id).toBeDefined();
      
      userId = result.data.user.id;
    });

    test('should fail to register user with existing email', async () => {
      const userData = {
        email: 'integration-test@example.com',
        password: 'password123',
        name: 'Another User'
      };

      const response = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.success).toBe(false);
    });

    test('should fail to register user with invalid data', async () => {
      const userData = {
        email: 'invalid-email',
        password: '123', // Too short
        name: 'A' // Too short
      };

      const response = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      });

      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.success).toBe(false);
      expect(result.data.errors).toBeDefined();
    });
  });

  describe('User Login', () => {
    test('should login user successfully', async () => {
      const loginData = {
        email: 'integration-test@example.com',
        password: 'password123'
      };

      const response = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginData)
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.data.user.email).toBe(loginData.email);
      expect(result.data.accessToken).toBeDefined();
      expect(result.data.refreshToken).toBeDefined();
      
      authToken = result.data.accessToken;
      refreshToken = result.data.refreshToken;
    });

    test('should fail to login with invalid credentials', async () => {
      const loginData = {
        email: 'integration-test@example.com',
        password: 'wrongpassword'
      };

      const response = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginData)
      });

      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.success).toBe(false);
    });

    test('should fail to login with non-existent user', async () => {
      const loginData = {
        email: 'nonexistent@example.com',
        password: 'password123'
      };

      const response = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginData)
      });

      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.success).toBe(false);
    });
  });

  describe('Get Current User', () => {
    test('should get current user with valid token', async () => {
      const response = await fetch(`${baseUrl}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.data.user.email).toBe('integration-test@example.com');
      expect(result.data.user.id).toBe(userId);
    });

    test('should fail to get current user without token', async () => {
      const response = await fetch(`${baseUrl}/auth/me`, {
        method: 'GET'
      });

      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.success).toBe(false);
    });

    test('should fail to get current user with invalid token', async () => {
      const response = await fetch(`${baseUrl}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer invalid_token'
        }
      });

      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.success).toBe(false);
    });
  });

  describe('Token Refresh', () => {
    test('should refresh token successfully', async () => {
      const refreshData = {
        refreshToken: refreshToken
      };

      const response = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(refreshData)
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.data.accessToken).toBeDefined();
      expect(result.data.refreshToken).toBeDefined();
      
      // Update tokens for further tests
      authToken = result.data.accessToken;
      refreshToken = result.data.refreshToken;
    });

    test('should fail to refresh with invalid token', async () => {
      const refreshData = {
        refreshToken: 'invalid_refresh_token'
      };

      const response = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(refreshData)
      });

      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.success).toBe(false);
    });
  });

  describe('User Logout', () => {
    test('should logout user successfully', async () => {
      const logoutData = {
        userId: userId,
        refreshToken: refreshToken
      };

      const response = await fetch(`${baseUrl}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(logoutData)
      });

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
    });

    test('should fail to use refresh token after logout', async () => {
      const refreshData = {
        refreshToken: refreshToken
      };

      const response = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(refreshData)
      });

      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.success).toBe(false);
    });
  });

  describe('Health Check', () => {
    test('should return health status', async () => {
      const response = await fetch(`${baseUrl}/health`);

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.status).toBe('healthy');
    });
  });
});
