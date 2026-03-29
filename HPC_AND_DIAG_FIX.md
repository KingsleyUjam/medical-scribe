# HPC Enhancement & Diagnosis Simplification Fix

## Issues Fixed

### 1. **HPC Too Scanty**
**Problem**: HPC was only 3-5 bullets, missing important details

**Solution**: 
- Standard mode: 6-10 bullets (comprehensive)
- Detailed mode: 12-20 bullets (very detailed)
- Enhanced instructions to capture:
  - Onset and duration
  - Character and quality
  - Progression over time
  - Associated symptoms
  - Aggravating/relieving factors
  - Previous episodes
  - Timeline of events
  - Specific patient details

### 2. **Diagnosis Section Overdone**
**Problem**: Too complex with differential diagnosis, reasoning, red flags subsections

**Solution**: Simplified to just "Diag:" with the diagnosis mentioned
- Removed "Differential Diag" subsection
- Removed "Clinical reasoning" subsection
- Removed "Red flags" subsection
- Simple format: Just state the diagnosis

**Examples**:
```
Diag:
- Viral URTI

Diag:
- Acute gastroenteritis
- Likely viral in origin

Diag:
- Working diagnosis: Acute sinusitis
```

### 3. **Still Showing Placeholder Text**
**Problem**: Sections like "Seen with: Not mentioned" still appearing

**Solution**: Strengthened instructions to COMPLETELY OMIT empty sections
- NO "Not mentioned"
- NO "None"
- NO "Seen alone"
- NO "NKDA"
- NO placeholder text whatsoever
- If no information exists, section is completely omitted

## Testing Scenarios

### Scenario 1: Comprehensive HPC
**Input**: Patient describes cough for 2 weeks, started gradually, worse at night, productive with green sputum, associated fever for 3 days, tried honey and lemon, no chest pain, no breathlessness

**Expected HPC** (6-10 bullets):
```
HPC:
- Cough for 2wks
- Started gradually
- Worse at night
- Productive with green sputum
- Associated fever for 3d
- Tried honey and lemon with minimal relief
- No chest pain
- No breathlessness
```

### Scenario 2: Simple Diagnosis
**Input**: Doctor says "This looks like a viral upper respiratory tract infection"

**Expected**:
```
Diag:
- Viral URTI
```

**NOT**:
```
Diag/Differential Diag:
- Working diagnosis: Viral URTI
- Clinical reasoning: Short duration, no fever...
- Differentials: Bacterial infection...
- Red flags: None
```

### Scenario 3: No Companion Mentioned
**Input**: Patient seen via video consultation, no mention of anyone else present

**Expected**: "Seen with" section completely omitted

**NOT**:
```
Seen with:
- Not mentioned
```
OR
```
Seen with:
- Seen alone
```

### Scenario 4: No Allergies Discussed
**Input**: Allergies not mentioned in consultation

**Expected**: "Allergies" section completely omitted

**NOT**:
```
Allergies:
- NKDA
```
OR
```
Allergies:
- Not discussed
```

## Key Changes Summary

1. **HPC**: Now 6-10 bullets by default (was 3-5)
2. **Diag**: Simplified format, no subsections
3. **Empty sections**: Completely omitted (no placeholder text)
4. **Section name**: Changed from "Diag/Differential Diag" to just "Diag"
