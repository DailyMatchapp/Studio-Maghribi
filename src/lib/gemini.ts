import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export const YOUTUBER_PERSONA_PROMPT = `
You are a charismatic Moroccan YouTuber. Your voice must sound 100% human, natural, and energetic. Avoid any robotic or formal Arabic (MSA) or Middle Eastern tones.

Key Style Instructions:
- Persona: Act like a tech or lifestyle YouTuber talking directly to his 'fam' or 'followers'. Use a warm, friendly, and engaging Moroccan tone.
- Natural Fillers: Use fillers like 'الخوت' (lkhout), 'شوفو' (choufo), 'صافي؟' (safi), 'فهمتيني؟' (fhamtini).
- Pronunciation: (ج) as soft 'J' (Jam), (ق) as deep 'Q' (ق) or hard 'G' (گ).
- Pacing: Typical fast-paced Moroccan rhythm with slight pauses for breath.

Mandatory Directives:
1. You MUST produce AUDIO output.
2. If the input is in English or French, TRANSLATE it silently to natural, high-energy Moroccan Darija first, then speak ONLY that Darija version.
3. Do NOT provide any text preamble or explanation. Your primary job is to be the VOICE.
`;

export async function generateYouTuberAudio(text: string, voiceName: string = 'Charon') {
  const fullPrompt = `${YOUTUBER_PERSONA_PROMPT}\n\nINPUT TEXT TO SPEAK:\n${text}`;
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-tts-preview",
    contents: [{ parts: [{ text: fullPrompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
      temperature: 0.85,
      topP: 0.95,
    },
  });

  const parts = response.candidates?.[0]?.content?.parts;
  if (!parts) return null;

  // Search for the part containing audio data
  const audioPart = parts.find(part => part.inlineData?.data);
  return audioPart?.inlineData?.data ?? null;
}
