# Fix for "Invalid API Key" Error on Signup

## Problem
You're getting a 401 "Invalid API key" error when trying to sign up. This is caused by Supabase's email confirmation settings.

## Solution: Disable Email Confirmation

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project: `gqntsnikmxcntluanvqt`
3. Navigate to: **Authentication** → **Providers** → **Email**
4. Find the setting: **"Confirm email"**
5. **Turn it OFF** (disable it)
6. Save the changes

## Why This Fixes It
- By default, Supabase requires users to confirm their email before they can log in
- When email confirmation is enabled, signUp succeeds but returns no session
- This causes the 401 error because the user can't be authenticated until they confirm their email
- Disabling email confirmation allows immediate login after signup

## After Making This Change
1. Try signing up again
2. You should be able to create an account and log in immediately
3. No email confirmation will be required

## Alternative: Keep Email Confirmation Enabled
If you want to keep email confirmation:
- Users will receive a confirmation email
- They must click the link in the email before they can log in
- The app will need to show a "Please check your email" message after signup
