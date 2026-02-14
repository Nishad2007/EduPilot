import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI with API key
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn('Warning: GEMINI_API_KEY is not set in environment variables');
}

export const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Get the Gemini model
export function getGeminiModel(modelName: string = 'gemini-2.0-flash-001') {
  if (!genAI) {
    throw new Error('Gemini AI is not initialized. Please check your GEMINI_API_KEY.');
  }
  return genAI.getGenerativeModel({ model: modelName });
}

// Helper function to generate content
export async function generateContent(prompt: string, modelName: string = 'gemini-2.0-flash-001') {
  try {
    const model = getGeminiModel(modelName);
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error generating content with Gemini:', error);
    throw error;
  }
}

// Helper function for chat conversations
export async function startChat(history: { role: string; parts: string }[] = []) {
  try {
    const model = getGeminiModel();
    const chat = model.startChat({
      history: history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.parts }],
      })),
      generationConfig: {
        maxOutputTokens: 1000,
      },
    });
    return chat;
  } catch (error) {
    console.error('Error starting chat with Gemini:', error);
    throw error;
  }
}
