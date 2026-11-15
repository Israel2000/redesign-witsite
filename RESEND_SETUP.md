# Resend Email Setup Instructions

## What is Resend?
Resend is a modern email API service that provides a simple and reliable way to send transactional emails from your application.

## Setup Steps

### 1. Create a Resend Account
1. Visit [https://resend.com](https://resend.com)
2. Sign up for a free account
3. You get 100 emails/day for free (3,000/month)

### 2. Get Your API Key
1. Once logged in, go to [API Keys](https://resend.com/api-keys)
2. Click "Create API Key"
3. Give it a name (e.g., "Web Innovative Tech Contact Form")
4. Copy the API key (starts with `re_`)

### 3. Add API Key to Vercel (Production) — Required
The live site does NOT read `.env.local`. The key must be in Vercel:
1. In Vercel, open the project > **Settings > Environment Variables**
2. Add Key `RESEND_API_KEY`, Value = your key from step 2 (starts with `re_`), Environment = **Production**
3. Go to **Deployments** > latest deployment > **Redeploy** — env changes only take effect after a redeploy
4. Never paste the key in chat or commit it to Git. `.env.local` is only for local `npm run dev`.

Optional overrides (also set in Vercel, same way):
- `CONTACT_TO_EMAIL` — where messages go. Default: `team.webinnovativetech@gmail.com`
- `RESEND_FROM_EMAIL` — sender. Default: `Web Innovative Tech <onboarding@resend.dev>`

### 4. Verify Your Domain (REQUIRED to email team.webinnovativetech@gmail.com)
This is not optional for the current setup. The default sender `onboarding@resend.dev` is test-only and Resend will **only deliver to the Resend account owner's inbox**. Sending to any other address returns 403 "You can only send testing emails to your own email address" — and the form will now show that error instead of a false success.

1. Go to [Domains](https://resend.com/domains) in Resend
2. Click "Add Domain"
3. Enter `webinnovativetechnology.com`
4. Add the DNS records provided by Resend to your domain registrar
5. Once verified, set in Vercel: `RESEND_FROM_EMAIL` = `Contact Form <contact@webinnovativetechnology.com>` (any address on the verified domain), then redeploy

Until the domain is verified, to prove the form works end-to-end set `CONTACT_TO_EMAIL` in Vercel to the Resend account owner's email (ibelete2000@gmail.com) and test — that delivery works with the onboarding sender.

### 6. Restart Your Development Server
After adding the API key, restart your Next.js development server:
```bash
npm run dev
```

## Testing
1. Go to your contact page
2. Fill out and submit the form
3. Check your email inbox for the message
4. Also check the [Resend Logs](https://resend.com/emails) to see email delivery status

## Features Implemented
✅ Contact form submissions sent via email
✅ Appointment requests sent via email
✅ Reply-to address set to sender's email
✅ Professional HTML email templates
✅ Error handling with user-friendly messages

## Troubleshooting
- **Email not received**: Check Resend logs for delivery status. If Resend shows "No sent emails yet", the form never reached Resend — check the API route and the key below.
- **"Email service is not configured (RESEND_API_KEY is missing)"**: the key is not set in Vercel > Environment Variables (Production), or the site was not redeployed after adding it. `.env.local` does not affect the live site.
- **"You can only send testing emails to your own email address" (403)**: you are sending from `onboarding@resend.dev` to someone other than the Resend account owner. Verify your domain (step 4) and set `RESEND_FROM_EMAIL`, or temporarily set `CONTACT_TO_EMAIL` to the account owner's email.
- **API error**: Verify your API key is correct in Vercel (not in chat, not in Git)
- **403 Forbidden**: Your API key might be invalid or expired
- **Rate limit**: Free plan has 100 emails/day limit

## Upgrade Options
- **Free**: 100 emails/day, 3,000/month
- **Pro**: $20/month, 50,000 emails/month
- **Enterprise**: Custom pricing

Visit [Resend Pricing](https://resend.com/pricing) for more details.
