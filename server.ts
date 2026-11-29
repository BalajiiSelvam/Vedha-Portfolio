import 'dotenv/config';
import express, { Request, Response } from 'express';
import nodemailer from 'nodemailer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Safe, non-backtracking email format check
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Simple in-memory sliding-window rate limiter per IP (5 submissions per 10 minutes)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Restrict payload size to guard against oversized bodies
  app.use('/api', express.json({ limit: '16kb' }));

  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error: 'Too many messages sent recently. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const rawName = typeof body?.name === 'string' ? body.name : '';
    const rawEmail = typeof body?.email === 'string' ? body.email : '';
    const rawMessage = typeof body?.message === 'string' ? body.message : '';

    const name = stripHeaderBreaks(rawName);
    const email = stripHeaderBreaks(rawEmail);
    const message = rawMessage.trim();

    if (!name || name.length < 2 || name.length > 120) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_INPUT',
        field: 'name',
        error: 'Please enter your name (between 2 and 120 characters).',
      });
      return;
    }

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_INPUT',
        field: 'email',
        error: 'Please enter a valid email address.',
      });
      return;
    }

    if (!message || message.length < 5 || message.length > 4000) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_INPUT',
        field: 'message',
        error: 'Please write a message (at least 5 characters).',
      });
      return;
    }

    const smtpHost = process.env.SMTP_HOST?.trim();
    const smtpPort = Number(process.env.SMTP_PORT) || 587;
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();
    const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || smtpUser;
    const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || smtpUser;

    if (!smtpHost || !smtpUser || !smtpPass || !toEmail || !fromEmail) {
      res.status(503).json({
        ok: false,
        code: 'SMTP_NOT_CONFIGURED',
        error:
          'Email delivery is ready—configure SMTP_HOST, SMTP_USER, SMTP_PASS, and CONTACT_TO_EMAIL in Secrets to activate sending.',
      });
      return;
    }

    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const safeHtmlName = escapeHtml(name);
      const safeHtmlEmail = escapeHtml(email);
      const safeHtmlMessage = escapeHtml(message).replace(/\n/g, '<br />');

      await transporter.sendMail({
        from: `"Portfolio Contact" <${fromEmail}>`,
        to: toEmail,
        replyTo: email,
        subject: `Portfolio Message from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        html: `
          <div style="font-family: sans-serif; line-height: 1.6; color: #1f2937;">
            <h2 style="margin-bottom: 12px;">New Portfolio Contact Message</h2>
            <p><strong>Name:</strong> ${safeHtmlName}</p>
            <p><strong>Email:</strong> ${safeHtmlEmail}</p>
            <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
            <p style="white-space: normal;">${safeHtmlMessage}</p>
          </div>
        `,
      });

      res.status(200).json({
        ok: true,
        message: 'Thank you! Your message has been sent successfully.',
      });
    } catch {
      res.status(502).json({
        ok: false,
        code: 'MAIL_DELIVERY_FAILED',
        error:
          'Unable to send the email right now. Please verify your SMTP settings or try again later.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
