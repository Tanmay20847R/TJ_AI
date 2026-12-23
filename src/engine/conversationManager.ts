export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  role: MessageRole;
  content: string;
}

const MAX_MESSAGES = 30;
const STORAGE_KEY = "tj_ai_conversation";

function loadConversation(): ChatMessage[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (message): message is ChatMessage =>
        message &&
        (message.role === "user" ||
          message.role === "assistant") &&
        typeof message.content === "string"
    ).slice(-MAX_MESSAGES);

  } catch {
    return [];
  }
}

let conversation: ChatMessage[] = loadConversation();

function saveConversation() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(conversation)
    );
  } catch (error) {
    console.error("TJ conversation save failed:", error);
  }
}

export function addMessage(
  role: MessageRole,
  content: string
) {
  conversation.push({
    role,
    content,
  });

  if (conversation.length > MAX_MESSAGES) {
    conversation = conversation.slice(-MAX_MESSAGES);
  }

  saveConversation();
}

export function getConversation(): ChatMessage[] {
  return [...conversation];
}

export function clearConversation() {
  conversation = [];
  saveConversation();
}

export function getMessageCount(): number {
  return conversation.length;
}