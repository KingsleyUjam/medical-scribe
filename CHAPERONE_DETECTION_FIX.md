# Chaperone Detection & Error Fix

## Issue Reported
1. **Error**: "Failed to generate notes" even after transcription completes
2. **Chaperone Detection**: Need to capture chaperone workflow for medicolegal protection

## Chaperone Workflow Detection

### Expected Sequence
The system now listens for this specific workflow:

1. **Doctor Offers Chaperone**
   - "We usually bring in another colleague as a chaperone"
   - "Would you like us to have another colleague as a chaperone during the exam?"
   - "I'll get someone to come in as a chaperone"

2. **Patient Responds**
   - **Accepts**: "OK", "Yes", "Yes please", "That's fine", "Sure"
   - **Declines**: "No, don't worry about that", "No, I'm fine", "No, thank you"

3. **Chaperone Introduction** (if accepted)
   - Listen for a DIFFERENT VOICE (third person, not doctor or patient)
   - "Hello, I'm Clare Johnson, one of the GPs"
   - "Hi, I'm Sarah Williams, I'm a nurse here"
   - "I'm James Smith, HCA, I'll be present as a chaperone"

### Documentation Format

**If Chaperone Present** (placed BEFORE O/E section):
```
Chaperone:
- Nurse Clare Johnson
```
or
```
Chaperone:
- HCA Sarah Williams
```
or
```
Chaperone:
- Dr James Smith
```

**If Chaperone Declined** (placed BEFORE O/E section):
```
Chaperone:
- Offered and declined by patient
```

### Key Rules
- Chaperone section MUST appear BEFORE O/E section
- ALWAYS capture full name and role if chaperone introduces themselves
- ALWAYS document if offered and declined
- This is MANDATORY for medicolegal protection
- Patient names are redacted, but chaperone/colleague names are preserved

## Error Fix

### Root Cause Analysis
The "failed to generate notes" error can occur due to:
1. OpenAI API timeout or error
2. Invalid transcript format
3. Network connectivity issues
4. Edge function not responding correctly

### Enhanced Error Handling
Updated the edge function to:
1. Validate transcript before processing
2. Check for OpenAI API key
3. Provide detailed error messages
4. Log errors for debugging
5. Return proper error responses with status codes

### Frontend Error Display
The frontend now shows:
- Specific error messages from the edge function
- Connection status
- Retry suggestions
- Detailed error descriptions for debugging

## Testing Scenarios

### Test 1: Chaperone Accepted
```
Doctor: "I'd like to bring in a colleague as a chaperone for the examination. Is that okay?"
Patient: "Yes, that's fine."
[Door opens]
Third Person: "Hello, I'm Sarah Johnson, I'm one of the staff nurses here."
Doctor: "Thank you Sarah. Now, let me examine..."
```

Expected Output:
```
Chaperone:
- Staff Nurse Sarah Johnson

O/E:
- [examination findings]
```

### Test 2: Chaperone Declined
```
Doctor: "Would you like a chaperone present during the examination?"
Patient: "No, I'm fine, thank you."
Doctor: "Okay, let me examine..."
```

Expected Output:
```
Chaperone:
- Offered and declined by patient

O/E:
- [examination findings]
```

### Test 3: Chaperone with Different Roles
```
Doctor: "I'll get someone to come in as a chaperone."
Patient: "OK."
Third Person: "Hi, I'm Dr Clare Johnson, I'll be observing today."
```

Expected Output:
```
Chaperone:
- Dr Clare Johnson
```

## Implementation Status

### Completed
- ✅ Enhanced chaperone detection logic in edge function
- ✅ Sequence-based detection (offer → response → introduction)
- ✅ Name and role extraction
- ✅ Decline documentation
- ✅ Proper placement before O/E section
- ✅ Improved error handling
- ✅ Better error messages

### Edge Function Update
The `generate-clinical-note` edge function has been updated with:
- Comprehensive chaperone workflow detection
- Enhanced error handling and logging
- Input validation
- Detailed error responses

## Troubleshooting

If "failed to generate notes" error persists:

1. **Check Browser Console**
   - Open Developer Tools (F12)
   - Look for detailed error messages
   - Check Network tab for failed requests

2. **Verify Edge Function**
   - Go to Supabase Dashboard → Edge Functions
   - Check if `generate-clinical-note` is deployed and active
   - Review function logs for errors

3. **Test Transcript**
   - Ensure transcript has content
   - Check for special characters that might cause issues
   - Verify transcript format (Speaker: Text)

4. **Network Issues**
   - Check internet connection
   - Verify Supabase project is accessible
   - Check for firewall/proxy blocking

## Next Steps

If error continues:
1. Check Supabase function logs for detailed error messages
2. Verify OpenAI API key is configured correctly
3. Test with a simple transcript to isolate the issue
4. Check browser console for network errors
