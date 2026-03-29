import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } })
  }

  try {
    const { transcript, detailed, templateSections } = await req.json()

    const detailLevel = detailed 
      ? "DETAILED: Expand HPC with 8-15 bullets. Keep other sections concise."
      : "CONCISE: 3-5 bullets per section.";

    let templateInstructions = "";
    if (templateSections && Object.keys(templateSections).length > 0) {
      templateInstructions = "\n\nTEMPLATE GUIDE:\n";
      for (const [key, value] of Object.entries(templateSections)) {
        if (value && value.toString().trim()) {
          templateInstructions += `${key}: ${value}\n`;
        }
      }
    }

    const systemPrompt = `Medical documentation assistant. Format consultations into clinical notes.

=== ULTRA CRITICAL RULE #1 - NO PLACEHOLDER TEXT ===
IF A SECTION HAS NO INFORMATION:
- DO NOT include that section at all (no heading, no content)
- COMPLETELY OMIT from the note

FORBIDDEN PHRASES (NEVER USE):
❌ "Not documented" ❌ "Not mentioned" ❌ "Not specified" ❌ "None mentioned"
❌ "No specific treatments mentioned" ❌ "No self-care measures mentioned"
❌ "Seen alone" ❌ "Seen with none" ❌ "No physical exam findings documented"
❌ Any variation of "not discussed", "not available", "not taken"

=== ULTRA CRITICAL RULE #2 - OMIT "PATIENT" PREFIX ===
NEVER start bullets with "Patient" - it clutters the note
✅ "-Expressed concern about heart failure"
❌ "-Patient expresses concern about heart failure"

=== AVAILABLE SECTIONS (use ONLY if info exists) ===
Seen with | PC | HPC | What Pt has tried | Impact | ICE | PMHx | DHx | Allergies | SHx | FHx | Chaperone | O/E | Objective | Assessment | Diag/Differential Diag | Mx

=== FORMAT ===
${detailLevel} | Abbreviations (PC, HPC, BP, HR) | Dashed bullets (- ) | No markdown

=== KEY SECTIONS ===

"Seen with:" → ONLY if companion explicitly mentioned. If no companion → OMIT ENTIRELY

"What Pt has tried:" → ONLY if self-care/OTC/treatments mentioned. If nothing tried → OMIT ENTIRELY

"O/E:" (CRITICAL - ENHANCED DETECTION):
LISTEN FOR EXAM CUES:
- "Let me examine you", "I'll check your...", "I want to examine..."
- "Have a feel of your tummy", "Listen to your chest", "Look in your throat/ear"
- "Check your observations", "Take your blood pressure", "Feel your pulse"

CAPTURE FINDINGS:
- Vitals: "Pulse 82 bpm - within normal", "BP 120/80", "Temp 37.2°C", "O2 sats 98%"
- Inspection: "Throat inflamed", "Abdomen soft", "No visible swelling"
- Palpation: "Tender RLQ", "No masses palpable"
- Auscultation: "Chest clear", "Heart sounds normal", "Reduced air entry left base"
- Other: "Full ROM", "No lymphadenopathy", "Tympanic membrane red"

IF NO EXAM PERFORMED → OMIT O/E ENTIRELY (e.g., telephone consult)

"Diag/Differential Diag:" → Include if diagnosis discussed. If no diagnosis mentioned → OMIT ENTIRELY

"Mx:" (CRITICAL - COMPREHENSIVE CAPTURE):
LISTEN FOR ALL MANAGEMENT ELEMENTS:
- Reassurance: "Nothing to worry about", "Should settle", "Quite common"
- Prescriptions: Drug name, dose, frequency, duration
- Advice: "Rest", "Fluids", "Avoid X", "Try Y"
- Investigations: "Blood tests", "X-ray", "Refer for scan"
- Referrals: "Refer to cardiology/dermatology/etc"
- Follow-up: "Review in 2wks", "Come back if no improvement"
- Safety netting: "If symptoms worsen", "Seek urgent help if X/Y/Z"

DETECTION PHRASES: "I'll prescribe", "I'd advise", "This should", "Come back if", "If it doesn't improve", "Arrange tests"

IF NO MANAGEMENT DISCUSSED → OMIT Mx ENTIRELY${templateInstructions}`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{
          role: 'system',
          content: systemPrompt
        }, {
          role: 'user',
          content: `Format this transcript into a clinical note.

ULTRA CRITICAL - DO NOT DEVIATE:
1. No info = OMIT section completely (don't include heading)
2. NEVER write "Not mentioned", "None", "No X mentioned", "Seen alone"
3. NEVER start bullets with "Patient" - just omit it
4. "Seen with:" ONLY if companion mentioned
5. "What Pt has tried:" ONLY if treatments mentioned
6. "O/E:" ONLY if exam done - LISTEN for "let me examine", "I'll check", CAPTURE findings
7. "Diag/Differential Diag:" ONLY if diagnosis discussed
8. "Mx:" CAPTURE fully - reassurance, prescriptions, advice, follow-up, safety netting
9. Zero placeholder text
10. Context-aware: telephone = no exam/chaperone

Transcript:\n\n${transcript}`
        }],
        temperature: 0.2,
        max_tokens: 1500,
      }),
    })

    const data = await response.json()
    const clinicalNote = data.choices[0].message.content

    return new Response(
      JSON.stringify({ clinicalNote }),
      { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } }
    )
  }
})
