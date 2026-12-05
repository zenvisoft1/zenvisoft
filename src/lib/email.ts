import { Resend } from 'resend';

export interface QuotationNotificationPayload {
  id: string;
  fullName: string;
  email: string;
  company?: string;
  phone?: string;
  service: string;
  budget?: string;
  timeline?: string;
  preferredContact?: string;
  referenceLink?: string;
  timezone?: string;
  details: string;
}

export interface MessageNotificationPayload {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}

const CLIENT_AUTOREPLY_TEXT =
  'Thanks for contacting Zenvisoft. We received your request and will reply within 24 hours.';

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeEmailHeaderText(input: string, maxLen = 120): string {
  return input
    .replace(/[\r\n\u0000-\u001F\u007F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function extractDigitsOnly(phone?: string): string {
  if (!phone) return '';
  return phone.replace(/\D/g, '');
}

function getEmailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim() || '';
  const toEmail =
    process.env.CONTACT_TO_EMAIL?.trim() || 'inbox@zenvisoft.io';
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    'Zenvisoft <onboarding@resend.dev>';
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '') ||
    'http://localhost:3000';
  const sendAutoReply = process.env.SEND_CLIENT_AUTOREPLY === 'true';

  const isConfigured =
    Boolean(apiKey) &&
    apiKey !== 'your_resend_api_key' &&
    apiKey !== 're_your_resend_api_key';

  return {
    apiKey,
    toEmail,
    fromEmail,
    siteUrl,
    sendAutoReply,
    isConfigured,
  };
}

async function maybeSendClientAutoReply(
  resend: Resend,
  fromEmail: string,
  clientEmail: string
): Promise<void> {
  const safeClientEmail = sanitizeEmailHeaderText(clientEmail, 160);
  if (!safeClientEmail) return;

  await resend.emails.send({
    from: fromEmail,
    to: [safeClientEmail],
    subject: 'We received your request — Zenvisoft',
    text: CLIENT_AUTOREPLY_TEXT,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a;">
        <h2 style="margin: 0 0 12px; color: #01163B; font-size: 20px;">Zenvisoft</h2>
        <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #334155;">
          ${escapeHtml(CLIENT_AUTOREPLY_TEXT)}
        </p>
      </div>
    `,
  });
}

export async function sendNewQuotationEmail(
  payload: QuotationNotificationPayload
): Promise<void> {
  const cfg = getEmailConfig();
  if (!cfg.isConfigured) {
    return;
  }

  const resend = new Resend(cfg.apiKey);
  const dashboardUrl = `${cfg.siteUrl}/dashboard/quotations/${encodeURIComponent(payload.id)}`;
  const phoneDigits = extractDigitsOnly(payload.phone);
  const whatsAppReplyUrl =
    phoneDigits.length >= 7
      ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
          `Hello ${payload.fullName}, thanks for reaching out to Zenvisoft regarding ${payload.service}.`
        )}`
      : null;

  const subject = `New inquiry: ${sanitizeEmailHeaderText(payload.service, 70)} from ${sanitizeEmailHeaderText(payload.fullName, 60)}`;
  const safeReplyTo = sanitizeEmailHeaderText(payload.email, 160);

  const textLines = [
    `New inquiry from ${payload.fullName}`,
    `----------------------------------------`,
    `Full Name: ${payload.fullName}`,
    `Work Email: ${payload.email}`,
    payload.company ? `Company: ${payload.company}` : null,
    payload.phone ? `Phone / WhatsApp: ${payload.phone}` : null,
    `Service: ${payload.service}`,
    payload.budget ? `Investment Range: ${payload.budget}` : null,
    payload.timeline ? `Expected Timeline: ${payload.timeline}` : null,
    payload.preferredContact
      ? `Preferred Contact: ${payload.preferredContact}`
      : null,
    payload.referenceLink
      ? `Reference Link: ${payload.referenceLink}`
      : null,
    payload.timezone ? `Client Timezone: ${payload.timezone}` : null,
    ``,
    `Requirements:`,
    payload.details,
    ``,
    `Open in dashboard: ${dashboardUrl}`,
    whatsAppReplyUrl ? `Reply on WhatsApp: ${whatsAppReplyUrl}` : null,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 620px; margin: 0 auto; color: #0f172a; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
      <div style="background: #01163B; color: #ffffff; padding: 20px 24px;">
        <p style="margin: 0; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #93c5fd; font-weight: 700;">Zenvisoft Console</p>
        <h2 style="margin: 6px 0 0; font-size: 20px; font-weight: 800;">New Quotation Request</h2>
      </div>

      <div style="padding: 24px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 20px;">
          <tr><td style="padding: 8px 0; font-weight: 600; color: #475569; width: 150px;">Full Name</td><td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.fullName)}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: 600; color: #475569;">Work Email</td><td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.email)}</td></tr>
          ${payload.company ? `<tr><td style="padding: 8px 0; font-weight: 600; color: #475569;">Company</td><td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.company)}</td></tr>` : ''}
          ${payload.phone ? `<tr><td style="padding: 8px 0; font-weight: 600; color: #475569;">Phone / WhatsApp</td><td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.phone)}</td></tr>` : ''}
          <tr><td style="padding: 8px 0; font-weight: 600; color: #475569;">Service</td><td style="padding: 8px 0; color: #0f172a; font-weight: 600;">${escapeHtml(payload.service)}</td></tr>
          ${payload.budget ? `<tr><td style="padding: 8px 0; font-weight: 600; color: #475569;">Investment Range</td><td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.budget)}</td></tr>` : ''}
          ${payload.timeline ? `<tr><td style="padding: 8px 0; font-weight: 600; color: #475569;">Timeline</td><td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.timeline)}</td></tr>` : ''}
          ${payload.preferredContact ? `<tr><td style="padding: 8px 0; font-weight: 600; color: #475569;">Preferred Contact</td><td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.preferredContact)}</td></tr>` : ''}
          ${payload.referenceLink && payload.referenceLink.startsWith('https://') ? `<tr><td style="padding: 8px 0; font-weight: 600; color: #475569;">Reference Link</td><td style="padding: 8px 0; color: #0f172a;"><a href="${escapeHtml(payload.referenceLink)}" style="color: #1d4ed8; word-break: break-all;">${escapeHtml(payload.referenceLink)}</a></td></tr>` : payload.referenceLink ? `<tr><td style="padding: 8px 0; font-weight: 600; color: #475569;">Reference Link</td><td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.referenceLink)}</td></tr>` : ''}
          ${payload.timezone ? `<tr><td style="padding: 8px 0; font-weight: 600; color: #475569;">Client Timezone</td><td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.timezone)}</td></tr>` : ''}
        </table>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
          <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b;">Requirements</p>
          <div style="font-size: 14px; line-height: 1.65; color: #1e293b; white-space: pre-wrap;">${escapeHtml(payload.details)}</div>
        </div>

        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          <a href="${escapeHtml(dashboardUrl)}" style="display: inline-block; background: #01163B; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; padding: 11px 20px; border-radius: 999px; margin-right: 10px;">
            Open in dashboard
          </a>
          ${
            whatsAppReplyUrl
              ? `<a href="${escapeHtml(whatsAppReplyUrl)}" style="display: inline-block; background: #16a34a; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; padding: 11px 20px; border-radius: 999px;">
                  Reply on WhatsApp
                </a>`
              : ''
          }
        </div>
      </div>
    </div>
  `;

  const { error } = await resend.emails.send({
    from: cfg.fromEmail,
    to: [cfg.toEmail],
    replyTo: safeReplyTo || undefined,
    subject,
    text: textLines,
    html,
  });

  if (error) {
    throw new Error(`Resend quotation email rejected: ${error.name || 'Error'}`);
  }

  if (cfg.sendAutoReply) {
    await maybeSendClientAutoReply(resend, cfg.fromEmail, payload.email).catch(
      () => undefined
    );
  }
}

export async function sendNewMessageEmail(
  payload: MessageNotificationPayload
): Promise<void> {
  const cfg = getEmailConfig();
  if (!cfg.isConfigured) {
    return;
  }

  const resend = new Resend(cfg.apiKey);
  const dashboardUrl = `${cfg.siteUrl}/dashboard/messages?selected=${encodeURIComponent(payload.id)}`;
  const subject = `New message: ${sanitizeEmailHeaderText(payload.subject, 100)}`;
  const safeReplyTo = sanitizeEmailHeaderText(payload.email, 160);

  const text = [
    `New message from ${payload.name}`,
    `----------------------------------------`,
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Subject: ${payload.subject}`,
    ``,
    `Message:`,
    payload.message,
    ``,
    `Open in dashboard: ${dashboardUrl}`,
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 620px; margin: 0 auto; color: #0f172a; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
      <div style="background: #01163B; color: #ffffff; padding: 20px 24px;">
        <p style="margin: 0; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #93c5fd; font-weight: 700;">Zenvisoft Console</p>
        <h2 style="margin: 6px 0 0; font-size: 20px; font-weight: 800;">New Direct Message</h2>
      </div>

      <div style="padding: 24px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 20px;">
          <tr><td style="padding: 8px 0; font-weight: 600; color: #475569; width: 130px;">Name</td><td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.name)}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: 600; color: #475569;">Email</td><td style="padding: 8px 0; color: #0f172a;">${escapeHtml(payload.email)}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: 600; color: #475569;">Subject</td><td style="padding: 8px 0; color: #0f172a; font-weight: 600;">${escapeHtml(payload.subject)}</td></tr>
        </table>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
          <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b;">Message</p>
          <div style="font-size: 14px; line-height: 1.65; color: #1e293b; white-space: pre-wrap;">${escapeHtml(payload.message)}</div>
        </div>

        <a href="${escapeHtml(dashboardUrl)}" style="display: inline-block; background: #01163B; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; padding: 11px 20px; border-radius: 999px;">
          Open in dashboard
        </a>
      </div>
    </div>
  `;

  const { error } = await resend.emails.send({
    from: cfg.fromEmail,
    to: [cfg.toEmail],
    replyTo: safeReplyTo || undefined,
    subject,
    text,
    html,
  });

  if (error) {
    throw new Error(`Resend message email rejected: ${error.name || 'Error'}`);
  }

  if (cfg.sendAutoReply) {
    await maybeSendClientAutoReply(resend, cfg.fromEmail, payload.email).catch(
      () => undefined
    );
  }
}

