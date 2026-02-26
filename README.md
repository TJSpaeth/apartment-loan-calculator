# ApartmentLoanCalculator.com (Apple-style MF loan sizing tool)

This is a simple, fast Next.js site designed for SEO + lead capture.

## What it does
- Collects stabilized multifamily inputs
- Calculates NOI
- Shows indicative proceeds + rate band
- Gates "more precise review" behind name/email/phone
- Sends you an email lead (via Resend)

## Quick deploy (no coding required)
### 1) Put the code on GitHub (easiest for Vercel)
- Create a new repo on GitHub (public or private)
- Upload all files from this folder into the repo

### 2) Deploy on Vercel
- In Vercel: **New Project → Import Git Repository → Deploy**
- In Vercel → Project → Settings → Environment Variables:
  - `LEADS_TO` = your email (default is tj.spaeth@greyco.com)
  - `RESEND_API_KEY` = your Resend API key (see below)

### 3) Set up email sending (Resend)
- Create account at Resend.com
- Verify a sending domain (apartmentloancalculator.com)
- Create API key and paste into Vercel env var `RESEND_API_KEY`

> Note: If RESEND_API_KEY is not set, the site will still work (test mode) but won't send emails.

### 4) Connect your domain
In Vercel → Settings → Domains:
- Add `apartmentloancalculator.com`
- Add the DNS records Vercel shows into GoDaddy

## Edit assumptions
Sizing logic is in: `lib/calc.ts`
- Cap range
- LTV
- DSCR
- Rate band

## Legal
`/privacy` and `/terms` are placeholders — replace with your final language.
