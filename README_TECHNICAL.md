# SaveDoctorsTime - Technical Documentation

## 🎯 Project Overview
SaveDoctorsTime is an AI-powered clinical transcription platform for UK GPs and healthcare professionals. It provides real-time transcription, speaker diarization, automated clinical note formatting, and document generation.

## ✅ What Has Been Built

### Core Features Implemented:
1. **Complete UI/UX** - Production-ready interface with all pages and components
2. **Authentication System** - Login, signup, protected routes
3. **Main Dashboard** - Transcription interface with all controls
4. **Live Transcription Display** - Real-time transcript with speaker labels
5. **Clinical Note Formatting** - Structured output (PC, HPC, PMHx, etc.)
6. **Document Generation Buttons** - Referral, A&G, Discharge, Summary
7. **Usage Tracking** - Minutes used/remaining with visual indicators
8. **Settings Panel** - Note detail, auto-delete, auto-renew options
9. **Subscription Tiers** - Free trial, Basic, Pro with pricing
10. **Support Pages** - FAQ, Support, Feedback forms
11. **Legal Pages** - Terms, Privacy, Cookie policies
12. **Responsive Design** - Works on desktop and tablet

## ⚠️ What Requires External APIs (YOU MUST PROCURE)

### 1. Real-Time Transcription with Speaker Diarization
**Required Service:** Assembly AI or Deepgram
- **Assembly AI**: https://www.assemblyai.com/
  - Cost: ~$0.00025/second (~$0.015/minute)
  - Features: Speaker diarization, medical vocabulary
  - Setup: Get API key, integrate with Web Audio API
  
- **Deepgram**: https://www.deepgram.com/
  - Cost: ~$0.0125/minute
  - Features: Real-time streaming, diarization
  - Alternative to Assembly AI

**Integration Point:** `src/pages/Dashboard.tsx` - `handleStart()` function

### 2. AI Text Formatting & Document Generation
**Required Service:** OpenAI GPT-4 API
- **OpenAI**: https://platform.openai.com/
  - Cost: ~$0.03/1K tokens (input), ~$0.06/1K tokens (output)
  - Use for: Formatting transcripts into clinical notes, generating referrals/letters
  - Model: GPT-4 or GPT-4-turbo recommended for medical accuracy

**Integration Point:** `src/utils/formatClinicalNote.ts` - Replace mock function

### 3. Email Notifications
**Options:**
- **SendGrid**: https://sendgrid.com/ (~$15/month for 40K emails)
- **Mailgun**: https://www.mailgun.com/ (~$35/month for 50K emails)
- **Zapier + Gmail**: Use existing Zapier account (as mentioned by user)

**Required Emails:**
- Welcome/signup confirmation
- Password reset
- Payment receipts
- Usage warnings (30 min, 5 min remaining)
- Subscription changes

### 4. Payment Processing
**Stripe Integration** (Already structured in code)
- Create Stripe account: https://stripe.com/
- Get API keys (test & live)
- Set up products/prices for Basic and Pro tiers
- Configure webhooks for subscription events

**Integration Point:** Create `src/services/stripe.ts`

## 📊 Estimated Monthly Costs (100 users, avg 50 min/user/month)

| Service | Usage | Cost |
|---------|-------|------|
| Assembly AI | 5,000 minutes | ~$75 |
| OpenAI GPT-4 | ~500K tokens | ~$30 |
| SendGrid | Email notifications | ~$15 |
| Stripe | Payment processing | 2.9% + $0.30/transaction |
| Hosting | Vercel/Netlify | Free - $20 |
| **Total** | | **~$120-150/month** |

## 🔧 Implementation Steps

### Phase 1: Set Up External Services (Week 1)
1. Create Assembly AI account, get API key
2. Create OpenAI account, get API key
3. Set up SendGrid or Mailgun for emails
4. Create Stripe account, configure products

### Phase 2: Backend Integration (Week 2-3)
1. Create backend API (Node.js/Express or Python/FastAPI)
2. Integrate Assembly AI for real-time transcription
3. Integrate OpenAI for note formatting
4. Set up Stripe webhooks
5. Configure email sending

### Phase 3: Connect Frontend (Week 4)
1. Update Dashboard to call transcription API
2. Connect payment flows to Stripe
3. Implement email triggers
4. Add error handling and loading states

### Phase 4: Testing & Compliance (Week 5-6)
1. Test transcription accuracy with medical terminology
2. GDPR compliance audit
3. Security testing
4. User acceptance testing with GPs

## 🔐 Security & Compliance Checklist

- [ ] HTTPS/SSL certificate
- [ ] End-to-end encryption for audio
- [ ] Encrypted database storage
- [ ] GDPR-compliant data handling
- [ ] No patient names captured
- [ ] Auto-delete transcripts (max 30 days)
- [ ] Secure API key management
- [ ] Regular security audits

## 📝 Current Mock Implementations

These functions currently return mock data and need real API integration:

1. `src/context/AuthContext.tsx` - Mock login/signup
2. `src/pages/Dashboard.tsx` - Mock transcription
3. `src/utils/formatClinicalNote.ts` - Mock note formatting
4. Document generation buttons - Alert only

## 🚀 Deployment

1. **Frontend**: Deploy to Vercel or Netlify
2. **Backend**: Deploy to Railway, Render, or AWS
3. **Database**: Supabase or PostgreSQL
4. **Domain**: Point SaveDoctorsTime.com to deployment

## 📞 Support

For technical questions: support@savedoctorstime.com
Company: Tech Future Solutions Ltd, London, UK
