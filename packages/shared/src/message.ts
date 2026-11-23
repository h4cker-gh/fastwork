// Made by Hexo
import { z } from "zod";

export const sendMessageSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "A mensagem não pode estar vazia.")
    .max(5000, "A mensagem deve ter no máximo 5000 caracteres."),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;

export type MessageItem = {
  id: string;
  body: string;
  createdAt: string;
  sender: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
};

export type ContractThread = {
  id: string;
  messages: MessageItem[];
  projectTitle: string;
};

export type InboxItem = {
  id: string;
  projectTitle: string;
  status: string;
  lastMessage: {
    body: string;
    createdAt: string;
    senderName: string;
  };
  partner: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
};
