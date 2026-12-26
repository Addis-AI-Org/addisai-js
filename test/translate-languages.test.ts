import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import AddisAI, { type TranslateLanguage } from "../src/index.js";

const LANGUAGES: readonly TranslateLanguage[] = ["am", "om", "ti", "sw", "ha", "sid", "wal", "en"];
const PAIRS = LANGUAGES.flatMap((from) => LANGUAGES.filter((to) => to !== from).map((to) => [from, to] as const));

describe("translation languages", () => {
  it("covers all 56 directions", () => expect(PAIRS).toHaveLength(56));

  it.each(PAIRS)("sends %s -> %s unchanged and maps the answer", async (from, to) => {
    const fetch = vi.fn(async (_url: unknown, _init: { body: string }) =>
      Response.json({ status: "success", data: { translation: "x", source_language: from, target_language: to, quality: "high" } }),
    );
    const addis = new AddisAI({ apiKey: "sk_test_123", fetch: fetch as any });
    const out = await addis.translate.create({ text: "Hello", from, to });
    expect(String(fetch.mock.calls[0]![0])).toContain("/api/v1/translate");
    expect(JSON.parse(fetch.mock.calls[0]![1].body)).toEqual({ text: "Hello", source_language: from, target_language: to });
    expect(out).toMatchObject({ text: "x", sourceLanguage: from, targetLanguage: to, quality: "high" });
  });

  it("README names every translation language", () => {
    expect(readFileSync(new URL("../README.md", import.meta.url), "utf8")).toContain(`\`${LANGUAGES.join(" | ")}\``);
  });
});
