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

export type NoteDetailMode = 'ultrashort' | 'short' | 'detailed';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Resilient OpenAI chat completion: retries on network failure, 429, and 5xx.
 * Does not retry on other 4xx (bad key, etc.).
 */
export const chatCompletionsWithRetry = async (
  apiKey: string,
  body: Record<string, unknown>,
  options?: { timeoutMs?: number; maxAttempts?: number }
): Promise<Response> => {
  const timeoutMs = options?.timeoutMs ?? 28_000;
  const maxAttempts = options?.maxAttempts ?? 4;
  let lastError = 'Request failed';

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (response.ok) return response;

      const error = await response.json().catch(() => ({}));
      lastError = error.error?.message || `API error: ${response.status}`;

      if (response.status === 429 || response.status >= 500) {
        await sleep(350 * Math.pow(2, attempt - 1));
        continue;
      }

      throw new Error(lastError);
    } catch (e: unknown) {
      clearTimeout(timer);
      const name = e instanceof Error ? e.name : '';
      const msg = e instanceof Error ? e.message : String(e);
      if (name === 'AbortError') {
        lastError = 'Request timed out — check connection and try again.';
      } else {
        lastError = msg || 'Network error';
      }

      const retryable =
        name === 'AbortError' ||
        name === 'TypeError' ||
        /fetch|network|Failed to fetch|load failed|ECONNRESET/i.test(msg);

      if (retryable && attempt < maxAttempts) {
        await sleep(400 * Math.pow(2, attempt - 1));
        continue;
      }

      throw new Error(lastError);
    }
  }

  throw new Error(lastError);
};

/** Fast path: gpt-4o-mini, tuned for low latency after Stop. */
const callOpenAINoteFast = async (
  apiKey: string,
  messages: Array<{ role: 'system' | 'user'; content: string }>,
  maxTokens: number,
  temperature = 0.05
): Promise<string> => {
  const model = 'gpt-4o-mini';

  const response = await chatCompletionsWithRetry(
    apiKey,
    {
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    },
    { timeoutMs: 26_000, maxAttempts: 4 }
  );

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content || typeof content !== 'string') {
    throw new Error('Empty response from OpenAI');
  }
  return content;
};

const callOpenAIWithFallback = async (
  apiKey: string,
  messages: Array<{ role: 'system' | 'user'; content: string }>,
  maxTokens: number,
  temperature = 0.15
): Promise<string> => {
  const models = ['gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4o'];
  let lastError = 'Unknown OpenAI error';

  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          temperature,
          max_tokens: maxTokens,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        return data.choices[0].message.content;
      }

      const error = await response.json().catch(() => ({}));
      lastError = error.error?.message || `API error: ${response.status}`;
      await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
    }
  }

  throw new Error(lastError);
};

const heuristicNormalizeSpeakers = (transcript: string): string => {
  const lines = transcript.split('\n').filter((l) => l.trim());
  const scores: Record<string, number> = {};
  const parsed = lines.map((line) => {
    const m = line.match(/^([^:]+):\s*(.*)$/);
    if (!m) return { raw: line, label: '', text: line };
    const label = m[1].trim();
    const text = m[2].trim();
    const lower = text.toLowerCase();
    let score = 0;
    if (text.includes('?')) score += 2;
    if (/\b(when|how long|any|do you|have you|exam|plan|review)\b/.test(lower)) score += 2;
    if (/\b(i have|i've|my|pain|symptom|worse|started)\b/.test(lower)) score -= 1;
    scores[label] = (scores[label] || 0) + score;
    return { raw: line, label, text };
  });

  const labels = Object.keys(scores);
  if (labels.length < 2) return transcript;
  labels.sort((a, b) => (scores[b] || 0) - (scores[a] || 0));
  const doctor = labels[0];

  return parsed
    .map((item) => {
      if (!item.label) return item.raw;
      const mapped = item.label === doctor ? 'Doctor' : 'Patient';
      return `${mapped}: ${item.text}`;
    })
    .join('\n');
};

/** Sync prep before note generation (no extra API round-trip). */
export const prepareTranscriptForNote = (transcript: string): string =>
  heuristicNormalizeSpeakers(transcript);

export const normalizeTranscriptSpeakerRoles = async (transcript: string): Promise<string> => {
  const apiKey = getOpenAIKey();
  if (!apiKey) return heuristicNormalizeSpeakers(transcript);

  const systemPrompt = `You relabel transcript speaker turns into ONLY two labels: Doctor and Patient.
Rules:
- Do not rewrite wording.
- Keep line order unchanged.
- Output each line as "Doctor: ..." or "Patient: ...".
- If uncertain, prefer conservative mapping using question/clinical cues.`;

  try {
    const normalized = await callOpenAIWithFallback(
      apiKey,
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: transcript },
      ],
      1400,
      0
    );
    return normalized;
  } catch {
    return heuristicNormalizeSpeakers(transcript);
  }
};

