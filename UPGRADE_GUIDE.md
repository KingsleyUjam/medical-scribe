# Upgrade Guide: Adding Real Speaker Diarization

This guide explains how to add automatic speaker identification to your transcription tool.

## Current State

The simplified version uses:
- **Web Speech API**: Browser-based speech-to-text
- **Manual Speaker Labels**: Users assign speaker names manually

## Option 1: AssemblyAI (Recommended)

AssemblyAI provides accurate speaker diarization with their API.

### Setup Steps

1. **Get API Key**
   - Sign up at https://www.assemblyai.com
   - Get your API key from the dashboard
   - Free tier: 5 hours/month

2. **Install SDK**
   ```bash
   npm install assemblyai
   ```

3. **Create Edge Function**
   ```typescript
   // In Supabase edge function or backend
   import { AssemblyAI } from 'assemblyai';
   
   const client = new AssemblyAI({
     apiKey: process.env.ASSEMBLYAI_API_KEY
   });
   
   const transcript = await client.transcripts.create({
     audio_url: audioUrl,
     speaker_labels: true
   });
   ```

4. **Update Frontend**
   - Upload audio file to storage
   - Call edge function with audio URL
   - Display results with speaker labels

### Cost
- Free: 5 hours/month
- Pay-as-you-go: $0.00025/second (~$0.90/hour)

## Option 2: Deepgram

Deepgram offers real-time speaker diarization.

### Setup Steps

1. **Get API Key**
   - Sign up at https://deepgram.com
   - Free tier: $200 credit

2. **Install SDK**
   ```bash
   npm install @deepgram/sdk
   ```

3. **Real-time Implementation**
   ```typescript
   import { createClient } from '@deepgram/sdk';
   
   const deepgram = createClient(apiKey);
   const connection = deepgram.listen.live({
     model: 'nova-2',
     diarize: true,
     punctuate: true
   });
   ```

### Cost
- Free: $200 credit
- Pay-as-you-go: $0.0043/minute

## Option 3: Rev.ai

Rev.ai provides accurate transcription with speaker identification.

### Setup Steps

1. **Get API Key**
   - Sign up at https://www.rev.ai
   - Free tier: 5 hours

2. **Use REST API**
   ```typescript
   const response = await fetch('https://api.rev.ai/speechtotext/v1/jobs', {
     method: 'POST',
     headers: {
       'Authorization': `Bearer ${apiKey}`,
       'Content-Type': 'application/json'
     },
     body: JSON.stringify({
       media_url: audioUrl,
       speaker_channels_count: 2
     })
   });
   ```

### Cost
- Free: 5 hours
- Pay-as-you-go: $0.02/minute

## Implementation Checklist

- [ ] Choose a service (AssemblyAI recommended)
- [ ] Sign up and get API key
- [ ] Create edge function to handle API calls
- [ ] Update frontend to upload audio
- [ ] Parse and display speaker-labeled results
- [ ] Add error handling
- [ ] Test with real conversations

## Security Notes

- Never expose API keys in frontend code
- Always use edge functions or backend for API calls
- Store API keys in environment variables
- Implement rate limiting if needed
