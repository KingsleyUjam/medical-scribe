# URGENT: Manual Edge Function Update Required

## Critical Issue Fixed
The system was **fabricating chaperone information** - writing "chaperone declined" when it was never mentioned, especially in telephone consultations where chaperones don't apply.

## What Was Fixed
1. ✅ Context-aware chaperone documentation (only when actually mentioned)
2. ✅ Duration in PC (e.g., "cough for 4wks", "fever for 3d")
3. ✅ "What Pt has tried" section (self-care, OTC meds, previous treatments)
4. ✅ "Seen with" section (who accompanied patient)
5. ✅ Enhanced ICE detection (direct questions + indirect expressions)
6. ✅ Enhanced Impact detection (direct questions + indirect expressions)

## Manual Update Instructions

### Step 1: Access Supabase Dashboard
1. Go to your Supabase project dashboard
2. Navigate to **Edge Functions** in the left sidebar
3. Find and click on **generate-clinical-note**

### Step 2: Update the Function Code
1. Click **Edit Function** or similar button
2. Replace the ENTIRE content with the code from:
   `supabase/functions/generate-clinical-note/index.ts`
3. The updated code is in your project files

### Step 3: Key Changes to Verify
Look for these new sections in the updated code:

```typescript
const systemPrompt = `You are a medical documentation assistant. Format consultation transcripts into clinical notes using this structure:

Seen with:
PC:
What Pt has tried:
HPC:
Impact:
ICE:
...
```

And the critical chaperone rules:
```
Chaperone (CRITICAL - CONTEXT-AWARE):
- ONLY include this section if chaperone is ACTUALLY mentioned in the transcript
- OMIT ENTIRELY if:
  * Telephone consultation (chaperones don't apply to phone calls)
  * No examination performed (no need for chaperone)
  * Chaperone not mentioned at all in the conversation
```

### Step 4: Deploy
1. Save the changes
2. Deploy the updated function
3. Test with a telephone consultation to verify chaperone is NOT fabricated

## Testing After Update

### Test 1: Telephone Consultation
- Record a telephone consultation with no chaperone mention
- Generate note
- **Expected**: NO chaperone section at all
- **If bug persists**: Chaperone section appears

### Test 2: Duration in PC
- Say "I've had this cough for 4 weeks"
- **Expected**: PC shows "cough for 4wks"

### Test 3: What Pt Has Tried
- Say "I've been taking paracetamol but it's not helping"
- **Expected**: "What Pt has tried: - Taking paracetamol - not effective"

### Test 4: Seen With
- Doctor asks "Who have you got with you?" Patient: "My wife"
- **Expected**: "Seen with: Seen with wife" (before PC section)

### Test 5: ICE Detection
- Doctor asks "What do you think is causing this?"
- Patient says "I'm worried it might be serious"
- **Expected**: ICE section captures both

## Why Manual Update?
The automated deployment API is experiencing connection issues. This is a one-time manual update that will resolve the critical chaperone fabrication issue.

## Support
If you encounter issues during manual update, the complete working code is available in:
`supabase/functions/generate-clinical-note/index.ts`
