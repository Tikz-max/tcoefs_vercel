import { asText, llmsFull } from "@/lib/content/ai-guide";

export const revalidate = 3600;

export const GET = async () => asText(await llmsFull());
