import nodemailer from "nodemailer";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.EMAIL_SERVER_HOST,
    port: Number(process.env.EMAIL_SERVER_PORT ?? 587),
    auth: {
      user: process.env.EMAIL_SERVER_USER,
      pass: process.env.EMAIL_SERVER_PASSWORD,
    },
  });
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const resetUrl = `${APP_URL}/reset-password?token=${token}`;
  const transporter = getTransporter();

  await transporter.sendMail({
    from: process.env.EMAIL_FROM ?? "noreply@example.com",
    to: email,
    subject: "Восстановление пароля",
    html: `
      <p>Вы запросили восстановление пароля.</p>
      <p>Перейдите по ссылке ниже (действительна 1 час):</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>Если вы не запрашивали восстановление — проигнорируйте это письмо.</p>
    `,
  });
}

export async function sendMagicLinkEmail(email: string, token: string) {
  const loginUrl = `${APP_URL}/auth/magic?token=${token}`;
  const transporter = getTransporter();

  await transporter.sendMail({
    from: process.env.EMAIL_FROM ?? "noreply@example.com",
    to: email,
    subject: "Ссылка для входа",
    html: `
      <p>Нажмите на ссылку ниже для входа (действительна 1 час):</p>
      <p><a href="${loginUrl}">${loginUrl}</a></p>
      <p>Если вы не запрашивали вход — проигнорируйте это письмо.</p>
    `,
  });
}
