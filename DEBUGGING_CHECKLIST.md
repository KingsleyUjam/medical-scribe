# Debugging Checklist for "Error Generating Notes"

## Quick Diagnostic Steps

### 1. Check Browser Console
1. Open browser DevTools (F12 or right-click → Inspect)
2. Go to **Console** tab
3. Look for error messages when clicking "Generate Notes"
4. Common messages:
   - `Edge function error:` → Check Supabase logs
   - `No clinical note returned` → Edge function not responding
   - `OpenAI API error` → API key or quota issue
   - `fetch failed` → Network/CORS issue

### 2. Check Supabase Function Logs
1. Go to Supabase Dashboard
2. Edge Functions → generate-clinical-note
3. Click **Logs** tab
4. Look for recent entries (last 5-10 minutes)
5. Check for:
   - ✅ "Starting clinical note generation..."
   - ✅ "Request body received"
   - ✅ "OpenAI API key found"
   - ✅ "Calling OpenAI API..."
   - ✅ "Note generated"
   - ❌ Any error messages

### 3. Verify Configuration
- [ ] Edge function status is "ACTIVE"
- [ ] OPENAI_API_KEY secret exists in Supabase
- [ ] OpenAI account has available credits
- [ ] Function was deployed recently (check version number)

### 4. Test Transcript
Try with a simple test transcript:
```
Doctor: Hello, how can I help you today?
Patient: I have a cough for 3 days.
Doctor: Any fever?
Patient: No fever.
```

If this works, the issue is with longer/complex transcripts.

### 5. Common Issues & Solutions

#### Issue: "OpenAI API key not configured"
**Solution:** Add OPENAI_API_KEY secret in Supabase
1. Project Settings → Edge Functions → Secrets
2. Add Secret: OPENAI_API_KEY = sk-...
3. Redeploy function

#### Issue: "Transcript is required"
**Solution:** Frontend not sending data correctly
- Check browser console for transcript content
- Verify recording completed successfully
- Try recording again

#### Issue: "Invalid response from OpenAI"
**Solution:** OpenAI API issue
- Check OpenAI status page
- Verify API key is valid
- Check OpenAI account has credits
- Try again in a few minutes

#### Issue: Function logs show nothing
**Solution:** Function not being called
- Check Supabase project URL in src/lib/supabase.ts
- Verify internet connection
- Check browser network tab for failed requests

### 6. Manual Test via Supabase
1. Go to Edge Functions → generate-clinical-note
2. Click **Invoke** button
3. Enter test payload:
```json
{
  "transcript": "Doctor: Hello. Patient: I have a headache.",
  "detailed": false
}
```
4. Click **Invoke**
5. Check response - should return clinical note

### 7. If Still Not Working
1. Copy complete error message from browser console
2. Copy function logs from Supabase
3. Check UPDATED_EDGE_FUNCTION_CODE.md
4. Manually update function code in Supabase Dashboard
5. Redeploy function
6. Test again

## Success Indicators
✅ Browser console shows: "Clinical note generated successfully"
✅ Function logs show: "Note generated, length: XXX"
✅ Clinical note appears in right panel
✅ Note saved to history sidebar

## Still Having Issues?
Check these files:
- ERROR_GENERATING_NOTES_FIX.md - Detailed fix instructions
- UPDATED_EDGE_FUNCTION_CODE.md - Complete function code
- MANUAL_CHAPERONE_UPDATE.md - Manual update guide
