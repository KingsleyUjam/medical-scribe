# Clinical Note Format - LOCKED STRUCTURE

## DO NOT ALTER THIS FORMAT WITHOUT EXPLICIT USER INSTRUCTION

### Established Structure (SOAP Format)

```
PC:
HPC:
Impact:
ICE:
PMHx:
DHx:
SHx:
FHx:
O/E:
Objective:
Assessment/Working Diag:
Mx:
```

## Critical Rules - NEVER VIOLATE THESE

### 1. Section Omission Rules
- **ONLY include sections with actual information discussed**
- **If not discussed, OMIT the section entirely**
- **NEVER write "Not documented", "Not mentioned", "Not specified", "Not discussed", "Not taken", "Not measured"**
- **NO placeholder text or empty bullet points**

### 2. Objective vs Mx (Plan) - CRITICAL DISTINCTION
- **Objective**: ONLY for actual test/investigation RESULTS that were discussed
  - Example: "Blood results show Hb 110, WCC 12.5"
  - Example: "CXR shows consolidation in right lower lobe"
  
- **Mx**: For treatment AND planned investigations
  - Example: "- Prescribe amoxicillin 500mg TDS 7 days"
  - Example: "- Order FBC, U&Es, CRP"
  - Example: "- Arrange chest X-ray"

**NEVER put planned investigations under Objective!**

### 3. Formatting Rules
- Use abbreviations WITHOUT explanations (just "PC:" not "PC (Presenting Complaint):")
- NO markdown formatting (no ** or #)
- Dashed bullet points (- ) for items
- Medical abbreviations (c/o, Hx, Pt, BP, HR, RR, etc.)

### 4. ICE Section Format
- Summarize patient's ideas, concerns, expectations
- Do NOT label as "Idea:", "Concern:", "Expectation:"
- Just write summaries in order

## Examples of What NOT to Do

❌ **WRONG**: Including "not documented"
```
O/E:
- BP, HR, RR not documented
```

❌ **WRONG**: Planned tests under Objective
```
Objective:
- FBC, U&Es to be ordered
```

❌ **WRONG**: Empty sections
```
FHx:
- Not discussed
```

## Examples of Correct Format

✅ **CORRECT**: Omit section if not discussed
```
PC:
- Chest pain

HPC:
- Started 2 days ago
- Sharp, left-sided
- Worse on deep inspiration

Assessment/Working Diag:
- Likely pleuritic chest pain

Mx:
- Prescribe ibuprofen 400mg TDS
- Safety net advice given
```
(Note: No O/E, Objective, PMHx, DHx, SHx, FHx sections because they weren't discussed)

✅ **CORRECT**: Planned tests under Mx
```
Mx:
- Order FBC, U&Es, CRP
- Arrange CXR
- Review in 1 week with results
```

✅ **CORRECT**: Actual results under Objective
```
Objective:
- FBC: Hb 135, WCC 8.2, Plt 245
- CRP: 45 (elevated)
```

## This Format is LOCKED
Do not alter this structure unless explicitly instructed by the user.
