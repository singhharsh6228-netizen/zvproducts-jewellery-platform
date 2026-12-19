export type GeminiMessage = { role: "user" | "model"; text: string };

export type GeminiResult =
  | { ok: true; text: string; model: string }
  | { ok: false; error: string; code: "no_key" | "http" | "network" | "empty" };

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

/**
 * Server-side Google Gemini call. The API key only ever lives in the backend
 * environment (GEMINI_API_KEY) and is sent straight to Google's endpoint.
 */
export async function askGemini(
  system: string,
  messages: GeminiMessage[],
): Promise<GeminiResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      code: "no_key",
      error:
        "GEMINI_API_KEY is not configured on this server, so the Google Gemini model cannot be reached.",
    };
  }

  const models = [DEFAULT_MODEL, "gemini-2.5-flash", "gemini-2.0-flash"].filter(
    (m, i, arr) => arr.indexOf(m) === i,
  );

  let lastError = "Unknown error";

  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: messages.map((m) => ({
              role: m.role,
              parts: [{ text: m.text }],
            })),
            generationConfig: {
              temperature: 0.55,
              topP: 0.95,
              maxOutputTokens: 900,
              thinkingConfig: { thinkingBudget: 0 },
            },
            safetySettings: [
              { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
              { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
              { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
              { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
            ],
          }),
        },
      );
      clearTimeout(timer);

      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        lastError = `Gemini responded ${res.status}: ${detail.slice(0, 240)}`;
        if (res.status === 404 || res.status === 400) continue;
        continue;
      }

      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
        promptFeedback?: { blockReason?: string };
      };
      const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
      if (!text) {
        lastError = data.promptFeedback?.blockReason
          ? `Blocked by Gemini: ${data.promptFeedback.blockReason}`
          : "Gemini returned an empty answer.";
        continue;
      }
      return { ok: true, text, model };
    } catch (err) {
      clearTimeout(timer);
      lastError =
        err instanceof Error
          ? err.name === "AbortError"
            ? "Gemini request timed out after 30s."
            : `Network error reaching Gemini: ${err.message}`
          : "Network error reaching Gemini.";
    }
  }

  return { ok: false, code: "network", error: lastError };
}