export const generateClinicalNoteDirectly = async (
  transcript: string,
  detailMode: NoteDetailMode = 'short',
  templateSections?: Record<string, string>
): Promise<string> => {
  const apiKey = getOpenAIKey();
  
  if (!apiKey) {
    throw new Error('OpenAI API key not configured. Please add your API key in Settings.');
  }

  const detailLevel =
    detailMode === 'ultrashort'
      ? `MODE: ULTRASHORT
- Target ~1/2 page.
- HPC should be highly compressed: about 4-7 dashed lines total, while still covering key red flags.
- Ass concise.
- PLAN MUST BE FULLY DOCUMENTED (same medicolegal completeness as other modes).`
      : detailMode === 'detailed'
      ? `MODE: DETAILED
- Richer HPC depth: about 14-22 dashed lines where clinically relevant.
- Ass can include differential where useful.
- PLAN MUST BE FULLY DOCUMENTED (medicolegal completeness).`
      : `MODE: SHORT (DEFAULT)
- PC: one primary line with duration (max 2 closely related symptoms if inseparable).
- All narrative detail in HPC as a single flat dashed list (no sub-headings).
- Target length roughly 1/2 to 2/3 page.
- HPC depth between ultrashort and detailed: about 8-13 dashed lines.
- PLAN MUST BE FULLY DOCUMENTED (medicolegal completeness).`;

  let templateInstructions = "";
  if (templateSections && Object.keys(templateSections).length > 0) {
    templateInstructions = "\n\nTEMPLATE GUIDE:\n";
    for (const [key, value] of Object.entries(templateSections)) {
      if (value && value.toString().trim()) {
        templateInstructions += `${key}: ${value}\n`;
      }
    }
  }

  const systemPrompt = `You are a UK GP clinical documentation assistant. Convert consultations into safe, concise clinical notes.

=== CONSULT TYPE DETECTION (very important) ===
First infer consultation type from content:
- New presentation
- Follow-up/review after prior consult or treatment
- Results review (bloods / scan / x-ray / test results)

PC RULE BASED ON TYPE:
- If results review: PC should explicitly be about discussing/reviewing results (not old symptom as a new PC).
- If follow-up: PC should indicate follow-up/review.
- If new presentation: PC can be symptom + duration.

=== SEMANTIC SPEAKER CORRECTION (critical) ===
The transcript uses labels like "Doctor:" / "Patient:" or speaker numbers from automatic diarization — these are OFTEN WRONG.
Before writing the note, infer who actually spoke using language patterns:
- Doctor: asks history questions, examination instructions, gives advice, uses medical terminology, discusses diagnosis/management/plan, guides next steps.
- Patient: answers questions, describes symptoms, impact, worries, uses lay language, reports what happened to them.
Reconstruct the clinical story using this inference. Do NOT output a relabeled transcript; only output the structured note below.

=== PMH / DH / COMORBIDITIES / MEDS (capture when stated) ===
Whenever the patient (or carer) mentions any of the following, reflect them as dashed lines under HPC (flat list, no sub-headings):
- Current regular medications (names/doses if given)
- Medications tried for this problem (e.g. paracetamol, antibiotics) and response if stated
- Relevant comorbidities: DM, HTN, asthma, COPD, IHD, CKD, stroke/TIA, mental health, GORD/reflux, thyroid, epilepsy, etc. (only if mentioned)

=== OMIT EMPTY SECTIONS ===
If there is nothing to document for a section, do NOT print that section heading at all.
Example: if no examination was done or no vitals/findings discussed, omit the entire "O/E:" block.

=== NO PLACEHOLDER / META PHRASING ===
FORBIDDEN anywhere: "Not documented", "Not mentioned", "Not specified", "None mentioned", "not reported", "NR", "N/A".

=== NEGATIVES ===
State important negatives as normal clinical lines (e.g. - no chest pain, - denies haemoptysis). Do not label how the negative was obtained.

=== HPC STRUCTURE — FLAT LIST ONLY ===
Under "HPC:" use ONLY dashed lines (- ...). Do NOT use sub-headings like "Onset:", "Associated symptoms:", "+ve findings:", "Red flags:", "Salient negatives:", etc.
Each line is one fact; reader infers type from content. Avoid repeating the same fact.

=== PC ===
PC:
- One line: complaint + duration using abbreviations (e.g. cough x 6/7, SOB x 2 wks). Use 6d or 6/7 for days, wks, mon, yrs as appropriate.

=== ICE ===
If impact / ideas / concerns / expectations were discussed, include as extra dashed lines under HPC (still no ICE sub-heading).

=== O/E ===
Only if examination or vitals/findings were done or stated:
O/E:
- Vitals only if given: PR, RR, SpO2, BP
- Then further dashed lines for relevant +ve and -ve findings (phrase style)

=== RISK / SAFEGUARDING CONTENT ===
If self-harm/suicidal thoughts, safeguarding, driving, or other medicolegal risk topics are discussed, capture as concise dashed lines under HPC (or Plan if it is explicit advice). Do NOT create a "Risk" or "Risks" heading.

=== Ass / Plan ===
Ass:
- Brief working diagnosis / impression (dashed lines OK)

Plan:
- mgt, invx, f/u, appt, hosp as relevant
- Always include explicit lines for any medication counselling, side-effect warnings given, and SNA (safety netting) when discussed — medicolegal priority
- PLAN IS MEDICOLEGAL PRIORITY: keep plan completeness consistent across ULTRASHORT, SHORT, and DETAILED.

=== ABBREVIATIONS (use freely where clear) ===
d/w, b/w, p/r, h/o, FH, PMH, DH, NKDA, LRTI, UTI, etc.; mgt, appt, SNA, hosp, GP, PR, RR, SpO2, BP

${detailLevel}

=== STYLE ===
- Plain text only (no markdown, no bold).
- Top-level headings only: PC, HPC, O/E, Ass, Plan — each followed by - lines.
- Short dashed phrases, not full sentences where possible.
- Be concise: aim for a complete note without unnecessary length (faster to read).
- Never output "No exam documented" or any equivalent. If no exam, omit O/E entirely.${templateInstructions}`;
  const userContent = `TRANSCRIPT (diarization labels may be incorrect — apply semantic speaker correction mentally, then write the note only):\n\n${transcript}`;

  return callOpenAINoteFast(
    apiKey,
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    detailMode === 'ultrashort' ? 700 : detailMode === 'short' ? 1100 : 1700,
    0.05
  );
};

/** Note generation with one extra full retry if the model returns empty or throws. */
export const generateClinicalNoteWithResilience = async (
  transcript: string,
  detailMode: NoteDetailMode = 'short',
  templateSections?: Record<string, string>
): Promise<string> => {
  try {
    return await generateClinicalNoteDirectly(transcript, detailMode, templateSections);
  } catch (first) {
    await sleep(600);
    return generateClinicalNoteDirectly(transcript, detailMode, templateSections);
  }
};
