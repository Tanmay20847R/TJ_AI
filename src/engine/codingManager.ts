import { addMessage, getConversation } from "./conversationManager";
import { CODING_SYSTEM_PROMPT } from "./codingPrompt";

const TJ_BACKEND_URL =
  "https://tj-ai-backend.dalvit587.workers.dev";

export async function sendToTJCode(
  userMessage: string
): Promise<string> {
  const message = userMessage.trim();

  if (!message) {
    throw new Error("Coding request cannot be empty.");
  }

  addMessage("user", message);

  try {
    const messages = [
      {
        role: "system",
        content: CODING_SYSTEM_PROMPT,
      },
      ...getConversation().map((item) => ({
        role: item.role,
        content: item.content,
      })),
    ];

    const response = await fetch(TJ_BACKEND_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "TJ Code request failed.");
    }

    const reply = data.reply?.trim();

    if (!reply) {
      throw new Error("TJ Code returned an empty response.");
    }

    addMessage("assistant", reply);
    return reply;
  } catch (error) {
    console.error("TJ Code error:", error);
    throw error;
  }
}
