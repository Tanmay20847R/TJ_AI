import {
  addMessage,
  getConversation,
} from "./conversationManager";

import { buildPrompt } from "./promptManager";

const TJ_BACKEND_URL =
  "https://tj-ai-backend.dalvit587.workers.dev";

const REQUEST_TIMEOUT = 120000;
const MAX_RETRIES = 2;

function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function sendToTJ(
  userMessage: string
): Promise<string> {
  const message = userMessage.trim();

  if (!message) {
    throw new Error("Message cannot be empty.");
  }

  addMessage("user", message);

  let lastError: Error = new Error("TJ request failed.");

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT
    );

    try {
      const response = await fetch(TJ_BACKEND_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: buildPrompt(getConversation()),
        }),
        signal: controller.signal,
      });

      const rawResponse = await response.text();

      console.log("TJ Backend HTTP Status:", response.status);
      console.log("TJ Backend Content-Type:",
        response.headers.get("content-type"));
      console.log("TJ Backend Raw Response:", rawResponse);

      let data: any;

      try {
        data = JSON.parse(rawResponse);
      } catch {
        throw new Error(
          `Backend returned non-JSON data (HTTP ${response.status}): ${rawResponse.slice(0, 800)}`
        );
      }

      if (!response.ok) {
        throw new Error(
          `Backend error (${response.status}): ${
            typeof data.error === "string"
              ? data.error
              : rawResponse.slice(0, 800)
          }`
        );
      }

      if (
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        throw new Error(
          `Unexpected backend response format. Received: ${rawResponse.slice(0, 800)}`
        );
      }

      const reply = data.reply.trim();

      addMessage("assistant", reply);

      return reply;

    } catch (error) {
      if (error instanceof Error) {
        lastError =
          error.name === "AbortError"
            ? new Error("TJ request timed out.")
            : error;
      } else {
        lastError = new Error("Unknown TJ backend error.");
      }

      console.error(
        `TJ attempt ${attempt + 1} failed:`,
        lastError
      );

      if (attempt < MAX_RETRIES) {
        await wait(1000 * (attempt + 1));
      }

    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError;
}