const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

export interface GenerateResponse {
  success: boolean;
  answer: string;
  sessionId: string;
  citations: unknown[];
}

export async function askBedrock(
  question: string,
  sessionId?: string
): Promise<GenerateResponse> {
  const res = await fetch(`${BASE_URL}/api/rag/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, sessionId }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? `HTTP ${res.status}`);
  }

  return res.json();
}
