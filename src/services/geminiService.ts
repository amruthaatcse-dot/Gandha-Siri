import { GoogleGenAI } from '@google/genai';

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'undefined') return null;
  if (!client) client = new GoogleGenAI({ apiKey });
  return client;
}

export async function getAIResponse(prompt: string, context?: string) {
  const ai = getClient();
  if (!ai) {
    return 'AI advisor is not configured. Add GEMINI_API_KEY to your .env.local file and restart the dev server.';
  }

  try {
    const fullPrompt = context
      ? `Context: ${context}\n\nUser Question: ${prompt}\n\nPlease provide helpful, conservation-focused guidance for sandalwood farming.`
      : prompt;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: fullPrompt,
      config: {
        systemInstruction:
          "You are 'Siri', an expert AI advisor for Gandha-Siri, a smart sandalwood protection system. You help farmers with tree care, security, legal regulations (India), and sustainable harvesting. Be professional, supportive, and focused on natural resource protection.",
      },
    });

    return response.text || "I'm sorry, I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error('Gemini AI Error:', error);
    return 'Error: Unable to connect to the AI advisor. Check your internet or API key.';
  }
}

export async function getHarvestPrediction(treeAge: number, girth: number, health: string) {
  const prompt = `Based on a sandalwood tree that is ${treeAge} years old with a girth of ${girth}cm and currently in ${health} health, predict its harvest readiness. Estimate heartwood content and give suggestions to improve yield. Respond in a concise report format.`;
  return getAIResponse(prompt);
}
