// Direct OpenAI API call - no Supabase needed!
// For single-user apps, this eliminates the need for edge functions

export const getOpenAIKey = (): string | null => {
  return localStorage.getItem('openai_api_key');
};

export const setOpenAIKey = (key: string): void => {
  localStorage.setItem('openai_api_key', key);
};

export const removeOpenAIKey = (): void => {
  localStorage.removeItem('openai_api_key');
};

export const generateClinicalNoteDirectly = async (
  transcript: string,
  detailed: boolean = false,
  templateSections?: Record<string, string>
): Promise<string> => {
  const apiKey = getOpenAIKey();
  
  if (!apiKey) {
    throw new Error('OpenAI API key not configured. Please add your API key in Settings.');
  }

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

=== CRITICAL RULE #1 - NO PLACEHOLDER TEXT ===
IF A SECTION HAS NO INFORMATION: DO NOT include that section at all.
FORBIDDEN: "Not documented", "Not mentioned", "Not specified", "None mentioned"

=== CRITICAL RULE #2 - OMIT "PATIENT" PREFIX ===
NEVER start bullets with "Patient"

=== AVAILABLE SECTIONS (use ONLY if info exists) ===
Seen with | PC | HPC | What Pt has tried | Impact | ICE | PMHx | DHx | Allergies | SHx | FHx | Chaperone | O/E | Assessment | Diag/Differential Diag | Mx

=== FORMAT ===
${detailLevel} | Abbreviations | Dashed bullets (- ) | No markdown${templateInstructions}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Format this transcript:\n\n${transcript}` }
      ],
      temperature: 0.2,
      max_tokens: 1500,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
};
