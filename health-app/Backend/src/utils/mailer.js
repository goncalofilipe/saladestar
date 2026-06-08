import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendApprovalEmail = async ({ username, approvalToken }) => {
  const link = `${process.env.APP_URL}/admin/approve/${approvalToken}`;

  if (!process.env.SMTP_HOST || process.env.SMTP_HOST.includes("seudominio")) {
    console.log(`\n[DEV] Pedido de acesso de "${username}"\n[DEV] Link de aprovação: ${link}\n`);
    return;
  }

  await transporter.sendMail({
    from: `"Sala de Espera" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `Novo pedido de acesso — ${username}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;background:#f5f1eb;border-radius:12px;">
        <h2 style="color:#1c1410;margin:0 0 8px;">Novo pedido de acesso</h2>
        <p style="color:#8a7568;margin:0 0 24px;">O utilizador abaixo quer aceder ao backoffice da Sala de Espera.</p>
        <div style="background:#fff;border:1px solid #ddd5c8;border-radius:10px;padding:16px 20px;margin-bottom:24px;">
          <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#8a7568;">Username</p>
          <p style="margin:4px 0 0;font-weight:800;color:#1c1410;font-size:1.1rem;">${username}</p>
        </div>
        <a href="${link}" style="display:block;text-align:center;background:#b05c40;color:#fff;font-weight:700;font-size:15px;padding:14px;border-radius:8px;text-decoration:none;">
          Ver pedido e aprovar / rejeitar
        </a>
        <p style="color:#aaa;font-size:12px;margin-top:20px;text-align:center;">
          Se não reconheces este pedido, ignora este email.
        </p>
      </div>
    `,
  });
};
