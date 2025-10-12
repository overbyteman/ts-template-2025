import { NotificationService } from '@domain/interfaces/notification.interface';
import { emailConfig } from '../config/email.config';
import { EmailTemplates } from './email-templates';
import nodemailer from 'nodemailer';
import { logger } from '../logging/enhanced-logger';

export class ConsoleNotificationService implements NotificationService {
  async sendEmail(to: string, subject: string, body: string): Promise<void> {
    logger.info(`📧 Email sent to ${to}`);
    logger.info(`Subject: ${subject}`);
    logger.info(`Body: ${body}`);
  }

  async sendSMS(to: string, message: string): Promise<void> {
    logger.info(`📱 SMS sent to ${to}`);
    logger.info(`Message: ${message}`);
  }

  async healthCheck(): Promise<{ status: string; provider: string; details?: any }> {
    return { status: 'healthy', provider: 'console' };
  }
}

export class EmailNotificationService implements NotificationService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    this.initializeProviders();
  }

  private async initializeProviders(): Promise<void> {
    try {
      switch (emailConfig.provider) {
        case 'smtp':
          await this.initializeSMTP();
          break;
        case 'console':
        default:
          logger.info('📧 Email provider: Console (development mode)');
          break;
      }
    } catch (error) {
      logger.error('❌ Failed to initialize email provider:', error);
      logger.info('📧 Falling back to console mode');
    }
  }

  private async initializeSMTP(): Promise<void> {
    if (!emailConfig.smtp) {
      throw new Error('SMTP configuration not found');
    }

    this.transporter = nodemailer.createTransporter({
      host: emailConfig.smtp.host,
      port: emailConfig.smtp.port,
      secure: emailConfig.smtp.secure,
      auth: {
        user: emailConfig.smtp.user,
        pass: emailConfig.smtp.pass,
      },
    });

    // Verify connection
    await this.transporter.verify();
    logger.info('✅ SMTP connection established');
  }


  async sendEmail(to: string, subject: string, body: string): Promise<void> {
    try {
      switch (emailConfig.provider) {
        case 'smtp':
          await this.sendViaSMTP(to, subject, body);
          break;
        case 'console':
        default:
          await this.sendViaConsole(to, subject, body);
          break;
      }
    } catch (error) {
      logger.error('❌ Failed to send email:', error);
      // Fallback to console in case of error
      await this.sendViaConsole(to, subject, body);
    }
  }

  private async sendViaSMTP(to: string, subject: string, body: string): Promise<void> {
    if (!this.transporter) {
      throw new Error('SMTP transporter not initialized');
    }

    const mailOptions = {
      from: `"${emailConfig.fromName}" <${emailConfig.from}>`,
      to,
      subject,
      html: body,
    };

    await this.transporter.sendMail(mailOptions);
    logger.info(`📧 Email sent via SMTP to ${to}: ${subject}`);
  }


  private async sendViaConsole(to: string, subject: string, body: string): Promise<void> {
    logger.info(`📧 Email sent to ${to}`);
    logger.info(`Subject: ${subject}`);
    logger.info(`Body: ${body.substring(0, 200)}${body.length > 200 ? '...' : ''}`);
  }

  // Template-based email methods
  async sendWelcomeEmail(to: string, userName: string, verificationLink?: string): Promise<void> {
    const template = EmailTemplates.welcomeEmail(userName, verificationLink);
    await this.sendEmail(to, template.subject, template.html);
  }

  async sendPasswordResetEmail(to: string, userName: string, resetLink: string): Promise<void> {
    const template = EmailTemplates.passwordResetEmail(userName, resetLink);
    await this.sendEmail(to, template.subject, template.html);
  }

  async sendEmailVerificationEmail(to: string, userName: string, verificationLink: string): Promise<void> {
    const template = EmailTemplates.emailVerificationEmail(userName, verificationLink);
    await this.sendEmail(to, template.subject, template.html);
  }

  async sendLoginNotificationEmail(to: string, userName: string, loginTime: string, ipAddress?: string, userAgent?: string): Promise<void> {
    const template = EmailTemplates.loginNotificationEmail(userName, loginTime, ipAddress, userAgent);
    await this.sendEmail(to, template.subject, template.html);
  }

  // Health check method
  async healthCheck(): Promise<{ status: string; provider: string; details?: any }> {
    try {
      switch (emailConfig.provider) {
        case 'smtp':
          if (this.transporter) {
            await this.transporter.verify();
            return { status: 'healthy', provider: 'smtp' };
          }
          break;
        case 'console':
        default:
          return { status: 'healthy', provider: 'console' };
      }
      return { status: 'unhealthy', provider: emailConfig.provider };
    } catch (error) {
      return { 
        status: 'unhealthy', 
        provider: emailConfig.provider, 
        details: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  async sendSMS(to: string, message: string): Promise<void> {
    // TODO: Implementar integração com provedor de SMS (Twilio, AWS SNS, etc.)
    logger.info(`📱 SMS sent to ${to}: ${message}`);
  }
}