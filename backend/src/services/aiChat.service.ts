import { prisma } from "../config/database";
import { chatWithHistory } from "../ai/geminiClient";
import { metricsService } from "./metrics.service";
import { ApiError } from "../utils/ApiError";

const SYSTEM_INSTRUCTION =
  "You are 'City Copilot', an AI assistant embedded in UrbanVerse, a digital twin city simulator. " +
  "Answer questions about the city's traffic, pollution, electricity, water, population, weather and public " +
  "transport using the live metrics context provided. Be concise, data-grounded, and practical.";

export const aiChatService = {
  async getOrCreateConversation(userId: string, cityId: string | undefined, conversationId?: string) {
    if (conversationId) {
      const convo = await prisma.aiConversation.findUnique({
        where: { id: conversationId },
        include: { messages: { orderBy: { createdAt: "asc" } } },
      });
      if (!convo || convo.userId !== userId) throw ApiError.notFound("Conversation not found");
      return convo;
    }
    return prisma.aiConversation.create({
      data: { userId, cityId },
      include: { messages: true },
    });
  },

  async sendMessage(userId: string, message: string, cityId?: string, conversationId?: string) {
    const convo = await this.getOrCreateConversation(userId, cityId, conversationId);

    let contextPrefix = "";
    if (cityId) {
      const latest = await metricsService.latest(cityId);
      if (latest) {
        contextPrefix =
          `[Live city metrics] Traffic congestion: ${latest.trafficCongestionPct.toFixed(1)}%, ` +
          `AQI: ${latest.aqi}, Electricity load: ${latest.electricityLoadMw.toFixed(0)}MW/${latest.electricityCapacityMw.toFixed(0)}MW, ` +
          `Water reserve: ${latest.waterReserveLevelPct.toFixed(1)}%, Population: ${latest.population.toLocaleString()}.\n\n`;
      }
    }

    const history = convo.messages.map((m) => ({ role: m.role as "user" | "model", content: m.content }));

    const responseText = await chatWithHistory(history, contextPrefix + message, SYSTEM_INSTRUCTION);

    await prisma.aiMessage.createMany({
      data: [
        { conversationId: convo.id, role: "user", content: message },
        { conversationId: convo.id, role: "model", content: responseText },
      ],
    });

    return { conversationId: convo.id, reply: responseText };
  },
};
