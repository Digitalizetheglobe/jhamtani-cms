const nodemailer = require('nodemailer');

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const formatValue = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value)) return value.map((item) => formatValue(item)).join(', ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};

const getSmtpConfig = () => {
  const user = process.env.SMTP_USER || process.env.EMAIL_USER || '';
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS || '';
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? String(process.env.SMTP_SECURE).toLowerCase() === 'true'
      : port === 465;

  return {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure,
    user,
    pass,
    from: process.env.FROM_EMAIL || user,
    to: process.env.TO_EMAIL || user,
  };
};

const isMailConfigured = () => {
  const { user, pass, to } = getSmtpConfig();
  return Boolean(user && pass && to);
};

const createTransporter = () => {
  const { host, port, secure, user, pass } = getSmtpConfig();
  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
};

const defaultEmailSettings = () => {
  const { to, from } = getSmtpConfig();
  return {
    sendEmailOnSubmission: true,
    recipientEmails: to ? [to] : [],
    fromEmail: from || '',
  };
};

const findReplyTo = (data = {}) => {
  const emailKey = Object.keys(data).find((key) =>
    /email/i.test(key)
  );
  const value = emailKey ? String(data[emailKey] || '').trim() : '';
  return value.includes('@') ? value : undefined;
};

const buildSubmissionEmail = ({ form, data }) => {
  const fields = Array.isArray(form.fields) ? form.fields : [];
  const labelByName = {};
  fields.forEach((field) => {
    if (field?.name) labelByName[field.name] = field.label || field.name;
  });

  const rows = Object.entries(data || {})
    .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
    .map(([key, value]) => {
      const label = labelByName[key] || key;
      return `<tr>
        <td style="padding:8px 12px;border:1px solid #e5e5e5;font-weight:600;vertical-align:top;width:35%;">${escapeHtml(label)}</td>
        <td style="padding:8px 12px;border:1px solid #e5e5e5;">${escapeHtml(formatValue(value))}</td>
      </tr>`;
    })
    .join('');

  const title = form.title || 'Website form';
  const html = `
    <div style="font-family:Arial,sans-serif;color:#222;">
      <h2 style="margin:0 0 8px;">New enquiry: ${escapeHtml(title)}</h2>
      <p style="margin:0 0 16px;color:#555;">Page: ${escapeHtml(form.page || '—')}</p>
      <table style="border-collapse:collapse;width:100%;max-width:640px;">
        ${rows || '<tr><td style="padding:8px 12px;">No fields submitted</td></tr>'}
      </table>
    </div>
  `;

  return {
    subject: `New enquiry from ${title}`,
    html,
    text: Object.entries(data || {})
      .map(([key, value]) => `${labelByName[key] || key}: ${formatValue(value)}`)
      .join('\n'),
  };
};

const sendSubmissionEmail = async ({ form, data }) => {
  if (!isMailConfigured()) {
    console.warn('SMTP is not configured. Form submission was saved but email was not sent.');
    return { sent: false, reason: 'SMTP is not configured' };
  }

  const smtp = getSmtpConfig();
  const recipients = Array.isArray(form.emailSettings?.recipientEmails)
    ? form.emailSettings.recipientEmails.filter(Boolean)
    : [];
  const to = recipients.length ? recipients.join(',') : smtp.to;
  const from = form.emailSettings?.fromEmail || smtp.from;
  const message = buildSubmissionEmail({ form, data });
  const replyTo = findReplyTo(data);

  const transporter = createTransporter();
  await transporter.sendMail({
    from,
    to,
    replyTo,
    subject: message.subject,
    html: message.html,
    text: message.text,
  });

  return { sent: true, to };
};

module.exports = {
  defaultEmailSettings,
  sendSubmissionEmail,
};
