# CRITICAL NOTE FORMATTING FIX

## User Feedback Issues

### 1. **PLACEHOLDER TEXT STILL APPEARING**
❌ "What Pt has tried: - No specific self-care or treatments mentioned"
❌ "Seen with none mentioned" or "seen alone"
✅ If no information → OMIT SECTION ENTIRELY

### 2. **MISSING DIAGNOSIS SECTION**
- "Diag/Differential Diag" section being omitted when it should be included
- Must capture when diagnosis is discussed

### 3. **POOR O/E (EXAMINATION) CAPTURE**
Need to listen for:
- "I will like to examine you"
- "Check your observations"
- "Have a feel of your tummy"
- "Listen to your chest"
- "Look into your throat/ear"

Then capture findings:
- "Your pulse rate is 82, that's within normal..."
- "Your chest sounds clear"
- "The throat looks inflamed"

### 4. **POOR Mx (MANAGEMENT) CAPTURE**
Plan is CRITICAL but often missed. Capture:
- Reassurance (even if just "it should settle")
- Prescriptions
- Advice
- Investigations
- Referrals
- Follow-up
- Safety netting

### 5. **GENERATION SPEED TOO SLOW**
- Currently: 17 seconds
- Target: 8-12 seconds
- Already optimized: temperature 0.2, max_tokens 1500

## SOLUTION

### Rule 1: ABSOLUTE NO PLACEHOLDER TEXT
```
IF section has no information:
  → DO NOT include section heading at all
  → DO NOT write any placeholder text
  → COMPLETELY OMIT from note
```

### Rule 2: Enhanced Detection
**O/E Detection:**
- Listen for examination cues
- Capture all findings mentioned
- Omit entirely if no exam

**Mx Detection:**
- Listen for any management discussion
- Even simple reassurance counts
- Capture comprehensively

### Rule 3: Include All Discussed Sections
- If diagnosis mentioned → include "Diag/Differential Diag"
- If companion mentioned → include "Seen with"
- If treatments tried → include "What Pt has tried"

## TESTING SCENARIOS

### Test 1: Telephone Consultation (No Exam)
Expected: No O/E section, No Chaperone section

### Test 2: Face-to-Face with Exam
Expected: O/E section with findings captured

### Test 3: No Self-Care Tried
Expected: No "What Pt has tried" section at all

### Test 4: Diagnosis Discussed
Expected: "Diag/Differential Diag" section included

### Test 5: Simple Reassurance Only
Expected: Mx section with reassurance captured
