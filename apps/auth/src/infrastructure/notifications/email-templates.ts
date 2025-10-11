export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export class EmailTemplates {
  static welcomeEmail(userName: string, verificationLink?: string): EmailTemplate {
    const subject = 'Bem-vindo ao Auth Service!';
    
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Bem-vindo!</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #e9ecef; }
            .footer { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; font-size: 14px; color: #6c757d; }
            .button { display: inline-block; padding: 12px 24px; background: #007bff; color: white; text-decoration: none; border-radius: 4px; margin: 20px 0; }
            .button:hover { background: #0056b3; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Bem-vindo ao Auth Service!</h1>
            </div>
            <div class="content">
              <h2>Olá ${userName}!</h2>
              <p>Sua conta foi criada com sucesso no Auth Service. Estamos felizes em tê-lo conosco!</p>
              
              ${verificationLink ? `
                <p>Para ativar sua conta, clique no botão abaixo:</p>
                <a href="${verificationLink}" class="button">Verificar Email</a>
                <p><small>Se o botão não funcionar, copie e cole este link no seu navegador:</small></p>
                <p><small>${verificationLink}</small></p>
              ` : ''}
              
              <h3>Próximos passos:</h3>
              <ul>
                <li>Faça login em sua conta</li>
                <li>Complete seu perfil</li>
                <li>Explore nossos recursos</li>
              </ul>
              
              <p>Se você tiver alguma dúvida, não hesite em entrar em contato conosco.</p>
              
              <p>Atenciosamente,<br>Equipe Auth Service</p>
            </div>
            <div class="footer">
              <p>Este é um email automático, por favor não responda.</p>
              <p>© 2025 Auth Service. Todos os direitos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    
    const text = `
      Bem-vindo ao Auth Service!
      
      Olá ${userName}!
      
      Sua conta foi criada com sucesso no Auth Service. Estamos felizes em tê-lo conosco!
      
      ${verificationLink ? `Para ativar sua conta, acesse: ${verificationLink}` : ''}
      
      Próximos passos:
      - Faça login em sua conta
      - Complete seu perfil
      - Explore nossos recursos
      
      Se você tiver alguma dúvida, não hesite em entrar em contato conosco.
      
      Atenciosamente,
      Equipe Auth Service
      
      ---
      Este é um email automático, por favor não responda.
      © 2025 Auth Service. Todos os direitos reservados.
    `;
    
    return { subject, html, text };
  }
  
  static passwordResetEmail(userName: string, resetLink: string): EmailTemplate {
    const subject = 'Redefinição de Senha - Auth Service';
    
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Redefinição de Senha</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #fff3cd; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #ffeaa7; }
            .footer { background: #fff3cd; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; font-size: 14px; color: #856404; }
            .button { display: inline-block; padding: 12px 24px; background: #dc3545; color: white; text-decoration: none; border-radius: 4px; margin: 20px 0; }
            .button:hover { background: #c82333; }
            .warning { background: #f8d7da; color: #721c24; padding: 15px; border-radius: 4px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔒 Redefinição de Senha</h1>
            </div>
            <div class="content">
              <h2>Olá ${userName}!</h2>
              <p>Recebemos uma solicitação para redefinir a senha da sua conta no Auth Service.</p>
              
              <p>Para criar uma nova senha, clique no botão abaixo:</p>
              <a href="${resetLink}" class="button">Redefinir Senha</a>
              
              <div class="warning">
                <strong>⚠️ Importante:</strong>
                <ul>
                  <li>Este link expira em 1 hora</li>
                  <li>Se você não solicitou esta redefinição, ignore este email</li>
                  <li>Nunca compartilhe este link com outras pessoas</li>
                </ul>
              </div>
              
              <p><small>Se o botão não funcionar, copie e cole este link no seu navegador:</small></p>
              <p><small>${resetLink}</small></p>
              
              <p>Atenciosamente,<br>Equipe Auth Service</p>
            </div>
            <div class="footer">
              <p>Este é um email automático, por favor não responda.</p>
              <p>© 2025 Auth Service. Todos os direitos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    
    const text = `
      Redefinição de Senha - Auth Service
      
      Olá ${userName}!
      
      Recebemos uma solicitação para redefinir a senha da sua conta no Auth Service.
      
      Para criar uma nova senha, acesse: ${resetLink}
      
      ⚠️ IMPORTANTE:
      - Este link expira em 1 hora
      - Se você não solicitou esta redefinição, ignore este email
      - Nunca compartilhe este link com outras pessoas
      
      Atenciosamente,
      Equipe Auth Service
      
      ---
      Este é um email automático, por favor não responda.
      © 2025 Auth Service. Todos os direitos reservados.
    `;
    
    return { subject, html, text };
  }
  
  static emailVerificationEmail(userName: string, verificationLink: string): EmailTemplate {
    const subject = 'Verificação de Email - Auth Service';
    
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verificação de Email</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #d4edda; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #c3e6cb; }
            .footer { background: #d4edda; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; font-size: 14px; color: #155724; }
            .button { display: inline-block; padding: 12px 24px; background: #28a745; color: white; text-decoration: none; border-radius: 4px; margin: 20px 0; }
            .button:hover { background: #218838; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ Verificação de Email</h1>
            </div>
            <div class="content">
              <h2>Olá ${userName}!</h2>
              <p>Para completar o cadastro da sua conta, precisamos verificar seu endereço de email.</p>
              
              <p>Clique no botão abaixo para verificar seu email:</p>
              <a href="${verificationLink}" class="button">Verificar Email</a>
              
              <p><small>Se o botão não funcionar, copie e cole este link no seu navegador:</small></p>
              <p><small>${verificationLink}</small></p>
              
              <p>Este link expira em 24 horas.</p>
              
              <p>Atenciosamente,<br>Equipe Auth Service</p>
            </div>
            <div class="footer">
              <p>Este é um email automático, por favor não responda.</p>
              <p>© 2025 Auth Service. Todos os direitos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    
    const text = `
      Verificação de Email - Auth Service
      
      Olá ${userName}!
      
      Para completar o cadastro da sua conta, precisamos verificar seu endereço de email.
      
      Para verificar seu email, acesse: ${verificationLink}
      
      Este link expira em 24 horas.
      
      Atenciosamente,
      Equipe Auth Service
      
      ---
      Este é um email automático, por favor não responda.
      © 2025 Auth Service. Todos os direitos reservados.
    `;
    
    return { subject, html, text };
  }
  
  static loginNotificationEmail(userName: string, loginTime: string, ipAddress?: string, userAgent?: string): EmailTemplate {
    const subject = 'Novo Login Detectado - Auth Service';
    
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Novo Login</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #cce5ff; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #b3d9ff; }
            .footer { background: #cce5ff; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; font-size: 14px; color: #004085; }
            .info-box { background: #f8f9fa; padding: 15px; border-radius: 4px; margin: 20px 0; }
            .warning { background: #fff3cd; color: #856404; padding: 15px; border-radius: 4px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Novo Login Detectado</h1>
            </div>
            <div class="content">
              <h2>Olá ${userName}!</h2>
              <p>Detectamos um novo login na sua conta do Auth Service.</p>
              
              <div class="info-box">
                <h3>Detalhes do Login:</h3>
                <ul>
                  <li><strong>Data/Hora:</strong> ${loginTime}</li>
                  ${ipAddress ? `<li><strong>Endereço IP:</strong> ${ipAddress}</li>` : ''}
                  ${userAgent ? `<li><strong>Dispositivo:</strong> ${userAgent}</li>` : ''}
                </ul>
              </div>
              
              <div class="warning">
                <strong>⚠️ Se você não reconhece este login:</strong>
                <ul>
                  <li>Altere sua senha imediatamente</li>
                  <li>Revogue todas as sessões ativas</li>
                  <li>Entre em contato conosco</li>
                </ul>
              </div>
              
              <p>Atenciosamente,<br>Equipe Auth Service</p>
            </div>
            <div class="footer">
              <p>Este é um email automático, por favor não responda.</p>
              <p>© 2025 Auth Service. Todos os direitos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    
    const text = `
      Novo Login Detectado - Auth Service
      
      Olá ${userName}!
      
      Detectamos um novo login na sua conta do Auth Service.
      
      Detalhes do Login:
      - Data/Hora: ${loginTime}
      ${ipAddress ? `- Endereço IP: ${ipAddress}` : ''}
      ${userAgent ? `- Dispositivo: ${userAgent}` : ''}
      
      ⚠️ Se você não reconhece este login:
      - Altere sua senha imediatamente
      - Revogue todas as sessões ativas
      - Entre em contato conosco
      
      Atenciosamente,
      Equipe Auth Service
      
      ---
      Este é um email automático, por favor não responda.
      © 2025 Auth Service. Todos os direitos reservados.
    `;
    
    return { subject, html, text };
  }
}
