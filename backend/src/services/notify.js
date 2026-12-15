import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let cachedTransporter = null;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    return null;
  }
  cachedTransporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
  return cachedTransporter;
}

function wrapHtmlTemplate(title, bodyHtml) {
  return `
    <div style="font-family: Inter, Arial, sans-serif; background:#F8FAFC; padding:24px; color:#0B1F3A;">
      <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border-radius:12px; overflow:hidden; border:1px solid #E2E8F0;">
        <div style="background:#0B1F3A; padding:20px 24px; border-bottom:4px solid #F5A623;">
          <h1 style="margin:0; font-size:20px; color:#FFFFFF;">TilakMotors</h1>
          <p style="margin:4px 0 0; font-size:12px; color:#F5A623;">Aapka Maal, Hamari Zimmedari</p>
        </div>
        <div style="padding:24px;">
          <h2 style="margin-top:0; font-size:18px; color:#0B1F3A;">${title}</h2>
          ${bodyHtml}
        </div>
        <div style="background:#F1F5F9; padding:14px 24px; font-size:12px; color:#475569;">
          TilakMotors • All-India Transport &amp; Logistics
        </div>
      </div>
    </div>
  `;
}

export async function sendEmail({ to, subject, html }) {
  if (!to) return { delivered: false, reason: 'No recipient' };
  const transporter = getTransporter();
  if (!transporter) {
    if (env.nodeEnv !== 'test') {
      console.log(`[DEV EMAIL] To: ${to} | Subject: ${subject}`);
    }
    return { delivered: true, mode: 'dev-log' };
  }
  const info = await transporter.sendMail({
    from: `"TilakMotors" <${env.smtp.user}>`,
    to,
    subject,
    html,
  });
  return { delivered: true, messageId: info.messageId };
}

export function buildWhatsAppLink(phone = env.whatsappNumber, message = '') {
  const cleanPhone = String(phone).replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Pluggable WhatsApp Business API interface.
 * Currently returns a click-to-chat URL; swap implementation when WABA credentials are added.
 */
export async function sendWhatsApp({ to, templateName, params = [], fallbackText = '' }) {
  const url = buildWhatsAppLink(to, fallbackText);
  if (env.nodeEnv !== 'test') {
    console.log(`[WHATSAPP STUB] template=${templateName} to=${to} params=${JSON.stringify(params)}`);
  }
  return { queued: true, provider: 'click-to-chat-stub', url };
}

export async function notifyCustomerEnquiryAck(booking) {
  if (!booking.customer?.email) return null;
  const subject = `Enquiry received – ${booking.bookingId} | TilakMotors`;
  const html = wrapHtmlTemplate(
    `Thank you, ${booking.customer.name}!`,
    `
      <p>We have received your transport enquiry <strong>${booking.bookingId}</strong>.</p>
      <p><strong>Route:</strong> ${booking.pickup.city}, ${booking.pickup.state} → ${booking.delivery.city}, ${booking.delivery.state}</p>
      <p><strong>Goods:</strong> ${booking.goods.name} (${booking.goods.weight} ${booking.goods.unit})</p>
      <p>Hamari team 2–4 ghante me aapse call ya WhatsApp par price quote ke saath contact karegi.</p>
    `
  );
  return sendEmail({ to: booking.customer.email, subject, html });
}

export async function notifyAdminNewEnquiry(booking) {
  const subject = `New enquiry: ${booking.pickup.city} -> ${booking.delivery.city} (${booking.goods.weight} ${booking.goods.unit})`;
  const html = wrapHtmlTemplate(
    `New Booking Enquiry: ${booking.bookingId}`,
    `
      <p><strong>Customer:</strong> ${booking.customer.name} (${booking.customer.mobile})</p>
      <p><strong>Route:</strong> ${booking.pickup.city} → ${booking.delivery.city}</p>
      <p><strong>Goods:</strong> ${booking.goods.name} — ${booking.goods.weight} ${booking.goods.unit} (${booking.goods.loadType})</p>
      <p><strong>Truck Preference:</strong> ${booking.truckPreference?.type || 'Any'}</p>
    `
  );
  return sendEmail({ to: env.adminEmail, subject, html });
}

export async function notifyQuoteSent(booking, quote) {
  if (!booking.customer?.email) return null;
  const subject = `Your transport quote – ${quote.quoteId} | TilakMotors`;
  const breakdownRows = (quote.breakdown || [])
    .map(
      (b) =>
        `<tr><td style="padding:6px 0; border-bottom:1px solid #E2E8F0;">${b.label}</td><td style="padding:6px 0; text-align:right; border-bottom:1px solid #E2E8F0;">₹${b.amount}</td></tr>`
    )
    .join('');

  const html = wrapHtmlTemplate(
    `Quote Ready for ${booking.bookingId}`,
    `
      <p>Dear ${booking.customer.name},</p>
      <p>Here is your transport quote (<strong>${quote.quoteId}</strong>):</p>
      <p style="font-size:22px; font-weight:700; color:#0B1F3A;">Total: ₹${quote.amount}</p>
      ${breakdownRows ? `<table style="width:100%; border-collapse:collapse; margin:12px 0;">${breakdownRows}</table>` : ''}
      <p><strong>Valid Until:</strong> ${new Date(quote.validUntil).toDateString()}</p>
      ${quote.note ? `<p><strong>Note:</strong> ${quote.note}</p>` : ''}
    `
  );
  return sendEmail({ to: booking.customer.email, subject, html });
}

export async function notifyStatusUpdate(booking, note = '') {
  if (!booking.customer?.email) return null;
  const subject = `Booking ${booking.bookingId} update: ${booking.status} | TilakMotors`;
  const html = wrapHtmlTemplate(
    `Status Updated: ${booking.status}`,
    `
      <p>Dear ${booking.customer.name},</p>
      <p>Your booking <strong>${booking.bookingId}</strong> is now <strong>${booking.status}</strong>.</p>
      ${booking.trackingId ? `<p><strong>Tracking ID:</strong> ${booking.trackingId}</p>` : ''}
      ${note ? `<p><strong>Update Note:</strong> ${note}</p>` : ''}
    `
  );
  return sendEmail({ to: booking.customer.email, subject, html });
}
