// Interface para comportamentos de verificação de email
export interface EmailVerificationResult {
  success: boolean;
  message: string;
  verificationCode?: string;
}

export interface EmailVerifier {
  // Comportamento: enviar email de verificação
  sendVerificationEmail(email: string, name: string): Promise<EmailVerificationResult>;
  
  // Comportamento: verificar código de verificação
  verifyCode(email: string, code: string): Promise<EmailVerificationResult>;
  
  // Comportamento: reenviar email de verificação
  resendVerificationEmail(email: string): Promise<EmailVerificationResult>;
}
