import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage, BaseMessage, AIMessage } from "@langchain/core/messages";
import { SYSTEM_PROMPT } from "@/app/lib/prompts";

const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  apiKey: process.env.GOOGLE_API_KEY,
  temperature: 0.7,
  maxOutputTokens: 1024,
});

export async function POST(request: Request) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return Response.json({ error: "Messages array is required" }, { status: 400 });
    }

    const langchainMessages: BaseMessage[] = [
      new SystemMessage(SYSTEM_PROMPT),
      ...messages.map((msg: { role: string; content: string }) => {
        if (msg.role === "user") {
          return new HumanMessage(msg.content);
        } else {
          return new AIMessage(msg.content);
        }
      }),
    ];

    const response = await model.invoke(langchainMessages);

    return Response.json({
      content: response.content,
      role: "assistant",
    });
  } catch (error: any) {
    console.error("Chat API error:", error);

    if (error.status === 429) {
      return Response.json(
        { error: "Service is temporarily busy. Please try again in a moment." },
        { status: 429 }
      );
    }

    return Response.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
