/**
 * Parses a model completion that is expected to be a JSON object. Providers
 * request JSON mode, but models still intermittently wrap the payload in a
 * markdown fence or add prose around it, so tolerate those shapes before
 * giving up. Throws when no JSON object can be recovered.
 */
export function parseModelJson(content: string): unknown {
  const trimmed = content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "");

  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start === -1 || end <= start) {
      throw new Error("Model output contains no JSON object.");
    }
    return JSON.parse(trimmed.slice(start, end + 1)) as unknown;
  }
}
