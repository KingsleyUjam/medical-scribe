# CLINICAL NOTE FORMAT - LOCKED AND FINAL

**DATE LOCKED:** October 15, 2025
**STATUS:** 🔒 LOCKED - DO NOT MODIFY WITHOUT EXPLICIT USER REQUEST

## CRITICAL: THIS FORMAT IS FINAL AND MUST NOT BE CHANGED

This document defines the EXACT format for clinical note generation. Any AI agent or developer working on this codebase MUST maintain this format exactly as specified below.

---

## STRUCTURE (EXACT ORDER)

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

---

## HPC NATURAL NARRATIVE STYLE - CRITICAL

**DO NOT repeat labels like "Onset:", "Duration:", "Character:", "Severity:"**

### ✅ CORRECT STYLE:
"started 4 hours ago, throbbing pain, lasted 30 mins before settling, recurred after 2 hrs, severe 9/10, stopped him walking, made worse by deep breathing, aggravated by movement. Associated with nausea and sweating. No radiation, no vomiting, no fever."

### ❌ WRONG STYLE:
"Onset: 4 hours ago
Duration: 30 mins
Character: throbbing
Severity: 9/10"

---

## DETAILED MODE BEHAVIOR

When "Detailed Notes" toggle is ON:
- **HPC section expands to 2-3 full paragraphs** with complete narrative
- Captures EVERY question asked by doctor with answers woven naturally
- Other sections remain appropriately detailed but HPC gets primary expansion
- Full symptom timeline and progression
- All associated symptoms and negatives

When toggle is OFF:
- Concise summaries but still captures all important Q&A
- HPC is 1 paragraph with key points

---

## CONTENT RULES (NEVER VIOLATE)

1. **CAPTURE EVERYTHING** - Every question asked by doctor must have answer captured
2. **OMIT EMPTY SECTIONS** - If not discussed, completely remove that section
3. **NO PLACEHOLDERS** - Never write "Not documented", "Not mentioned", "Not specified"
4. **NO MARKDOWN** - No ** or other formatting on section headers
5. **MEDICAL ABBREVIATIONS** - Use c/o, Hx, Pt, BP, HR, RR, O/E, Mx, etc.
6. **BULLET POINTS** - Use dashed bullets (- ) for items under sections

---

## SECTION DEFINITIONS

- **PC:** Main complaint in one line
- **HPC:** MOST IMPORTANT - Natural narrative, no repeated labels, capture all Q&A
- **Impact:** Effect on daily life, work, sleep, activities
- **ICE:** Ideas, concerns, expectations (no labels, just narrative)
- **PMHx:** Past medical history ONLY if discussed
- **DHx:** Medications with doses, allergies ONLY if discussed
- **SHx:** Social history ONLY if discussed
- **FHx:** Family history ONLY if discussed
- **O/E:** Examination findings ONLY if performed
- **Objective:** ONLY actual test RESULTS already available (NOT planned tests)
- **Assessment/Working Diag:** Diagnosis, differentials, reasoning
- **Mx:** Treatment, planned investigations, follow-up, advice

---

## EXAMPLES

### Example HPC (Detailed Mode):
"Pt c/o chest pain started 4 hours ago while at rest, described as sharp and stabbing, located centrally, lasted 30 mins before settling spontaneously, recurred 2 hours later with similar character. Pain severity 8/10 at worst, stopped him from walking around. Made worse by deep breathing and movement, no relieving factors identified. Associated with mild nausea and sweating. No radiation to arms or jaw, no vomiting, no palpitations, no shortness of breath at rest. Denies previous episodes. No recent trauma or illness."

### Example HPC (Concise Mode):
"Pt c/o chest pain started 4 hrs ago, sharp/stabbing, central, 8/10 severity, lasted 30 mins then recurred. Worse with deep breathing and movement. Associated with nausea and sweating. No radiation, no SOB, no palpitations."

---

## IMPLEMENTATION LOCATION

**Edge Function:** `supabase/functions/generate-clinical-note/index.ts`

This function calls OpenAI API with the system prompt containing all these rules.

---

## 🔒 LOCK COMMITMENT

This format has been finalized after extensive iteration. It represents the optimal balance of:
- Clinical accuracy and completeness
- Natural readability
- Professional medical documentation standards
- Efficient information capture

**DO NOT MODIFY** this format without explicit user request to unlock and change it.

---

**Last Updated:** October 15, 2025, 2:06 PM UTC
**Version:** 2.0 (Natural Narrative HPC + Expanded Detail Mode)
