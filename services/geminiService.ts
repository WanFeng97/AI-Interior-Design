
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { DesignStyle } from "../types";

// Note: process.env.API_KEY is pre-configured.
const getAIClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const reimagineSpace = async (originalImageBase64: string, style: DesignStyle): Promise<string> => {
  const ai = getAIClient();
  const prompt = `Reimagine this room using the ${style} design style. Keep the room structure (walls, windows, floors) identical but replace all furniture, lighting, and decor to match the ${style} aesthetic. Produce a photorealistic, high-quality architectural visualization.`;

  // Remove data:image/png;base64, prefix if present
  const base64Data = originalImageBase64.split(',')[1] || originalImageBase64;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType: 'image/png' } },
        { text: prompt }
      ]
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Failed to generate reimagined space.");
};

export const editSpace = async (currentImageBase64: string, editPrompt: string): Promise<string> => {
  const ai = getAIClient();
  const base64Data = currentImageBase64.split(',')[1] || currentImageBase64;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType: 'image/png' } },
        { text: `Modify this image according to the following request: ${editPrompt}. Keep the rest of the room as is.` }
      ]
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Failed to edit the space.");
};

export const chatWithAI = async (message: string, history: any[], currentImage: string | null): Promise<GenerateContentResponse> => {
  const ai = getAIClient();
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `You are an expert AI Interior Design Consultant. 
      You help users refine their room designs. If a user asks for specific furniture or decor items, 
      use your Google Search tool to find actual shoppable links and provide them.
      Be encouraging, sophisticated, and insightful about design choices.
      If the user wants to change the image (e.g., 'make the rug blue'), tell them you are updating the design.`,
      tools: [{ googleSearch: {} }]
    }
  });

  // If there's an image, we should ideally include it in context for the first message or when it changes.
  // For simplicity here, we'll send the text. 
  return await chat.sendMessage({ message });
};
