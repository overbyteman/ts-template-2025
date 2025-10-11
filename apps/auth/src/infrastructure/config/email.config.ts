export interface EmailConfig {
  provider: 'console' | 'smtp';
  from: string;
  fromName: string;
  smtp?: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
  };
}

export const emailConfig: EmailConfig = {
  provider: (process.env.EMAIL_PROVIDER as any) || 'console',
  from: process.env.EMAIL_FROM || 'noreply@localhost',
  fromName: process.env.EMAIL_FROM_NAME || 'Auth Service',
  
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
};
