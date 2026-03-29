# Supabase Setup Guide - Fix "Invalid API Key" Error

## The Problem
You're getting a 401 "Invalid API key" error when trying to sign up. This means Supabase authentication is not properly configured.

## Solution Steps

### Step 1: Verify Your Supabase Project
1. Go to https://supabase.com/dashboard
2. Make sure you're logged in
3. Select your project (or create a new one if needed)

### Step 2: Get Correct API Keys
1. In your Supabase project, click **Settings** (gear icon) in the left sidebar
2. Click **API** under Project Settings
3. You'll see two keys:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: A long JWT token starting with `eyJ...`

### Step 3: Update Your Code
Open `src/lib/supabase.ts` and replace with YOUR actual keys:

```typescript
const supabaseUrl = 'YOUR_PROJECT_URL_HERE';
const supabaseAnonKey = 'YOUR_ANON_KEY_HERE';
```

### Step 4: Disable Email Confirmation
1. In Supabase Dashboard, go to **Authentication** → **Providers**
2. Click on **Email** provider
3. **DISABLE** "Confirm email" toggle
4. Click **Save**

### Step 5: Set Up Database Tables
Run this SQL in Supabase SQL Editor (Database → SQL Editor):

```sql
-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT NOT NULL,
  full_name TEXT,
  subscription_tier TEXT DEFAULT 'free',
  monthly_transcription_minutes INTEGER DEFAULT 0,
  total_transcription_minutes INTEGER DEFAULT 0,
  trial_ends_at TIMESTAMPTZ,
  auto_delete_days INTEGER DEFAULT 7,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own data
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (auth.uid() = id);

-- Allow users to insert their own data
CREATE POLICY "Users can insert own data" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Allow users to update their own data
CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Create transcriptions table (CRITICAL FOR SAVING CONSULTATIONS)
CREATE TABLE IF NOT EXISTS transcriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transcript TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT 'Consultation',
  consultation_type TEXT DEFAULT 'face-to-face',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_transcriptions_user_id ON transcriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_transcriptions_created_at ON transcriptions(created_at);

-- Enable RLS for transcriptions
ALTER TABLE transcriptions ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own transcriptions
CREATE POLICY "Users can read own transcriptions" ON transcriptions
  FOR SELECT USING (auth.uid() = user_id);

-- Allow users to insert their own transcriptions
CREATE POLICY "Users can insert own transcriptions" ON transcriptions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own transcriptions
CREATE POLICY "Users can update own transcriptions" ON transcriptions
  FOR UPDATE USING (auth.uid() = user_id);

-- Allow users to delete their own transcriptions
CREATE POLICY "Users can delete own transcriptions" ON transcriptions
  FOR DELETE USING (auth.uid() = user_id);
```


### Step 6: Test the Connection
After updating the keys, restart your dev server:
```bash
npm run dev
```

Then try signing up again.

## Still Not Working?

### Check These Common Issues:

1. **Wrong Keys**: Make sure you copied the FULL anon key (it's very long)
2. **Project Not Active**: Ensure your Supabase project is active (not paused)
3. **Browser Cache**: Clear your browser cache and try again
4. **CORS Issues**: Make sure your local dev URL is allowed in Supabase settings

### Need More Help?
Check the browser console (F12) for detailed error messages.
