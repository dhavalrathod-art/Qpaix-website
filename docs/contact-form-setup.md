# Contact form → hr@qpaix.com (setup)

The contact form (`contact.html`) sends its data to **`/api/contact`**. That is a Vercel function
(`api/contact.js`) which emails the enquiry to **hr@qpaix.com** through **Resend** (resend.com).
The person who filled the form also gets a short "we received your message" email, once the
qpaix.com domain is verified in Resend.

No npm packages, no database. It only works on Vercel (or locally with `.claude/serve.js`).

## One-time setup

### 1. Resend account
1. Sign up at https://resend.com with a company email.
2. **API Keys** → **Create API key** (permission: "Sending access"). Copy the key (starts with `re_`).
   Keep it secret: never put it in the website code or in GitHub.

### 2. Add the key in Vercel
Vercel → project **qpaix-website** → **Settings** → **Environment Variables** → add:

| Name | Value | Needed |
|---|---|---|
| `RESEND_API_KEY` | the key from step 1 | yes |
| `CONTACT_TO` | `hr@qpaix.com` | no, this is the default |
| `CONTACT_FROM` | `Qpaix Website <website@qpaix.com>` | only after step 4 |

Then **redeploy** (Deployments → latest → ⋯ → Redeploy), because new variables only apply to new deployments.

### 3. First test (before the domain is verified)
Without `CONTACT_FROM`, the sender is Resend's test address `onboarding@resend.dev`.
**Resend only delivers test-sender emails to the email address of the Resend account itself.**
So for the first test, either:
- sign up to Resend with **hr@qpaix.com**, or
- temporarily set `CONTACT_TO` to the email you signed up with, test, then remove it.

Open the live contact page, fill the form, send. The email should arrive within a minute (check spam too).
The visitor auto-reply is skipped while the test sender is used.

### 4. Verify qpaix.com (for real use)
1. Resend → **Domains** → **Add domain** → `qpaix.com`.
2. Resend shows a few DNS records (TXT / MX for a sub-domain like `send.qpaix.com`, DKIM TXT).
   Ask whoever manages the qpaix.com DNS to **add** them.
   ⚠️ Do **not** change or delete the existing MX records of `qpaix.com`, or hr@ / info@ email will stop working.
3. When Resend shows "Verified", set `CONTACT_FROM` = `Qpaix Website <website@qpaix.com>` in Vercel and redeploy.
   Now mails go to hr@qpaix.com for every visitor, and visitors get the auto-reply.

## What HR receives
- Subject: `[Website Enquiry] <service> – <name> (<company>)`
- A formatted email with all fields; **Reply** goes straight to the visitor (reply-to = visitor's email).

## Spam protection
- Hidden field `website`: bots fill it, people don't. Filled → silently ignored.
- Forms sent within 3 seconds of opening the page are ignored.
- All fields are length-limited and HTML-escaped in the email.

## If something goes wrong
- The visitor sees a red message with info@qpaix.com and the phone number, so no lead is lost.
- Vercel → project → **Logs** (or the deployment's **Functions** tab) shows `[contact] …` lines with the reason
  (for example `RESEND_API_KEY is not set` or a Resend error code).

## Local testing
`CONTACT_DRY_RUN=1 node .claude/serve.js` → http://localhost:5500/contact.html.
The form works end to end, but the email is only printed in the terminal, not sent.
