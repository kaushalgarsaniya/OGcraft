import type { AIGenerateRequest, AIGenerateResponse } from "@/types/og";

export interface OGImageAIProvider {
  readonly id: string;
  isConfigured(): boolean;
  generateDesign(input: AIGenerateRequest): Promise<AIGenerateResponse>;
}
