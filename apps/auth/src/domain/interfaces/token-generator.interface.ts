export interface TokenGenerator {
  generateAccessToken(userId: string, email: string, role: string): string;
  generateRefreshToken(): string;
  verifyAccessToken(token: string): { userId: string; email: string; role: string } | null;
}
