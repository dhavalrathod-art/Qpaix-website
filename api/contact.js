// Vercel serverless function: POST /api/contact
// Receives the contact form (JSON), checks it, and emails it to HR through Resend (https://resend.com).
// The visitor also gets a short "we got your message" reply (only once the qpaix.com domain is verified in Resend).
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY   required. The API key from Resend.
//   CONTACT_TO       optional. Who receives the enquiries. Default: hr@qpaix.com
//   CONTACT_FROM     optional. Sender. Default: "Qpaix Website <onboarding@resend.dev>" (Resend's test sender).
//                    After verifying qpaix.com in Resend, set it to e.g. "Qpaix Website <website@qpaix.com>".
//   CONTACT_DRY_RUN  optional. "1" = do not send, only log (used for local testing).
// No npm packages needed: it calls the Resend REST API with fetch.

const TO = process.env.CONTACT_TO || 'hr@qpaix.com';
const FROM = process.env.CONTACT_FROM || 'Qpaix Website <onboarding@resend.dev>';
const TEST_SENDER = /@resend\.dev>?$/i.test(FROM);

const SERVICES = ['Software Development', 'Enterprise AI', 'Data Analytics', 'Cloud Services', 'IoT Solutions', 'Drone Services', 'IT Consulting & Security', 'Not sure yet'];
const LIMITS = { name: 100, phone: 20, email: 150, company: 150, service: 60, budget: 40, timeline: 40, source: 60, message: 5000 };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
const oneLine = (s) => s.replace(/[\r\n]+/g, ' ');

function validate(body) {
  const d = {};
  for (const [k, max] of Object.entries(LIMITS)) d[k] = clean(body[k], max);
  d.nda = body.nda === true || body.nda === 'on' || body.nda === 'yes';
  const errors = {};
  if (d.name.length < 2) errors.name = 'Please enter your name.';
  if (d.phone.replace(/\D/g, '').length < 10) errors.phone = 'Please enter a valid phone number.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) errors.email = 'Please enter a valid email address.';
  if (d.message.length < 10) errors.message = 'Please add a few words about your project.';
  if (d.service && !SERVICES.includes(d.service)) d.service = '';
  return { d, errors };
}

const row = (label, value) => value ? `<tr><td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;color:#64748B;font-size:13px;width:150px;vertical-align:top">${label}</td><td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;color:#0F172A;font-size:14px;font-weight:600">${value}</td></tr>` : '';

function hrEmail(d, meta) {
  const html = `<!doctype html><html><body style="margin:0;background:#F5F8FB;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:620px;margin:0 auto;padding:24px">
    <div style="background:#042439;color:#fff;border-radius:16px 16px 0 0;padding:22px 24px">
      <p style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#67E8F9">New website enquiry</p>
      <p style="margin:6px 0 0;font-size:20px;font-weight:bold">${esc(d.name)}${d.company ? ` · ${esc(d.company)}` : ''}</p>
    </div>
    <div style="background:#fff;border:1px solid #E2E8F0;border-top:0;border-radius:0 0 16px 16px;padding:8px 10px 20px">
      <table style="width:100%;border-collapse:collapse">
        ${row('Name', esc(d.name))}
        ${row('Phone / WhatsApp', `<a href="tel:${esc(d.phone.replace(/[^\d+]/g, ''))}" style="color:#042439">${esc(d.phone)}</a>`)}
        ${row('Email', `<a href="mailto:${esc(d.email)}" style="color:#042439">${esc(d.email)}</a>`)}
        ${row('Company', esc(d.company))}
        ${row('Service', esc(d.service))}
        ${row('Budget', esc(d.budget))}
        ${row('Start', esc(d.timeline))}
        ${row('Heard about us', esc(d.source))}
        ${row('NDA first', d.nda ? 'Yes, wants to sign an NDA first' : '')}
      </table>
      <p style="margin:18px 14px 6px;color:#64748B;font-size:13px">Project details</p>
      <div style="margin:0 14px;padding:14px 16px;background:#F5F8FB;border-radius:12px;color:#0F172A;font-size:14px;line-height:1.6;white-space:pre-wrap">${esc(d.message)}</div>
      <p style="margin:18px 14px 0;color:#94A3B8;font-size:12px">Sent from the contact form on ${esc(meta.page)} · ${esc(meta.time)} IST. Reply to this email to answer ${esc(d.name.split(' ')[0])} directly.</p>
    </div>
  </div></body></html>`;
  const text = [
    'New website enquiry', '',
    `Name: ${d.name}`, `Phone: ${d.phone}`, `Email: ${d.email}`,
    d.company ? `Company: ${d.company}` : null, d.service ? `Service: ${d.service}` : null, d.budget ? `Budget: ${d.budget}` : null,
    d.timeline ? `Start: ${d.timeline}` : null, d.source ? `Heard about us: ${d.source}` : null, d.nda ? 'NDA first: yes' : null, '',
    'Project details:', d.message, '', `Sent from ${meta.page} · ${meta.time} IST`,
  ].filter((x) => x !== null).join('\n');
  return { html, text };
}

