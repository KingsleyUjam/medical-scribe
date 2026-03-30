import { getOpenAIKey, chatCompletionsWithRetry } from './openaiDirect';

/** Remove markdown bold/italic markers so letters never contain ** or * emphasis. */
export const stripMarkdownEmphasis = (text: string): string =>
  text
    .replace(/\*\*([\s\S]*?)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/_{2}([\s\S]*?)_{2}/g, '$1')
    .replace(/\*\*/g, '')
    .trim();

const callOpenAI = async (
  systemPrompt: string,
  userPrompt: string,
  maxTokens = 2000
): Promise<string> => {
  const apiKey = getOpenAIKey();
  if (!apiKey) throw new Error('OpenAI API key not configured. Please add your API key in Settings.');

  const response = await chatCompletionsWithRetry(
    apiKey,
    {
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.25,
      max_tokens: maxTokens,
    },
    { timeoutMs: 32_000, maxAttempts: 4 }
  );

  const data = await response.json();
  return stripMarkdownEmphasis(data.choices[0].message.content);
};

export const generateReferral = async (clinicalNote: string, specialty: string, doctorName: string): Promise<string> => {
  const systemPrompt = `You are a UK GP writing a short referral letter to ${specialty}.

STRICT LAYOUT (exact opening lines):
Line 1: Referral to ${specialty}
Line 2: (blank line)
Line 3: Dear Colleagues,
Then 2–4 very short paragraphs only: why referred, key history/exam/invx relevant to ${specialty}, what you want from secondary care. Highly summarised — no bullet points, no numbered lists, no sub-headings, no markdown, no asterisks.

Close with exactly two lines:
${doctorName}
General practitioner

If information is absent, do not invent it.`;
  
  return callOpenAI(systemPrompt, `Clinical note:\n${clinicalNote}`, 900);
};

export const generateAdviceGuidance = async (clinicalNote: string, specialty: string, doctorName: string): Promise<string> => {
  const systemPrompt = `You are a UK GP writing a short NHS Advice & Guidance request to ${specialty}.

STRICT LAYOUT (exact opening lines):
Line 1: A&G to ${specialty}
Line 2: (blank line)
Line 3: Dear Colleagues,
Then 2–4 very short paragraphs only: focused clinical question, minimal relevant context, precise advice requested. Highly summarised — no bullet points, no numbered lists, no sub-headings, no markdown, no asterisks.

Close with exactly two lines:
${doctorName}
General practitioner

Do not copy the note verbatim. Do not invent facts.`;
  
  return callOpenAI(systemPrompt, `Clinical note:\n${clinicalNote}`, 900);
};

export const generateDischargeSummary = async (clinicalNote: string, doctorName: string): Promise<string> => {
  const systemPrompt = `Write a concise discharge letter in short paragraphs (not dashed lists, no headings).
Include diagnosis/impression, treatment given, discharge medications, follow-up, and any GP actions if present.
Begin with:
Dear Colleagues,

End with exactly:
${doctorName}
General practitioner

No markdown or asterisks.`;
  
  return callOpenAI(systemPrompt, `Clinical note:\n${clinicalNote}`);
};

export const generateClinicSummary = async (clinicalNote: string, doctorName: string): Promise<string> => {
  const systemPrompt = `Write a clinic letter to GP including:
- Reason for attendance
- Findings
- Plan
- Follow-up arrangements
Sign with ${doctorName} on one line, then a new line: General practitioner
No markdown or asterisks.`;
  
  return callOpenAI(systemPrompt, `Clinical note:\n${clinicalNote}`);
};
