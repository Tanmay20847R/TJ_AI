import {
  addMessage,
  getConversation,
} from "./conversationManager";

import { buildPrompt } from "./promptManager";

const TJ_BACKEND_URL =
  "https://tj-ai-backend.dalvit587.workers.dev";

export async function sendToTJ(
  userMessage: string
): Promise<string> {
  const message = userMessage.trim();

  if (!message) {
    throw new Error("Message cannot be empty.");
  }

  addMessage("user", message);

  try {
    const response = await fetch(TJ_BACKEND_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: buildPrompt(getConversation()),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "TJ backend request failed."
      );
    }

    const reply = data.reply?.trim();

    if (!reply) {
      throw new Error("TJ returned an empty response.");
    }

    addMessage("assistant", reply);

    return reply;

  } catch (error) {
    console.error("TJ backend error:", error);
    throw error;
  }
}