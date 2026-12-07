// Made by Hexo
import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../config/env";

let transporter: Transporter | null | undefined;

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Lazily creates the SMTP transport, or returns null when SMTP is not configured. */
function getTransporter(): Transporter | null {
  if (transporter !== undefined) {
    return transporter;
  }

  if (!env.SMTP_HOST) {
    transporter = null;
    return transporter;
  }

  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth:
      env.SMTP_USER && env.SMTP_PASS
        ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
        : undefined,
  });

  return transporter;
}

/**
 * Sends the password reset message.
 * In development without SMTP it writes the link to the server log so the flow stays testable.
 */
export async function sendPasswordResetEmail(
  to: string,
  name: string,
  resetUrl: string,
): Promise<void> {
  const transport = getTransporter();

  if (!transport) {
    if (env.NODE_ENV === "production") {
      throw new Error("SMTP is not configured. Set SMTP_HOST and related variables.");
    }

    console.info(`[mailer] SMTP not configured. Password reset link for ${to}: ${resetUrl}`);
    return;
  }

  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(resetUrl);

  await transport.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: "Redefinição de senha - Fastwork",
    text: [
      `Olá, ${name}.`,
      "",
      "Recebemos um pedido para redefinir a senha da sua conta Fastwork.",
      `Abra este link para criar uma nova senha: ${resetUrl}`,
      "",
      `O link expira em ${env.PASSWORD_RESET_TTL_MINUTES} minutos.`,
      "Se você não fez este pedido, ignore esta mensagem.",
    ].join("\n"),
    html: `
      <p>Olá, ${safeName}.</p>
      <p>Recebemos um pedido para redefinir a senha da sua conta Fastwork.</p>
      <p><a href="${safeUrl}">Criar uma nova senha</a></p>
      <p>O link expira em ${env.PASSWORD_RESET_TTL_MINUTES} minutos.</p>
      <p>Se você não fez este pedido, ignore esta mensagem.</p>
    `,
  });
}
