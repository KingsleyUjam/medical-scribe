# Manual Update Instructions for Supabase Edge Function

## If Automatic Deployment Fails

When you see Supabase connectivity errors, follow these steps to manually update the edge function:

---

## Step 1: Access Supabase Dashboard

1. Go to https://supabase.com/dashboard
2. Log in to your account
3. Select your project

---

## Step 2: Navigate to Edge Functions

1. In the left sidebar, click **"Edge Functions"**
2. Find the function named **"generate-clinical-note"**
3. Click on it to open

---

## Step 3: Update the Function Code

1. Click the **"Edit Function"** or **"Code"** tab
2. **REPLACE ALL EXISTING CODE** with the updated code below
3. Click **"Deploy"** or **"Save"**

---

## Updated Function Code

Copy and paste this ENTIRE code block:

```typescript
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { transcript, detailed, templateSections } = await req.json();
    const apiKey = Deno.env.get("OPENAI_API_KEY");

    const detailLevel = detailed 
      ? "DETAILED MODE: Expand HPC significantly with full narrative detail. Include ALL questions asked by doctor with answers summarized naturally. Write 2-3 paragraphs for HPC capturing the complete story. Other sections remain appropriately detailed."
      : "CONCISE MODE: Summarize key points but still capture all important questions and answers from the consultation.";

    let templateInstructions = "";
    if (templateSections && Object.keys(templateSections).length > 0) {
      templateInstructions = "\n\nUSE THESE TEMPLATE SECTIONS AS A GUIDE (fill in with actual consultation details):\n";
      for (const [key, value] of Object.entries(templateSections)) {
        if (value && value.toString().trim()) {
          templateInstructions += `${key.toUpperCase()}: ${value}\n`;
        }
      }
    }

    const systemPrompt = `You are a medical documentation assistant. Format consultation transcripts into clinical notes using this EXACT structure with medical abbreviations and bullet points:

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

CRITICAL FORMATTING RULES - NEVER DEVIATE FROM THESE:
1. ${detailLevel}
2. Use abbreviations WITHOUT explanations (just "PC:" not "PC (Presenting Complaint):")
3. Do NOT use ** or any markdown formatting for headings
4. Use dashed bullet points (- ) for each item under sections
5. Use medical abbreviations (c/o, Hx, Pt, BP, HR, RR, etc.)

HPC NATURAL NARRATIVE STYLE - CRITICAL:
- Write symptoms in natural flowing narrative WITHOUT repeating labels like "Onset:", "Duration:", "Character:", "Severity:"
- Instead write: "started 4 hours ago, throbbing pain, lasted 30 mins before settling, recurred after 2 hrs, severe 9/10, stopped him walking, made worse by deep breathing, aggravated by movement"
- Then list associated symptoms (important positives): "associated with nausea, sweating"
- Then important negatives: "no radiation, no vomiting, no fever"
- Capture ALL questions asked by doctor with answers woven into narrative naturally
- In DETAILED mode, expand HPC to 2-3 full paragraphs with complete story

CRITICAL CONTENT RULES - FOLLOW THESE EXACTLY:
1. CAPTURE EVERY QUESTION asked by doctor with the answer - nothing should be missed
2. ONLY include sections that contain actual information from the consultation
3. If a section was not discussed, DO NOT include it at all - completely omit it
4. NEVER write "Not documented", "Not mentioned", "Not specified", "Not discussed", "Not taken", "Not measured", or ANY similar phrases
5. NEVER include placeholder text, empty bullet points, or examples
6. If information doesn't exist, skip that section entirely

SECTION-SPECIFIC RULES:
- PC: Main symptom/complaint in one line
- HPC: MOST IMPORTANT SECTION - expand significantly in detailed mode. Write natural narrative without repeating labels. Include timeline, symptom progression, all associated symptoms, all questions/answers from doctor
- Impact: How problem affects daily life, work, sleep, activities, relationships
- ICE: Patient's ideas, concerns, expectations (summarize without labels like "Idea:", "Concern:")
- PMHx: Previous diagnoses and surgeries ONLY if discussed
- DHx: Current medications with doses, allergies ONLY if discussed
- SHx: Smoking/alcohol status, occupation ONLY if discussed
- FHx: Family history ONLY if discussed
- O/E: Physical examination findings ONLY if examination was performed
- Objective: ONLY actual test/investigation RESULTS that were discussed (NOT planned tests)
- Assessment/Working Diag: Working diagnosis, differentials, clinical reasoning
- Mx: Treatment prescribed, planned investigations, follow-up arrangements, patient advice

CRITICAL: Planned investigations/tests go under Mx, NOT under Objective. Objective is ONLY for results already available.${templateInstructions}`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{
          role: 'system',
          content: systemPrompt
        }, {
          role: 'user',
          content: `Format this consultation transcript into a clinical note:\n\n${transcript}`
        }],
        temperature: 0.3,
      }),
    });

    const data = await response.json();
    const clinicalNote = data.choices[0].message.content;

    return new Response(JSON.stringify({ clinicalNote }), {
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
});
```

---

## Step 4: Verify Deployment

1. After clicking Deploy, wait for confirmation message
2. Test the function by creating a new consultation in your app
3. Verify the HPC section uses natural narrative style (no repeated labels)
4. Verify detailed mode expands HPC to 2-3 paragraphs

---

## What Changed?

✅ HPC now uses natural narrative (e.g., "started 4 hours ago, throbbing" instead of "Onset: 4 hours ago")
✅ Detailed mode significantly expands HPC section with full story
✅ ALL doctor questions and answers are captured
✅ Format is now LOCKED (see CLINICAL_NOTE_FORMAT_LOCKED_V2.md)

---

## Troubleshooting

**If function won't deploy:**
- Check that OPENAI_API_KEY is set in Supabase secrets
- Ensure no syntax errors were introduced when copying code
- Try refreshing the page and deploying again

**If notes still look wrong:**
- Clear your browser cache
- The change only affects NEW consultations (not existing ones)
- Toggle "Detailed Notes" ON to see expanded HPC

---

**Need Help?** Contact Supabase support or check their documentation at https://supabase.com/docs/guides/functions
