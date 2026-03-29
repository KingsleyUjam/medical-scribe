# SaveDoctorsTime Setup Guide

## Prerequisites
- Node.js 18+ installed
- Supabase account
- Stripe account
- AssemblyAI API key
- SendGrid API key
- Google reCAPTCHA v3 keys

## Environment Setup

### 1. Supabase Configuration
The following have been configured in Supabase:

**Database Tables:**
- `users` - User accounts and subscription info
- `subscriptions` - Stripe subscription management
- `transcriptions` - Audio transcription history

**Storage Buckets:**
- `audio-files` - Stores uploaded audio files (private)

**Edge Functions:**
- `create-checkout-session` - Creates Stripe checkout sessions
- `transcribe-audio` - Submits audio to AssemblyAI
- `send-welcome-email` - Sends welcome emails via SendGrid
- `stripe-webhook` - Handles Stripe webhook events
- `verify-recaptcha` - Verifies reCAPTCHA tokens

**Secrets Configured:**
- ASSEMBLYAI_API_KEY
- OPENAI_API_KEY
- STRIPE_SECRET_KEY
- SENDGRID_API_KEY
- RECAPTCHA_SITE_KEY
- RECAPTCHA_SECRET_KEY

### 2. Frontend Configuration

Update `src/main.tsx`:
```typescript
const RECAPTCHA_SITE_KEY = 'YOUR_RECAPTCHA_SITE_KEY'
```

### 3. Stripe Setup

1. Create products in Stripe Dashboard:
   - Basic Plan: £54.99/month (price_basic_monthly)
   - Basic Plan: £49.99/month (price_basic_annual)
   - Pro Plan: £104.99/month (price_pro_monthly)
   - Pro Plan: £99.99/month (price_pro_annual)

2. Configure webhook endpoint:
   - URL: `https://YOUR_PROJECT.supabase.co/functions/v1/stripe-webhook`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

### 4. Installation

```bash
npm install
npm run dev
```

## Features Implemented

✅ User Authentication (Supabase Auth)
✅ Subscription Management (Stripe)
✅ Audio Transcription (AssemblyAI)
✅ Email Notifications (SendGrid)
✅ reCAPTCHA Protection
✅ GDPR Compliance
✅ Usage Tracking
✅ Clinical Note Formatting

## Usage

1. Sign up for free trial (1000 minutes over 14 days)
2. Start recording or upload audio
3. AI transcribes and formats clinical notes
4. Generate documents (referral letters, discharge summaries)
5. Upgrade to Basic or Pro for more minutes

## Support

For issues, contact support@savedoctorstime.com
