# Clean Clinical Note Format - Documentation

## Issue Identified
Clinical notes were cluttered with repetitive use of "Patient" at the start of every bullet point, making them harder to read and unnecessarily verbose.

## Changes Implemented

### 1. Removed Repetitive "Patient" Prefix
**BEFORE:**
```
ICE:
- Patient expresses concern about heart failure
- Patient unsure of any triggers
- Patient wants to get checked out
```

**AFTER:**
```
ICE:
- Expressed concern about heart failure
- Unsure of any triggers
- Wants to get checked out
```

### 2. Omit Empty Sections Entirely
**BEFORE:**
```
O/E:
- No physical exam findings documented

Chaperone:
- Not documented
```

**AFTER:**
```
(Sections completely omitted - no heading, no placeholder text)
```

### 3. Context-Aware Section Inclusion
- If no physical exam performed (e.g., telephone consult), O/E section is completely omitted
- If chaperone not mentioned, Chaperone section is completely omitted
- If any section has no content, it's not included at all

## Key Principles

### Concise Bullet Points
- Start directly with the action/state: "-Expressed", "-Concerned", "-Denies", "-Reports"
- Omit "Patient" entirely - it's understood from context
- Keep bullets short and readable

### Smart Section Inclusion
- ONLY include sections that were actually discussed
- NEVER write placeholder text like "Not documented", "Not mentioned", "Not specified"
- If information doesn't exist, skip the entire section

### Examples of Clean Formatting

**HPC:**
```
HPC:
- Cough started 4wks ago
- Gradually worsening
- Productive with green sputum
- Associated with SOB on exertion
- Denies fever, chest pain, haemoptysis
```

**ICE:**
```
ICE:
- Thinks it may be chest infection
- Concerned about it getting worse
- Wants antibiotics if needed
```

**Impact:**
```
Impact:
- Unable to work for past 3d
- Struggling with sleep due to coughing fits
- Affecting daily activities
```

## Benefits
1. **Improved Readability**: Notes are cleaner and easier to scan
2. **Reduced Clutter**: No unnecessary repetition of "Patient"
3. **Professional Appearance**: Matches standard medical documentation style
4. **Faster Review**: Healthcare providers can quickly extract key information
5. **No Placeholder Text**: Only real information is documented

## Implementation
Updated in `generate-clinical-note` edge function with explicit instructions to:
- Never use "Patient" prefix in bullet points
- Omit sections entirely if not discussed
- Never include placeholder or "Not documented" text
- Be context-aware (e.g., no O/E for telephone consults)
