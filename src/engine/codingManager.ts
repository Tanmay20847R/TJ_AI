import {
  addCodingMessage,
  getCodingConversation,
} from "./codingConversationManager";

import { CODING_SYSTEM_PROMPT } from "./codingPrompt";

const TJ_BACKEND_URL =
  "https://tj-ai-backend.dalvit587.workers.dev";

const REQUEST_TIMEOUT = 60000;
const MAX_RETRIES = 2;

function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function sendToTJCode(
  userMessage: string
): Promise<string> {
  const message = userMessage.trim();

  if (!message) {
    throw new Error("Coding request cannot be empty.");
  }

  addCodingMessage("user", message);

  const messages = [
    {
      role: "system",
      content: CODING_SYSTEM_PROMPT,
    },
    ...getCodingConversation(),
  ];

  let lastError: Error = new Error("TJ Code request failed.");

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
        body: JSON.stringify({ messages }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      const rawResponse = await response.text();

      let data: any;

      try {
        data = JSON.parse(rawResponse);
      } catch {
        throw new Error(
          "TJ Code backend returned an invalid response."
        );
      }

      if (!response.ok) {
        const serverError =
          typeof data.error === "string"
            ? data.error
            : `Backend error (${response.status}).`;

        const error = new Error(serverError);

        if (
          response.status < 500 &&
          response.status !== 429
        ) {
          throw Object.assign(error, { retryable: false });
        }

        throw error;
      }

      if (
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        throw new Error(
          "TJ Code received an empty or invalid AI response."
        );
      }

      const reply = data.reply.trim();

      addCodingMessage("assistant", reply);

      return reply;

    } catch (error) {
      clearTimeout(timeout);

      if (error instanceof Error) {
        lastError =
          error.name === "AbortError"
            ? new Error("TJ Code request timed out. Please try again.")
            : error;
      } else {
        lastError = new Error("Unknown TJ Code backend error.");
      }

      console.error(
        `TJ Code attempt ${attempt + 1} failed:`,
        lastError
      );

      const retryable =
        !(error instanceof Error) ||
        (error as Error & { retryable?: boolean }).retryable !== false;

      if (!retryable || attempt >= MAX_RETRIES) {
        break;
      }

      await wait(1000 * (attempt + 1));
    }
  }

  throw lastError;
}