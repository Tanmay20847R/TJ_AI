export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  role: MessageRole;
  content: string;
}

let conversation: ChatMessage[] = [];

export function addMessage(
  role: MessageRole,
  content: string
) {
  conversation.push({
    role,
    content,
  });
}

export function getConversation(): ChatMessage[] {
  return [...conversation];
}

export function clearConversation() {
  conversation = [];
}

export function getMessageCount(): number {
  return conversation.length;
}