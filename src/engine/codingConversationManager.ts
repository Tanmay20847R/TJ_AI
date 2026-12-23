export type CodingMessageRole = "user" | "assistant";

export interface CodingMessage {
  role: CodingMessageRole;
  content: string;
}

let codingConversation: CodingMessage[] = [];

export function addCodingMessage(
  role: CodingMessageRole,
  content: string
) {
  codingConversation.push({
    role,
    content,
  });
}

export function getCodingConversation(): CodingMessage[] {
  return [...codingConversation];
}

export function clearCodingConversation() {
  codingConversation = [];
}

export function getCodingMessageCount(): number {
  return codingConversation.length;
}
