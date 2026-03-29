// Common first names to redact for patient confidentiality
const commonNames = [
  'james', 'john', 'robert', 'michael', 'william', 'david', 'richard', 'joseph', 'thomas', 'charles',
  'mary', 'patricia', 'jennifer', 'linda', 'barbara', 'elizabeth', 'susan', 'jessica', 'sarah', 'karen',
  'ahmed', 'ali', 'fatima', 'aisha', 'mohammed', 'omar', 'amina', 'zainab', 'hassan', 'hussein',
  'raj', 'priya', 'amit', 'anjali', 'rahul', 'neha', 'vikram', 'pooja', 'arjun', 'kavya',
  'wei', 'ling', 'chen', 'ming', 'juan', 'maria', 'jose', 'luis', 'carlos', 'ana'
];

export const redactNames = (text: string): string => {
  let redacted = text;
  
  // Preserve chaperone/colleague names by protecting context
  // Don't redact names that appear after role indicators
  const protectedPatterns = [
    /\b(Nurse|Dr|Doctor|Staff Nurse|Healthcare Assistant|HCA|Physician|Consultant|Registrar|Sister|Matron)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/gi,
    /\bChaperone:.*$/gm,
    /\bPresent:\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?),/gi
  ];
  
  // Extract protected names
  const protectedNames = new Set<string>();
  protectedPatterns.forEach(pattern => {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      if (match[2]) {
        protectedNames.add(match[2].toLowerCase());
      }
      if (match[1] && match[0].includes('Present:')) {
        const name = match[1].toLowerCase();
        protectedNames.add(name);
      }
    }
  });
  
  // Redact common names ONLY if not protected
  commonNames.forEach(name => {
    if (!protectedNames.has(name)) {
      const regex = new RegExp(`\\b${name}\\b`, 'gi');
      redacted = redacted.replace(regex, '[REDACTED]');
    }
  });
  
  // Redact patterns like "my name is X" or "I'm X" (likely patient)
  // But NOT if preceded by role indicators
  redacted = redacted.replace(/\b(?<!Nurse |Dr |Doctor |Staff )(my name is|i'm|i am|call me)\s+([A-Z][a-z]+)\b/gi, '$1 [REDACTED]');
  
  // Redact "Mr/Mrs/Ms X" (likely patient) but not "Dr X" (colleague)
  redacted = redacted.replace(/\b(Mr|Mrs|Ms|Miss)\.?\s+([A-Z][a-z]+)\b/gi, '$1 [REDACTED]');
  
  return redacted;
};
