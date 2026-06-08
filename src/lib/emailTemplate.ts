export interface EmailTemplateData {
  username: string;
  avatarUrl?: string;
  actionUrl: string;
  appName?: string;
}

export function buildEmailHtml(data: EmailTemplateData): string {
  const { username, avatarUrl, actionUrl, appName = "Cubogram" } = data;

  const avatarBlock = avatarUrl
    ? `<img src="${avatarUrl}" alt="${username}" width="44" height="44"
           style="border-radius:50%;object-fit:cover;display:block;" />`
    : `<div style="width:44px;height:44px;border-radius:50%;background:#3a3a3c;display:inline-block;"></div>`;

  return /* html */ `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Altere sua senha — ${appName}</title>
  <!--[if mso]>
  <noscript>
    <xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml>
  </noscript>
  <![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#000000;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color:#000000;">
    <tr>
      <td align="center" style="padding:40px 16px;">

        <!-- Card -->
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width:520px;background-color:#1c1c1e;border-radius:16px;overflow:hidden;">

          <!-- Header -->
          <tr>
            <td style="padding:28px 32px 24px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td>
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="vertical-align:middle;">
                          <!-- Logo mark -->
                          <div style="width:36px;height:36px;background:#1877f2;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <rect x="3" y="3" width="18" height="18" rx="5" stroke="white" stroke-width="2"/>
                              <circle cx="12" cy="12" r="4" stroke="white" stroke-width="2"/>
                              <circle cx="17.5" cy="6.5" r="1.5" fill="white"/>
                            </svg>
                          </div>
                        </td>
                        <td style="vertical-align:middle;padding-left:10px;">
                          <span style="font-size:18px;font-weight:700;color:#ffffff;letter-spacing:-0.3px;">${appName}</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding:0 32px;">
              <div style="height:1px;background-color:#2c2c2e;"></div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px 32px 0;">

              <!-- User row -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="vertical-align:middle;">
                    ${avatarBlock}
                  </td>
                  <td style="vertical-align:middle;padding-left:12px;">
                    <span style="font-size:15px;font-weight:600;color:#ffffff;">${username}</span>
                  </td>
                </tr>
              </table>

              <!-- Alert badge -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:24px;">
                <tr>
                  <td style="background-color:#3a1c1c;border-radius:10px;padding:10px 14px;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="vertical-align:middle;font-size:16px;line-height:1;">⚠️</td>
                        <td style="vertical-align:middle;padding-left:8px;font-size:13px;font-weight:600;color:#ff6b6b;">Atividade suspeita detectada</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Heading -->
              <p style="margin:20px 0 0;font-size:22px;font-weight:700;color:#ffffff;line-height:1.3;letter-spacing:-0.3px;">
                Sua conta está em risco
              </p>

              <!-- Body text -->
              <p style="margin:12px 0 0;font-size:15px;color:#aeaeb2;line-height:1.6;">
                Olá, <strong style="color:#ffffff;">${username}</strong> — identificamos acesso não autorizado à sua conta. Para protegê-la, altere sua senha imediatamente.
              </p>
              <p style="margin:10px 0 0;font-size:15px;color:#aeaeb2;line-height:1.6;">
                Se não foi você, alguém pode estar usando sua conta. Clique no botão abaixo para definir uma nova senha agora.
              </p>

              <!-- CTA Button -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:28px;">
                <tr>
                  <td style="border-radius:100px;background-color:#1877f2;">
                    <a href="${actionUrl}"
                       target="_blank"
                       style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;letter-spacing:-0.1px;">
                      Alterar senha agora
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Disclaimer -->
              <p style="margin:20px 0 0;font-size:13px;color:#636366;line-height:1.5;">
                Se você não solicitou esta alteração, pode ignorar este e-mail com segurança — sua senha permanece a mesma.
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:28px 32px 32px;">
              <div style="height:1px;background-color:#2c2c2e;margin-bottom:24px;"></div>
              <p style="margin:0;font-size:12px;color:#48484a;line-height:1.6;text-align:center;">
                de <strong style="color:#636366;">${appName}</strong>
              </p>
              <p style="margin:8px 0 0;font-size:11px;color:#3a3a3c;text-align:center;line-height:1.6;">
                Este e-mail foi enviado automaticamente. Por favor, não responda.<br />
                © ${new Date().getFullYear()} ${appName}. Todos os direitos reservados.
              </p>
            </td>
          </tr>

        </table>
        <!-- /Card -->

      </td>
    </tr>
  </table>
</body>
</html>`;
}

export const EMAIL_SUBJECT = "Sua conta está em risco, altere sua senha";
