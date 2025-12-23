
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateChristmasVision = async (prompt: string): Promise<string | undefined> => {
  const ai = getAI();
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a cinematic storyteller. Generate a short, poetic, and highly atmospheric description (2-3 sentences) of a Christmas scene based on this prompt: "${prompt}". Focus on "Blue Lounge" aesthetics: deep blue hues, soft candlelight, frosted windows, and silent snow. Output ONLY the story.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Text Error:", error);
    return "The mist obscures the vision. Try whispering again.";
  }
};

export const generateChristmasImage = async (prompt: string): Promise<string | undefined> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `A highly cinematic, 4k, hyper-realistic Christmas scene in a quiet blue lounge. Deep sea blue lighting, warm candlelight on a wooden table, a frosted window in the background with falling snow outside. The theme is: ${prompt}. Artistic style: Dreamy, moody, ethereal. NO TEXT, NO LETTERS, NO WORDS, NO SIGNATURES, NO WATERMARKS.` }]
      },
      config: {
        imageConfig: { aspectRatio: "16:9" }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  } catch (error) {
    console.error("Gemini Image Error:", error);
  }
  return undefined;
};
