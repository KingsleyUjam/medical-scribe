# Consultation Save Debugging Guide

## Current Status

The consultation save feature has been updated with comprehensive debugging and a clear login notice.

## What Was Fixed

### 1. Clinical Note Format (CRITICAL FIX)
- **Updated edge function** with EXTREMELY explicit instructions
- AI now ONLY includes sections that were actually discussed
- Sections not covered in consultation are COMPLETELY OMITTED (no "Not discussed" messages)
- Format remains bullet points with medical abbreviations

### 2. Login Notice Banner
- **Added prominent banner** at top of TranscriptionApp when user is NOT logged in
- Explains that consultations are saved locally only
- Provides clear login/signup links
- Shows "Log In" button for quick access

### 3. Save Behavior
- **Local Save (All Users)**: Consultations save to localStorage automatically
- **Cloud Save (Logged-in Users)**: Additional backup to Supabase database
- History sidebar shows local consultations for all users
- Logged-in users get cross-device access via cloud backup

## How to Test

### Test 1: Clinical Note Format
1. Record a consultation
2. Only discuss PC, HPC, and Mx (skip PMHx, DHx, SHx, FHx, O/E, etc.)
3. Generate note
4. **Expected**: Note should ONLY show PC, HPC, and Mx sections
5. **Should NOT see**: "No family history discussed" or similar messages

### Test 2: Local Save (Not Logged In)
1. Make sure you're NOT logged in (check navbar - should see "Login" link)
2. Record a consultation and generate note
3. Check browser console for save logs
4. Look for: "✅ Saved to localStorage! Total consultations: X"
5. Check history sidebar - consultation should appear

### Test 3: Cloud Save (Logged In)
1. Log in to your account
2. Notice the login banner disappears
3. Record a consultation and generate note
4. Check browser console for cloud backup logs
5. Look for: "✅ Backed up to cloud successfully!"
6. Log in from different device/browser - consultation should sync

## Debugging Console Logs

The app now outputs detailed logs. Look for these in browser console:

```
=== GENERATE CLINICAL NOTE STARTED ===
📝 Full transcript length: XXX
🔄 Calling generate-clinical-note edge function...
📥 Edge function response: {...}
✅ Clinical note generated, length: XXX
🏷️ Generating title...
✅ AI-generated title: XXX
🔒 Redacting names...
✅ Names redacted
💾 Saving to localStorage...
📂 Current consultations in localStorage: X
✅ Saved to localStorage! Total consultations: X
🔄 History refresh triggered
☁️ User logged in, attempting cloud backup...
📤 Inserting into transcriptions table...
✅ Backed up to cloud successfully!
=== GENERATE CLINICAL NOTE FINISHED ===
```

## Common Issues & Solutions

### Issue: Sections still showing "Not discussed"
**Solution**: The edge function has been updated. Clear your browser cache and try again.

### Issue: Consultations not appearing in history
**Solution**: 
1. Check browser console for localStorage save logs
2. Verify localStorage isn't full (check browser settings)
3. Try in incognito mode to rule out extensions

### Issue: Cloud save not working
**Solution**:
1. Verify you're actually logged in (check navbar)
2. Check console for database errors
3. Verify transcriptions table exists in Supabase

## Login Notice

When NOT logged in, users see:
```
💡 Save Your Consultations to the Cloud
Consultations are saved locally on this device only. 
Log in or create a free account to save consultations 
to the cloud and access them from any device.
[Log In Button]
```

This makes it crystal clear that:
- Local save works without login
- Cloud save requires login
- Login provides cross-device access

## Next Steps

1. Test the clinical note format with various consultations
2. Verify local save works consistently
3. Test cloud save after logging in
4. Check that login banner appears/disappears correctly
