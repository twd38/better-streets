import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || "");

interface GenerateImageParams {
  imageBase64: string;
  mimeType: string;
  prompt: string;
}

interface GenerateImageResult {
  success: boolean;
  imageBase64?: string;
  mimeType?: string;
  error?: string;
}

/**
 * Generates a reimagined street image using Gemini's image generation capabilities.
 * Sends a single image with the mask overlay drawn on it.
 */
export async function generateReimaginedImage(
  params: GenerateImageParams
): Promise<GenerateImageResult> {
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-3-pro-image-preview",
    });

    // Send prompt and single image with mask overlay
    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            { text: params.prompt },
            {
              inlineData: {
                mimeType: params.mimeType,
                data: params.imageBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        // @ts-expect-error - Gemini API supports these but types may not be updated
        responseModalities: ["TEXT", "IMAGE"],
      },
    });

    const response = result.response;
    const parts = response.candidates?.[0]?.content?.parts || [];

    // Find the image part in the response
    for (const part of parts) {
      if ("inlineData" in part && part.inlineData) {
        return {
          success: true,
          imageBase64: part.inlineData.data,
          mimeType: part.inlineData.mimeType,
        };
      }
    }

    // No image in response
    return {
      success: false,
      error:
        "No image was generated. Please try again with a different prompt.",
    };
  } catch (error) {
    console.error("Gemini API error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to generate image",
    };
  }
}
