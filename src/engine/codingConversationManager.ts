export type CodingMessageRole = "user" | "assistant";

export interface CodingMessage {
  role: CodingMessageRole;
  content: string;
}

let codingConversation: CodingMessage[] = [];

export function addCodingMessage(
  role: CodingMessageRole,
  content: string
): void {
  codingConversation.push({ role, content });
}

export function getCodingConversation(): CodingMessage[] {
  return [...codingConversation];
}

export function clearCodingConversation(): void {
  codingConversation = [];
}

export function getCodingMessageCount(): number {
  return codingConversation.length;
}
