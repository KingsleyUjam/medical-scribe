# SaveDoctorsTime - Architecture Overview

## System Architecture

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript
- **Routing**: React Router v6
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: React Context API
- **Forms**: React Hook Form with Zod validation
- **API Client**: Supabase JS Client

### Backend (Supabase)
- **Database**: PostgreSQL with Row Level Security
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage for audio files
- **Edge Functions**: Deno-based serverless functions

### Third-Party Integrations
- **Stripe**: Payment processing and subscription management
- **AssemblyAI**: Audio transcription with speaker diarization
- **SendGrid**: Transactional email delivery
- **Google reCAPTCHA v3**: Bot protection

## Database Schema

### users
- id (UUID, PK)
- email (TEXT, unique)
- full_name (TEXT)
- stripe_customer_id (TEXT)
- subscription_tier (TEXT: free/basic/pro)
- subscription_status (TEXT)
- trial_ends_at (TIMESTAMP)
- monthly_transcription_minutes (INTEGER)
- total_transcription_minutes (INTEGER)

### subscriptions
- id (UUID, PK)
- user_id (UUID, FK → users)
- stripe_subscription_id (TEXT)
- stripe_price_id (TEXT)
- status (TEXT)
- tier (TEXT)
- billing_period (TEXT)
- current_period_start/end (TIMESTAMP)

### transcriptions
- id (UUID, PK)
- user_id (UUID, FK → users)
- title (TEXT)
- audio_url (TEXT)
- transcript_text (TEXT)
- formatted_note (TEXT)
- status (TEXT: processing/completed/failed)
- duration_minutes (NUMERIC)
- assembly_ai_id (TEXT)

## Edge Functions

### create-checkout-session
Creates Stripe checkout session for subscription purchase
- Input: priceId, successUrl, cancelUrl
- Output: Stripe session URL

### transcribe-audio
Submits audio to AssemblyAI for transcription
- Input: audioUrl
- Output: AssemblyAI transcript ID

### send-welcome-email
Sends welcome email to new users
- Input: email, name
- Output: success status

### stripe-webhook
Handles Stripe webhook events
- Events: checkout.session.completed, subscription.updated/deleted
- Updates user subscription status

### verify-recaptcha
Verifies reCAPTCHA tokens server-side
- Input: token
- Output: verification result

## Authentication Flow

1. User signs up → Supabase Auth creates account
2. User record created in users table
3. Welcome email sent via SendGrid
4. 14-day trial activated (1000 minutes)
5. User can access dashboard

## Transcription Flow

1. User records/uploads audio
2. Audio stored in Supabase Storage
3. Audio URL sent to AssemblyAI via edge function
4. Transcription processed with speaker diarization
5. Result stored in transcriptions table
6. Usage minutes updated for user

## Subscription Flow

1. User clicks upgrade on Pricing page
2. Stripe checkout session created
3. User completes payment
4. Webhook updates subscription in database
5. User tier and limits updated

## Security Features

- Row Level Security on all database tables
- reCAPTCHA v3 on all forms
- HTTPS only
- Secure storage with private buckets
- No patient names captured (GDPR compliant)
- Auto-delete transcripts (1-30 days)

## Deployment

- Frontend: Vercel/Netlify
- Backend: Supabase (managed)
- Domain: SaveDoctorsTime.com
