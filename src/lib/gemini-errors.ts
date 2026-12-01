export function getGeminiApiKey(): string | undefined {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    process.env.GOOGLE_GEMINI_API_KEY,
  ];
  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (trimmed) return trimmed;
  }
  return undefined;
}

export function getGeminiModelId(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-3-flash-preview";
}

type ErrorLike = {
  statusCode?: number;
  message?: string;
  responseBody?: string;
  code?: string;
  cause?: unknown;
  lastError?: unknown;
  data?: {
    error?: {
      code?: number;
      status?: string;
      message?: string;
    };
  };
};

function unwrapError(error: unknown): ErrorLike {
  if (!error || typeof error !== "object") {
    return { message: String(error ?? "") };
  }
  const err = error as ErrorLike;
  if (err.lastError && typeof err.lastError === "object") {
    return unwrapError(err.lastError);
  }
  return err;
}

function collectErrorText(err: ErrorLike): string {
  const parts = [
    err.message,
    err.responseBody,
    err.code,
    err.data?.error?.status,
    err.data?.error?.message,
  ];
  if (err.cause && typeof err.cause === "object") {
    const cause = err.cause as ErrorLike;
    parts.push(cause.message, cause.code);
  }
  return parts.filter(Boolean).join(" ");
}

export function formatGeminiError(error: unknown): string {
  const err = unwrapError(error);
  const status = err.statusCode ?? err.data?.error?.code;
  const text = collectErrorText(err);

  if (
    status === 401 ||
    /UNAUTHENTICATED|API key not valid|API_KEY_INVALID|ACCESS_TOKEN_TYPE_UNSUPPORTED/i.test(text)
  ) {
    return "Gemini API key is invalid or unauthorized (401). Please configure a valid Google AI Studio GEMINI_API_KEY (starting with AIza...) in your server environment.";
  }

  if (status === 403 || /PERMISSION_DENIED/i.test(text)) {
    return "Gemini API permission denied (403). Verify that the Generative Language API is enabled and your API key has access.";
  }

  if (status === 404 || /NOT_FOUND|is not found for API version/i.test(text)) {
    return "The configured Gemini model was not found or is unavailable (404). Verify the model name.";
  }

  if (status === 429 || /RESOURCE_EXHAUSTED|rate limit|quota/i.test(text)) {
    return "Gemini API rate limit or quota exceeded (429). Please wait a moment or check your API billing/quota.";
  }

  if (status === 503 || /UNAVAILABLE|high demand|overloaded/i.test(text)) {
    return "The Gemini model is temporarily busy (503). Please try again in a moment.";
  }

  if (status === 400 || /INVALID_ARGUMENT|malformed|invalid request/i.test(text)) {
    return "The request was rejected by Gemini as malformed (400). Please try rephrasing or starting a new conversation.";
  }

  if (
    /ENOTFOUND|ECONNREFUSED|ETIMEDOUT|ECONNRESET|EAI_AGAIN|fetch failed|Cannot connect to API|network/i.test(
      text,
    )
  ) {
    return "Unable to reach the Gemini API due to a network error. Please check connectivity and try again.";
  }

  return "Gemini AI encountered an unexpected server error while generating a response. Please try again.";
}
