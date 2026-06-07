import nodemailer from "nodemailer";
import { logger } from "./logger.js";

// Use SMTP env vars if configured, otherwise use a test account (ethereal.email)
let transporter: nodemailer.Transporter | null = null;

async function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Ethereal test account for development
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  }
  return transporter;
}

const FROM_EMAIL = process.env.FROM_EMAIL ?? "BarberBook <noreply@barberbook.com>";
const SHOP_NAME = process.env.SHOP_NAME ?? "BarberBook";

export async function sendBookingConfirmationEmail(booking: {
  id: number;
  customerName: string;
  customerEmail?: string | null;
  barberName: string;
  startTime: string;
  totalPrice: number;
  totalDuration: number;
  paymentMethod: string;
  services: { name: string; price: number; duration: number }[];
}) {
  if (!booking.customerEmail) return;

  const t = await getTransporter();
  const dateStr = new Date(booking.startTime).toLocaleString("en-GB", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const serviceList = booking.services
    .map((s) => `<tr><td style="padding:6px 0">${s.name}</td><td style="padding:6px 0;text-align:right">£${s.price.toFixed(2)}</td></tr>`)
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:sans-serif;color:#111;background:#f8f8f8;margin:0;padding:0">
  <div style="max-width:520px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.08)">
    <div style="background:#111;padding:32px 40px;text-align:center">
      <h1 style="color:#fff;margin:0;font-size:24px;letter-spacing:.1em">${SHOP_NAME}</h1>
      <p style="color:#aaa;margin:8px 0 0;font-size:14px">Booking Confirmation</p>
    </div>
    <div style="padding:32px 40px">
      <p style="font-size:16px;margin:0 0 24px">Hi ${booking.customerName}, your booking is confirmed!</p>
      <div style="background:#f4f4f4;border-radius:8px;padding:20px 24px;margin-bottom:24px">
        <p style="margin:0 0 8px;font-size:13px;color:#666;text-transform:uppercase;letter-spacing:.08em">Appointment Details</p>
        <p style="margin:0 0 4px;font-size:16px;font-weight:600">${dateStr}</p>
        <p style="margin:0;color:#555">With ${booking.barberName} &bull; ${booking.totalDuration} minutes</p>
      </div>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
        ${serviceList}
        <tr style="border-top:1px solid #eee">
          <td style="padding:10px 0;font-weight:700">Total</td>
          <td style="padding:10px 0;font-weight:700;text-align:right">£${booking.totalPrice.toFixed(2)}</td>
        </tr>
      </table>
      <p style="color:#777;font-size:13px;margin:0">
        Payment: <strong>${booking.paymentMethod === "in_shop" ? "Pay in shop" : "Paid online"}</strong>
      </p>
    </div>
    <div style="padding:20px 40px;border-top:1px solid #eee;text-align:center">
      <p style="color:#aaa;font-size:12px;margin:0">Booking #${booking.id} &bull; ${SHOP_NAME}</p>
    </div>
  </div>
</body>
</html>`;

  try {
    const info = await t.sendMail({
      from: FROM_EMAIL,
      to: booking.customerEmail,
      subject: `Booking confirmed — ${dateStr}`,
      html,
    });
    logger.info({ messageId: info.messageId }, "Booking confirmation email sent");
    // Log preview URL for ethereal in dev
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      logger.info({ previewUrl }, "Email preview URL");
    }
  } catch (err) {
    logger.error({ err }, "Failed to send email");
    throw err;
  }
}

export async function sendMarketingReminderEmail(opts: {
  to: string;
  customerName: string;
  weeksSince: number;
  message: string;
}) {
  const t = await getTransporter();
  const html = `
<!DOCTYPE html>
<html>
<body style="font-family:sans-serif;color:#111;background:#f8f8f8;margin:0;padding:0">
  <div style="max-width:520px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.08)">
    <div style="background:#111;padding:32px 40px;text-align:center">
      <h1 style="color:#fff;margin:0;font-size:24px;letter-spacing:.1em">${SHOP_NAME}</h1>
    </div>
    <div style="padding:32px 40px">
      <p style="font-size:16px">Hi ${opts.customerName},</p>
      <p style="font-size:16px;line-height:1.6">${opts.message || `It's been ${opts.weeksSince} weeks since your last visit — time to book your next appointment!`}</p>
      <div style="text-align:center;margin:32px 0">
        <a href="${process.env.BOOKING_URL ?? "#"}" style="background:#111;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px">Book Now</a>
      </div>
      <p style="color:#aaa;font-size:13px">If you no longer wish to receive these messages, simply ignore this email.</p>
    </div>
  </div>
</body>
</html>`;

  const info = await t.sendMail({
    from: FROM_EMAIL,
    to: opts.to,
    subject: `${SHOP_NAME} — We miss you!`,
    html,
  });
  logger.info({ messageId: info.messageId, to: opts.to }, "Marketing email sent");
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    logger.info({ previewUrl }, "Email preview URL");
  }
}
