
import { GoogleGenAI, Modality } from "@google/genai";

interface ImageData {
  data: string;
  mimeType: string;
}

export const generateInteriorDesign = async (
  roomImage: ImageData,
  furnitureImage: ImageData,
  userPrompt: string
): Promise<string | null> => {
  try {
    const API_KEY = process.env.API_KEY;
    if (!API_KEY) {
      throw new Error("API_KEY environment variable is not set");
    }

    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const model = 'gemini-2.5-flash-image';
    
    const roomImagePart = {
      inlineData: {
        data: roomImage.data,
        mimeType: roomImage.mimeType,
      },
    };

    const furnitureImagePart = {
      inlineData: {
        data: furnitureImage.data,
        mimeType: furnitureImage.mimeType,
      },
    };

    const textPart = {
      text: `Você é um designer de interiores especialista. Sua tarefa é editar a primeira imagem, que é um ambiente, para incluir o objeto da segunda imagem, que é um móvel. Coloque o móvel no ambiente de acordo com as seguintes instruções do usuário: "${userPrompt}". A imagem final deve ser uma foto realista do ambiente com o novo móvel perfeitamente integrado. Não inclua nenhum texto ou logotipo na imagem final.`,
    };

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [roomImagePart, furnitureImagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });
    
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    
    return null;

  } catch (error) {
    console.error("Error generating content with Gemini:", error);
    throw error;
  }
};