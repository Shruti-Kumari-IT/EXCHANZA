const nodemailer = require('nodemailer');

/* ─────────────────────────────────────────────────────────────
   Build transporter — only once, lazily on first use
───────────────────────────────────────────────────────────── */
let _transporter = null;
function getTransporter() {
  if (_transporter) return _transporter;
  _transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: { rejectUnauthorized: false },
  });
  return _transporter;
}

/* ─────────────────────────────────────────────────────────────
   Guard — skip if not configured
───────────────────────────────────────────────────────────── */
function isConfigured() {
  const u = process.env.EMAIL_USER || '';
  const p = process.env.EMAIL_PASS || '';
  const placeholders = ['your_email', 'your_16char', 'REPLACE_WITH', 'your_app_password', 'placeholder'];
  const isPlaceholder = (s) => !s || placeholders.some(ph => s.toLowerCase().includes(ph.toLowerCase()));
  return !isPlaceholder(u) && !isPlaceholder(p);
}

/* ─────────────────────────────────────────────────────────────
   Shared HTML wrapper
───────────────────────────────────────────────────────────── */
function wrap(bodyHtml) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"/>
<style>
  body{font-family:'Segoe UI',Arial,sans-serif;background:#080c18;margin:0;padding:24px}
  .w{max-width:580px;margin:0 auto;background:#0f172a;border-radius:20px;overflow:hidden;border:1px solid rgba(99,102,241,0.2)}
  .hdr{background:linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899);padding:36px 32px;text-align:center}
  .hdr h1{color:#fff;font-size:26px;font-weight:900;margin:0;letter-spacing:-0.5px}
  .hdr p{color:rgba(255,255,255,0.75);margin:6px 0 0;font-size:13px}
  .body{padding:32px}
  .body p{color:#94a3b8;line-height:1.75;margin:0 0 14px;font-size:14px}
  .box{background:rgba(99,102,241,0.08);border:1px solid rgba(99,102,241,0.25);border-radius:14px;padding:18px 20px;margin:18px 0}
  .box p{margin:5px 0;color:#c7d2fe;font-size:13px}
  .otp{font-size:42px;font-weight:900;letter-spacing:10px;color:#fff;text-align:center;margin:24px 0;
    background:linear-gradient(135deg,#6366f1,#ec4899);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
  .btn{display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-weight:700;
    text-decoration:none;padding:14px 32px;border-radius:12px;font-size:14px;margin-top:8px}
  .ftr{background:#020617;padding:20px 32px;text-align:center;color:#475569;font-size:12px}
  .ftr a{color:#6366f1;text-decoration:none}
  strong{color:#e2e8f0}
</style></head><body>
<div class="w">
  <div class="hdr"><h1>⇄ EXCHANZA</h1><p>Trade Skills · Not Money</p></div>
  <div class="body">${bodyHtml}</div>
  <div class="ftr">
    <p>Need help? <a href="mailto:shrutipanjiyar8@gmail.com">shrutipanjiyar8@gmail.com</a>
    · <a href="https://wa.me/918271460401">WhatsApp</a></p>
    <p style="margin-top:6px">© 2026 EXCHANZA · Built by Shruti Panjiyar</p>
    <p style="margin-top:4px">
      <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/privacy">Privacy</a>
      · <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/terms">Terms</a>
    </p>
  </div>
</div></body></html>`;
}

/* ─────────────────────────────────────────────────────────────
   send helper
───────────────────────────────────────────────────────────── */
async function send({ to, subject, html }) {
  if (!isConfigured()) {
    console.log(`[Mailer] ⚠️  Email not configured — skipping "${subject}" to ${to}`);
    console.log(`[Mailer]    EMAIL_USER=${process.env.EMAIL_USER || '(not set)'}`);
    console.log(`[Mailer]    EMAIL_PASS=${process.env.EMAIL_PASS ? '(set, ' + process.env.EMAIL_PASS.length + ' chars)' : '(not set)'}`);
    throw new Error('Email not configured');
  }
  console.log(`[Mailer] 📤 Sending "${subject}" to ${to} via ${process.env.EMAIL_USER}...`);
  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || `EXCHANZA <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`[Mailer] ✅ Sent "${subject}" to ${to}`);
  } catch (err) {
    console.error(`[Mailer] ❌ Failed: ${err.message}`);
    throw err;
  }
}

/* ═══════════════════════════════════════════════════════════
   WELCOME EMAIL  (after registration)
═══════════════════════════════════════════════════════════ */
async function sendWelcomeEmail({ to, name }) {
  await send({
    to, subject: `Welcome to EXCHANZA, ${name}! 🎉`,
    html: wrap(`
      <p>Hi <strong>${name}</strong> 👋</p>
      <p>You've just joined <strong>EXCHANZA</strong> — the skill exchange platform where you trade what you know for what you want to learn. Completely free.</p>
      <div class="box">
        <p>🔄 <strong>Smart Matching</strong> — AI pairs you with the perfect skill partner</p>
        <p>⚡ <strong>XP & Badges</strong> — earn points, unlock rewards every session</p>
        <p>💬 <strong>Real-Time Chat</strong> — instant messaging built right in</p>
        <p>📅 <strong>Session Scheduler</strong> — plan and track every exchange</p>
      </div>
      <p>Complete your onboarding to add your skills and start getting matched!</p>
      <div style="text-align:center;margin-top:24px">
        <a class="btn" href="${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard">
          Complete Your Profile →
        </a>
      </div>
    `),
  });
}

/* ═══════════════════════════════════════════════════════════
   LOGIN ALERT EMAIL
═══════════════════════════════════════════════════════════ */
async function sendLoginEmail({ to, name }) {
  const now = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short',
  });
  await send({
    to, subject: 'New login to your EXCHANZA account',
    html: wrap(`
      <p>Hi <strong>${name}</strong>,</p>
      <p>A successful login was just detected on your EXCHANZA account.</p>
      <div class="box">
        <p>🕐 <strong>Time:</strong> ${now} IST</p>
        <p>✅ <strong>Status:</strong> Login successful</p>
      </div>
      <p>If this was you, great — no action needed. If you did <strong>not</strong> log in, please change your password immediately.</p>
      <div style="text-align:center;margin-top:20px">
        <a class="btn" href="${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard">Go to Dashboard →</a>
      </div>
    `),
  });
}

/* ═══════════════════════════════════════════════════════════
   FORGOT PASSWORD OTP EMAIL
═══════════════════════════════════════════════════════════ */
async function sendForgotPasswordEmail({ to, name, otp }) {
  await send({
    to, subject: 'Your EXCHANZA password reset OTP',
    html: wrap(`
      <p>Hi <strong>${name}</strong>,</p>
      <p>We received a request to reset your EXCHANZA password. Use the OTP below — it expires in <strong>10 minutes</strong>.</p>
      <div class="otp">${otp}</div>
      <div class="box">
        <p>⚠️ Never share this OTP with anyone.</p>
        <p>If you didn't request this, you can safely ignore this email.</p>
      </div>
      <p>Once you have the OTP, go back to the app and enter it along with your new password.</p>
    `),
  });
}

/* ═══════════════════════════════════════════════════════════
   PAYMENT CONFIRMATION EMAIL  (manual subscription)
═══════════════════════════════════════════════════════════ */
async function sendPaymentConfirmationEmail({ to, name, plan, amount }) {
  await send({
    to, subject: `EXCHANZA ${plan} Plan — Payment Received 🎉`,
    html: wrap(`
      <p>Hi <strong>${name}</strong>,</p>
      <p>Thank you for subscribing to the <strong>${plan}</strong> plan on EXCHANZA!</p>
      <div class="box">
        <p>📦 <strong>Plan:</strong> ${plan}</p>
        <p>💰 <strong>Amount:</strong> ₹${amount}/month</p>
        <p>✅ <strong>Status:</strong> Payment received — under review</p>
      </div>
      <p>Your plan will be activated within <strong>2–4 hours</strong> after we verify your payment screenshot. If you haven't already, please send the screenshot to our WhatsApp: <strong>+91 82714 60401</strong>.</p>
      <div style="text-align:center;margin-top:20px">
        <a class="btn" href="${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard">Go to Dashboard →</a>
      </div>
    `),
  });
}

module.exports = { sendWelcomeEmail, sendLoginEmail, sendForgotPasswordEmail, sendPaymentConfirmationEmail };
