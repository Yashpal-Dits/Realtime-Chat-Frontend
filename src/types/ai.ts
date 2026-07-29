export interface AiGeneratePayload {
  prompt: string;
  template?: string;
  count?: number;
}

export interface AiGenerateResult {
  text: string;
}

export interface AiQuota {
  used: number;
  limit: number;
  remaining: number;
  resetAt?: string;
}

export interface SmartReply {
  text: string;
}

export interface AiSummary {
  summary: string;
}

export interface TranslatePayload {
  targetLang: string;
}

export interface ModeratePayload {
  content: string;
}

export interface ModerateResult {
  flagged: boolean;
  categories?: string[];
  score?: number;
}
