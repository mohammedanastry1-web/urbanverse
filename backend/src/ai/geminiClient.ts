import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env";
import { logger } from "../config/logger";

let client: GoogleGenerativeAI | undefined;

function getClient(): GoogleGenerativeAI {
  if (!env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  if (!client) client = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  return client;
}

/**
 * Sends a single-turn prompt to Gemini and returns plain text.
 * Wrapped with a try/catch so AI outages never take down the simulation loop.
 */
export async function generateText(prompt: string, systemInstruction?: string): Promise<string> {
  try {
    const model = getClient().getGenerativeModel({
      model: env.GEMINI_MODEL,
      ...(systemInstruction ? { systemInstruction } : {}),
    });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err) {
    logger.error("Gemini generateText failed", { error: (err as Error).message });
    return "AI insight temporarily unavailable.";
  }
}

/**
 * Multi-turn chat — used by the "City Copilot" assistant.
 */
export async function chatWithHistory(
  history: { role: "user" | "model"; content: string }[],
  message: string,
  systemInstruction?: string
): Promise<string> {
  try {
    const model = getClient().getGenerativeModel({
      model: env.GEMINI_MODEL,
      ...(systemInstruction ? { systemInstruction } : {}),
    });
    const chat = model.startChat({
      history: history.map((h) => ({ role: h.role, parts: [{ text: h.content }] })),
    });
    const result = await chat.sendMessage(message);
    return result.response.text();
  } catch (err) {
    logger.error("Gemini chat failed", { error: (err as Error).message });
    return "The City Copilot is temporarily unavailable. Please try again shortly.";
  }
}
