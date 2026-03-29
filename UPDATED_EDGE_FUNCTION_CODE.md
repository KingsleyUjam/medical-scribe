# Complete Updated Edge Function Code

## Instructions
1. Copy the entire code below
2. Go to Supabase Dashboard → Edge Functions → generate-clinical-note
3. Replace all existing code with this
4. Click Deploy/Save

## Features Added
- ✅ Enhanced error handling with detailed logging
- ✅ **Impact** section detection (how symptoms affect daily life)
- ✅ **What Pt has tried** section (self-care, OTC meds, previous treatments)
- ✅ Enhanced **ICE** detection (direct questions + indirect expressions)
- ✅ Improved **Chaperone** detection (offer → response → introduction workflow)
- ✅ Better error messages for debugging

## Code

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
    console.log('Starting clinical note generation...');
    
    const requestBody = await req.json();
    console.log('Request body received:', { 
      hasTranscript: !!requestBody.transcript, 
      transcriptLength: requestBody.transcript?.length,
      detailed: requestBody.detailed 
    });
    
    const { transcript, detailed, templateSections } = requestBody;
    
    if (!transcript || transcript.trim().length === 0) {
      console.error('Empty or missing transcript');
      return new Response(JSON.stringify({ 
        error: 'Transcript is required and cannot be empty' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }
    
    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) {
      console.error('OpenAI API key not found');
      return new Response(JSON.stringify({ 
        error: 'OpenAI API key not configured. Please contact support.' 
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }
    console.log('OpenAI API key found');

    const detailLevel = detailed 
      ? "DETAILED MODE: Expand HPC section with 8-15 bullets. Keep other sections concise."
      : "CONCISE MODE: 3-5 bullets per section.";

    let templateInstructions = "";
    if (templateSections && Object.keys(templateSections).length > 0) {
      templateInstructions = "\n\nTEMPLATE GUIDE:\n";
      for (const [key, value] of Object.entries(templateSections)) {
        if (value && value.toString().trim()) {
          templateInstructions += `${key}: ${value}\n`;
        }
      }
    }

    const systemPrompt = `You are a medical documentation assistant. Format transcripts into clinical notes.

SECTIONS (use ONLY if discussed):
PC, HPC, Impact, What Pt has tried, ICE, PMHx, DHx, Allergies, SHx, FHx, Chaperone, O/E, Objective, Assessment, Mx

RULES:
1. ${detailLevel}
2. Use abbreviations (PC:, HPC:, etc.)
3. NO markdown formatting
4. Bullet points (- ) for all items
5. ONLY include sections with actual information
6. NEVER write "Not documented", "Not mentioned", etc.
7. Skip empty sections entirely

IMPACT SECTION:
Captures how symptoms affect daily life.

Doctor asks:
- "How has this affected you?"
- "Is it preventing you from doing things?"
- "How is this impacting your life?"

Patient volunteers:
- "I can't sleep" → "- Unable to sleep"
- "I can't walk long distances" → "- Limited walking distance"  
- "Had to take time off work" → "- Off work due to symptoms"
- "Can't stand for long" → "- Difficulty standing"
- "Affecting my mental health" → "- Impact on mental health"

WHAT PT HAS TRIED SECTION:
Captures self-management attempts.

Self-care:
- "Tried heat/cold compress" → "- Heat/cold therapy tried"
- "Been using massage" → "- Self-massage attempted"
- "Been resting" → "- Rest tried"

OTC treatments:
- "Taking paracetamol/ibuprofen" → "- Paracetamol/ibuprofen taken"
- "Not touching it" → add "with minimal effect"
- "Cream from chemist" → "- OTC cream used"

Previous medical:
- "Given antibiotics 2 weeks ago" → "- Antibiotics 2 weeks ago"
- "Got better but came back" → add "initially improved but recurred"

ICE SECTION (Enhanced):
Capture direct questions AND indirect expressions.

IDEAS:
Doctor: "Any thoughts on what's causing this?" / "What do you think is going on?"
Patient: "I don't know if it's just flu" / "I wondered if..."
Format: "- Pt thinks/wonders it may be [condition]"

CONCERNS:
Doctor: "What worries you most?" / "What concerns you?"
Patient: "Don't want it to get to my chest" / "Worried it may get worse"
Format: "- Concerned about [worry]"

EXPECTATIONS:
Doctor: "Anything you were hoping we might do?" / "What were you hoping for?"
Patient: "Just to get checked out" / "Think I need antibiotics"
Format: "- Expects/wants [request]"

CHAPERONE (Medicolegal - Mandatory):
Listen for workflow: Offer → Response → Introduction

Doctor offers: "Would you like a chaperone?" / "We usually bring in a colleague"
Patient accepts: "OK" / "Yes please"
Patient declines: "No, don't worry" / "No thanks"

If accepted, chaperone introduces:
"Hello, I'm Clare Johnson, one of the GPs"
"Hi, I'm Sarah Smith, nurse here"

Format if present: "Chaperone:\n- Chaperoned by [Role] [Name]"
Format if declined: "Chaperone:\n- Chaperone offered and declined"

Place BEFORE O/E section.

ALLERGIES:
Always include if asked. Use "- NKDA" if none.

MULTIPLE COMPLAINTS:
If unrelated symptoms, create separate HPC/Assessment/Mx sections.
${templateInstructions}`;

    console.log('Calling OpenAI API...');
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
          content: `Format this transcript. Capture Impact, What Pt has tried, ICE (direct & indirect), and Chaperone workflow.\n\n${transcript}`
        }],
        temperature: 0.3,
      }),
    });

    console.log('OpenAI response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI error:', errorText);
      return new Response(JSON.stringify({ 
        error: `OpenAI API error: ${response.status}` 
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    const data = await response.json();
    console.log('OpenAI response received');
    
    if (!data.choices?.[0]?.message) {
      console.error('Invalid OpenAI response');
      return new Response(JSON.stringify({ 
        error: 'Invalid response from OpenAI' 
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }
    
    const clinicalNote = data.choices[0].message.content;
    console.log('Note generated, length:', clinicalNote.length);

    return new Response(JSON.stringify({ clinicalNote }), {
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  } catch (error) {
    console.error('Error:', error);
    return new Response(JSON.stringify({ 
      error: error.message || 'Unknown error',
      details: error.toString()
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
});
```

## After Deploying

1. Test the function by recording a consultation
2. Check the Logs tab in Supabase for any errors
3. Verify the new sections appear: Impact, What Pt has tried
4. Confirm chaperone detection works correctly
