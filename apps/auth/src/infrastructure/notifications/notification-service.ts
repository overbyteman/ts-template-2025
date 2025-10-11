export interface NotificationService {
  sendEmail(to: string, subject: string, body: string): Promise<void>;
  sendSMS(to: string, message: string): Promise<void>;
}

export class ConsoleNotificationService implements NotificationService {
  async sendEmail(to: string, subject: string, body: string): Promise<void> {
    console.log(`📧 Email sent to ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${body}`);
  }

  async sendSMS(to: string, message: string): Promise<void> {
    console.log(`📱 SMS sent to ${to}`);
    console.log(`Message: ${message}`);
  }
}

export class EmailNotificationService implements NotificationService {
  async sendEmail(to: string, subject: string, body: string): Promise<void> {
    // TODO: Implementar integração com provedor de email (SendGrid, AWS SES, etc.)
    console.log(`📧 Email sent to ${to}: ${subject}`);
  }

  async sendSMS(to: string, message: string): Promise<void> {
    // TODO: Implementar integração com provedor de SMS (Twilio, AWS SNS, etc.)
    console.log(`📱 SMS sent to ${to}: ${message}`);
  }
}
