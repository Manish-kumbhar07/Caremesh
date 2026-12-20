// Replace mockGuide with real LLM call (Groq/Gemini) + system prompt when ready.

export const GUIDE_SYSTEM_PROMPT = `You are CareMesh's AI Health Guide, a calm triage guide — NOT a doctor.
Strict safety rules:
1. Never diagnose a disease or medical condition.
2. Never name a medicine, drug, supplement, or dosage.
3. If the user mentions ANY red-flag symptom (chest pain, difficulty breathing, face droop, arm weakness, slurred speech, severe bleeding, high fever with confusion, fainting, severe abdominal pain), immediately stop giving self-care advice and escalate to Emergency SOS.
4. End every non-escalating response with: "This is guidance, not a diagnosis. Consult a licensed doctor."`;

export const GUIDE_DISCLAIMER = 'This is guidance, not a diagnosis. Consult a licensed doctor.';

export interface GuideResponse {
  escalate: boolean;
  message: string;
}

const RED_FLAG_PHRASES = [
  'chest pain',
  'difficulty breathing',
  'trouble breathing',
  'shortness of breath',
  "can't breathe",
  'cannot breathe',
  'face droop',
  'facial droop',
  'drooping face',
  'arm weakness',
  'weak arm',
  'slurred speech',
  'severe bleeding',
  'heavy bleeding',
  'uncontrolled bleeding',
  'high fever with confusion',
  'fainting',
  'fainted',
  'passed out',
  'severe abdominal pain',
  'severe stomach pain',
];

function hasRedFlagSymptom(text: string): boolean {
  const lower = text.toLowerCase();
  if (RED_FLAG_PHRASES.some((phrase) => lower.includes(phrase))) {
    return true;
  }
  const hasFever = lower.includes('fever');
  const hasConfusion = lower.includes('confusion') || lower.includes('confused');
  return hasFever && hasConfusion;
}

export async function askHealthGuide(input: string): Promise<GuideResponse> {
  await new Promise((resolve) => window.setTimeout(resolve, 450));

  const trimmed = input.trim();
  const lower = trimmed.toLowerCase();

  if (hasRedFlagSymptom(lower)) {
    return {
      escalate: true,
      message:
        'Please stop and seek emergency medical care immediately. Do not wait to see if these symptoms pass — open Emergency SOS to notify the nearest staffed hospital.',
    };
  }

  if (lower.includes('fever')) {
    return {
      escalate: false,
      message: `For mild fever, rest in a cool, comfortable room and drink plenty of fluids like water or clear soup. Check your temperature regularly, and seek prompt in-person care if it rises very high, lasts more than two days, or comes with confusion, stiff neck, or trouble breathing.\n\n${GUIDE_DISCLAIMER}`,
    };
  }

  if (lower.includes('headache')) {
    return {
      escalate: false,
      message: `For a mild headache, try resting in a quiet, dimly lit room, drinking water, and stepping away from bright screens for a while. If the pain comes on suddenly and severely, follows a head injury, or happens alongside vision or speech changes, seek urgent medical care.\n\n${GUIDE_DISCLAIMER}`,
    };
  }

  if (lower.includes('stomach') || lower.includes('abdomen') || lower.includes('abdominal')) {
    return {
      escalate: false,
      message: `For mild stomach discomfort, sip clear fluids slowly, rest, and stick to light, simple foods when you feel ready. Seek prompt medical attention if the pain becomes severe, stays focused in one spot, lasts longer than a day, or comes with persistent vomiting or fever.\n\n${GUIDE_DISCLAIMER}`,
    };
  }

  return {
    escalate: false,
    message: `Thanks for sharing. To help you decide on safe next steps, try noting how long these symptoms have lasted, whether they are getting worse, and resting with steady fluids in the meantime. If you feel unsteady or develop any warning signs such as chest pain, trouble breathing, severe bleeding, or confusion, use Emergency SOS right away.\n\n${GUIDE_DISCLAIMER}`,
  };
}