function replyEmail(d) {
  const first = esc(d.name.split(' ')[0]);
  const html = `<!doctype html><html><body style="margin:0;background:#F5F8FB;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:560px;margin:0 auto;padding:24px">
    <div style="background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:28px">
      <p style="margin:0;font-size:20px;font-weight:bold;color:#042439">Thank you, ${first}!</p>
      <p style="margin:14px 0 0;color:#334155;font-size:15px;line-height:1.6">We have received your message${d.service ? ` about <strong>${esc(d.service)}</strong>` : ''}. Someone from our team will call or email you within one business day.</p>
      <p style="margin:14px 0 0;color:#334155;font-size:15px;line-height:1.6">If it is urgent, call us on <a href="tel:+917946059032" style="color:#042439;font-weight:bold">+91 79 4605 9032</a> (Mon–Sat, 10 AM–7 PM).</p>
      <p style="margin:22px 0 0;color:#64748B;font-size:14px">Team Qpaix<br>Qpaix Infitech Private Limited, Ahmedabad</p>
    </div>
    <p style="margin:14px 0 0;text-align:center;color:#94A3B8;font-size:12px">You are getting this email because you filled in the contact form on qpaix.com.</p>
  </div></body></html>`;
  const text = `Thank you, ${d.name.split(' ')[0]}!\n\nWe have received your message. Someone from our team will call or email you within one business day.\nUrgent? Call +91 79 4605 9032 (Mon–Sat, 10 AM–7 PM).\n\nTeam Qpaix`;
  return { html, text };
}

async function send(payload) {
  if (process.env.CONTACT_DRY_RUN === '1') {
    console.log('[contact] DRY RUN, not sent:', JSON.stringify({ to: payload.to, subject: payload.subject, reply_to: payload.reply_to }));
    return { ok: true };
  }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok) console.error('[contact] Resend error', r.status, await r.text().catch(() => ''));
  return { ok: r.ok };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'Method not allowed' }); }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== 'object') return res.status(400).json({ ok: false, error: 'Invalid request.' });

  // Spam checks: hidden "website" field must stay empty, and a person needs a few seconds to fill the form.
  if (clean(body.website, 200) || (Number(body.elapsed) > 0 && Number(body.elapsed) < 3000)) {
    return res.status(200).json({ ok: true }); // pretend success, send nothing
  }

  const { d, errors } = validate(body);
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, error: 'Please check the highlighted fields.', fields: errors });

  if (!process.env.RESEND_API_KEY && process.env.CONTACT_DRY_RUN !== '1') {
    console.error('[contact] RESEND_API_KEY is not set');
    return res.status(503).json({ ok: false, error: 'The form is not set up yet. Please email or call us instead.' });
  }

  const meta = {
    page: clean(body.page, 200) || 'qpaix.com/contact',
    time: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }),
  };
  const subject = oneLine(`[Website Enquiry] ${d.service || 'General'} – ${d.name}${d.company ? ` (${d.company})` : ''}`).slice(0, 180);
  const hr = hrEmail(d, meta);

  try {
    const sent = await send({ from: FROM, to: [TO], reply_to: d.email, subject, html: hr.html, text: hr.text });
    if (!sent.ok) return res.status(502).json({ ok: false, error: 'We could not send your message. Please email or call us instead.' });

    // Auto-reply to the visitor. Resend's test sender can only email the account owner, so skip it until the domain is verified.
    if (!TEST_SENDER) {
      const rep = replyEmail(d);
      await send({ from: FROM, to: [d.email], reply_to: TO, subject: 'We received your message – Qpaix', html: rep.html, text: rep.text }).catch(() => {});
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('[contact] failed', e);
    return res.status(500).json({ ok: false, error: 'Something went wrong. Please email or call us instead.' });
  }
};
