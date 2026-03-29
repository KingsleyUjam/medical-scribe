# Consultation Type Detection

## Overview
The system automatically detects whether a consultation is conducted by telephone or face-to-face based on the conversation content.

## How It Works

### Detection Triggers
The AI analyzes the transcript for specific phrases that indicate a telephone consultation:

**Telephone Indicators:**
- "Am I speaking with..."
- "Am I unto..."
- "I was ringing to speak..."
- "I would like to speak with..."
- "Calling about..."
- "Phone consultation"
- "Telephone consultation"
- "On the phone"
- "Over the phone"

If any of these phrases are detected in the transcript, the consultation is automatically classified as **TELEPHONE**.

If none of these phrases are found, it defaults to **FACE-TO-FACE**.

## Impact on Clinical Notes

### Telephone Consultations
When detected as telephone:
- **Label**: Marked as "TELEPHONE CONSULTATION" at the top
- **O/E Section**: Completely omitted (no physical examination possible)
- **Badge**: Shows "📞 Tel" in purple in the history sidebar
- **Vital Signs**: Not included (cannot be taken remotely)
- **Physical Exam**: All examination findings excluded

### Face-to-Face Consultations
When detected as face-to-face:
- **Label**: Marked as "FACE-TO-FACE CONSULTATION"
- **O/E Section**: Included if examination was performed
- **Badge**: Shows "👤 F2F" in blue in the history sidebar
- **Vital Signs**: Included if documented (BP, HR, RR, Temp, SpO2)
- **Physical Exam**: System examination findings included

## Visual Indicators

### In History Sidebar:
- **Telephone**: Purple badge with 📞 Tel
- **Face-to-Face**: Blue badge with 👤 F2F

### In Generated Notes:
- First line indicates consultation type
- Appropriate sections included/excluded based on type

## Database Storage
The consultation type is stored in the database:
- Field: `consultation_type`
- Values: `'telephone'` or `'face-to-face'`
- Used for filtering and reporting

## Examples

### Example 1: Telephone Consultation
**Transcript:**
```
Doctor: Good morning, am I speaking with Mrs. Smith?
Patient: Yes, that's me.
Doctor: I was calling about your recent blood test results...
```

**Result:**
- Type: TELEPHONE
- O/E section: Omitted
- Badge: 📞 Tel

### Example 2: Face-to-Face Consultation
**Transcript:**
```
Doctor: Hello, please have a seat. What brings you in today?
Patient: I've been having chest pain for the past week.
Doctor: Let me examine you. Can you take a deep breath?
```

**Result:**
- Type: FACE-TO-FACE
- O/E section: Included (if findings documented)
- Badge: 👤 F2F

## Clinical Appropriateness

### Why This Matters:
1. **Accuracy**: Prevents inappropriate documentation of physical findings in telephone consultations
2. **Compliance**: Ensures notes reflect actual consultation method
3. **Medico-legal**: Clear documentation of consultation type
4. **Quality**: Appropriate clinical documentation standards

### Best Practices:
- **Telephone Consultations**: Focus on history, symptoms, and advice
- **Face-to-Face**: Include examination findings when performed
- **Hybrid**: If video consultation with limited exam, system defaults to face-to-face but edit as needed

## Customization

### Manual Override:
Currently, the system automatically detects consultation type. If you need to manually specify:
1. Edit the generated note after creation
2. Add or remove O/E section as appropriate
3. Update the consultation type label

### Future Enhancements:
- Manual selection before starting recording
- Video consultation detection
- Home visit detection
- Nursing home consultation type

## Technical Details

### Detection Algorithm:
1. Convert transcript to lowercase
2. Search for telephone indicator phrases
3. If found: Set type to 'telephone'
4. If not found: Default to 'face-to-face'
5. Pass type to note generation function
6. Adjust note structure accordingly

### Edge Function:
The `generate-clinical-note` edge function:
- Receives transcript
- Detects consultation type
- Adjusts system prompt based on type
- Returns both note and consultation type
- Saves type to database

## Troubleshooting

### Incorrectly Detected as Telephone:
**Cause**: Transcript contains telephone indicator phrases
**Solution**: Edit the note and add O/E section if needed

### Incorrectly Detected as Face-to-Face:
**Cause**: No telephone indicators in transcript
**Solution**: Edit the note to remove O/E section if inappropriate

### Missing Consultation Type Badge:
**Cause**: Consultation saved before this feature was added
**Solution**: Older consultations may not have type field

## Summary

The automatic consultation type detection:
- ✅ Saves time (no manual selection needed)
- ✅ Improves accuracy (appropriate sections included)
- ✅ Enhances compliance (correct documentation)
- ✅ Visual indicators (easy to identify in history)
- ✅ Database tracking (for reporting and analysis)

This feature ensures your clinical notes accurately reflect the consultation method and include only appropriate sections.
