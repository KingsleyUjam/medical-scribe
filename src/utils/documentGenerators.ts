import { getOpenAIKey } from './openaiDirect';

const callOpenAI = async (systemPrompt: string, userPrompt: string): Promise<string> => {
  const apiKey = getOpenAIKey();
  if (!apiKey) throw new Error('OpenAI API key not configured. Please add your API key in Settings.');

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
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
};

export const generateReferral = async (clinicalNote: string, specialty: string, doctorName: string): Promise<string> => {
  const systemPrompt = `You are a medical secretary. Write a professional NHS referral letter to ${specialty}. Include:
- Date
- Patient details from note
- Reason for referral
- Relevant history
- Current medications
- What you're asking for
Sign off with ${doctorName}. Keep professional and concise.`;
  
  return callOpenAI(systemPrompt, `Clinical note:\n${clinicalNote}`);
};

export const generateAdviceGuidance = async (clinicalNote: string, specialty: string, doctorName: string): Promise<string> => {
  const systemPrompt = `Write an NHS Advice & Guidance request to ${specialty}. Include:
- Clinical question
- Relevant history
- What advice is needed
Keep brief and focused. Sign with ${doctorName}.`;
  
  return callOpenAI(systemPrompt, `Clinical note:\n${clinicalNote}`);
};

export const generateDischargeSummary = async (clinicalNote: string, doctorName: string): Promise<string> => {
  const systemPrompt = `Write a discharge summary including:
- Diagnosis
- Treatment given
- Medications on discharge
- Follow-up plan
- GP actions required
Sign with ${doctorName}.`;
  
  return callOpenAI(systemPrompt, `Clinical note:\n${clinicalNote}`);
};

export const generateClinicSummary = async (clinicalNote: string, doctorName: string): Promise<string> => {
  const systemPrompt = `Write a clinic letter to GP including:
- Reason for attendance
- Findings
- Plan
- Follow-up arrangements
Sign with ${doctorName}.`;
  
  return callOpenAI(systemPrompt, `Clinical note:\n${clinicalNote}`);
};
