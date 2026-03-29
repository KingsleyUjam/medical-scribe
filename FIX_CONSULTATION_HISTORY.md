# 🔧 FIX: Consultations Not Saving to History

## THE PROBLEM
Consultations have **NEVER** saved to the history sidebar because the `transcriptions` table doesn't exist in your Supabase database!

## THE SOLUTION (5 MINUTES)

### Step 1: Open Supabase SQL Editor
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click **SQL Editor** in the left sidebar
4. Click **New Query**

### Step 2: Run This SQL (Copy & Paste)
```sql
-- Create transcriptions table for storing consultation history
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

-- Enable Row Level Security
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

-- Add auto_delete_days to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS auto_delete_days INTEGER DEFAULT 7;
```

### Step 3: Click "Run" Button
You should see: **Success. No rows returned**

### Step 4: Test It!
1. Go back to your app
2. Record a consultation
3. Stop recording
4. Wait for the clinical note to generate
5. Check the "Previous Consultations" sidebar on the left
6. Your consultation should now appear! ✅

## What This Does
- ✅ Creates the `transcriptions` table to store consultations
- ✅ Sets up security so users can only see their own consultations
- ✅ Adds indexes for fast loading
- ✅ Enables auto-deletion feature (consultations delete after 7 days by default)

## Troubleshooting

### If you get "relation already exists" error:
That's fine! It means the table was already created. Just ignore it.

### If consultations still don't save:
1. Make sure you're logged in (click menu ☰ → Log In)
2. Check browser console (F12) for errors
3. Verify your Supabase connection is working

### To verify the table was created:
1. In Supabase Dashboard, go to **Table Editor**
2. You should see `transcriptions` in the list
3. Click it to see the columns

## That's It!
Your consultations will now save automatically to history! 🎉
