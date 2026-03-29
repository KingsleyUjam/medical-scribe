# CRITICAL FIX: Chaperone Fabrication Issue

## Problem Identified
The system was FABRICATING chaperone information that didn't exist in the consultation:
- Writing "chaperone declined" when chaperone was never mentioned
- Including chaperone section in telephone consultations (where chaperones don't apply)
- Not being context-aware about consultation type

## Root Cause
The AI was treating chaperone as a "required" section and filling it in even when not discussed, rather than understanding it should ONLY be documented when actually relevant and mentioned.

## Solution Implemented

### 1. Context-Aware Chaperone Documentation
The system now understands:
- **Telephone consultations**: Chaperones don't apply - OMIT section
- **No examination performed**: No need for chaperone - OMIT section
- **Chaperone not mentioned**: Don't document it - OMIT section
- **Only document when**: Actually offered/present/declined in the transcript

### 2. Enhanced Instructions
Added explicit rules:
```
OMIT ENTIRELY if:
* Telephone consultation (chaperones don't apply to phone calls)
* No examination performed (no need for chaperone)
* Chaperone not mentioned at all in the conversation

Include ONLY if:
* Chaperone is offered and accepted: "Present: [Full Name], [Role]"
* Chaperone is offered and declined: "Offered and declined by patient"
* Chaperone is present and introduced

NEVER assume or fabricate chaperone information
BE CONTEXT-AWARE: Use your judgment based on consultation type
```

## New Features Added

### 1. Duration in PC (Presenting Complaint)
Now captures symptom duration:
- **Format**: "cough for 4wks", "fever for 3d", "tiredness for 9mo", "Low back Pain ongoing for 5yrs"
- **Captures from**: Patient volunteering OR doctor asking "For how long has this been going on?"

### 2. "What Pt has tried" Section
New section to capture:
- Self-care measures: "heat/cold compress", "massage"
- OTC medications: "paracetamol/ibuprofen but it is not touching it"
- Previous treatments: "antibiotics 2 weeks ago - got better then came back"
- Home remedies: "cream from the chemist"

### 3. "Seen with" Section
Captures who accompanied patient:
- Placed BEFORE PC section
- From greetings: "who have you got with you?", "Are you the mum/dad?"
- Format: "Seen with partner/wife/husband/friend/neighbour"
- OMIT if no companion mentioned

### 4. Enhanced ICE Detection
Now captures ICE from BOTH:
- **Direct doctor questions**:
  * "Any thoughts regarding what might be causing this?" → Idea
  * "What do you think is going on?" → Idea
  * "What is it that worries you the most?" → Concern
  * "Anything in particular you were hoping we might do?" → Expectation

- **Indirect patient expressions**:
  * "I'm worried it might be cancer" → Concern
  * "I think it's from lifting heavy boxes" → Idea
  * "I was hoping for an X-ray" → Expectation

### 5. Enhanced Impact Detection
Captures from BOTH:
- **Direct questions**: "How has this affected you?", "Is it preventing you from doing things?"
- **Indirect expressions**: "I can't sleep", "I have had to take time off work", "it is impacting my mental health"

## Core Principle
**NEVER FABRICATE INFORMATION**
- Only document what actually occurred in the consultation
- Be context-aware about consultation type
- OMIT sections entirely if not discussed
- Use clinical judgment based on the situation

## Testing Scenarios

### Scenario 1: Telephone Consultation
- **Input**: Telephone consultation, no chaperone mentioned
- **Expected**: NO chaperone section at all
- **Previous bug**: Would write "chaperone declined"

### Scenario 2: Face-to-face, No Exam
- **Input**: In-person consultation but no physical examination
- **Expected**: NO chaperone section
- **Previous bug**: Would include chaperone section

### Scenario 3: Exam with Chaperone Offered
- **Input**: "Would you like a chaperone?" "No, I'm fine"
- **Expected**: "Chaperone: Offered and declined by patient"

### Scenario 4: Exam with Chaperone Present
- **Input**: "This is Nurse Sarah Williams who will chaperone"
- **Expected**: "Chaperone: Present: Nurse Sarah Williams, Healthcare Assistant"

## Manual Update Required
Due to API deployment limitations, the edge function code needs to be manually updated in the Supabase dashboard.

See: `supabase/functions/generate-clinical-note/index.ts` for the complete updated code.
