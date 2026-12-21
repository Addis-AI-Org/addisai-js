import { describe, expect, it, vi } from "vitest";
import AddisAI, { VOICE_MODELS, type VoiceModel } from "../src/index.js";

interface Call { path: string; query: URLSearchParams; body: any }

function clientWith(respond: (call: Call) => Response) {
  const calls: Call[] = [];
  const fetch = vi.fn(async (url: any, init: any) => {
    const parsed = new URL(String(url));
    const call = { path: parsed.pathname, query: parsed.searchParams, body: init?.body ? JSON.parse(init.body) : undefined };
    calls.push(call);
    return respond(call);
  });
  return { addis: new AddisAI({ apiKey: "secret", fetch, maxRetries: 0 }), calls };
}

const TURBO = "addis-voice-2.5-turbo";
const clip = (model?: string) => Response.json({ data: { id: "clip_1", language: "am", voice_id: "am-hamen", ...(model ? { model } : {}) } });

describe("voice model (Addis Voice 2.5 Turbo)", () => {
  it("exports the known models, default first", () => {
    expect(VOICE_MODELS).toEqual(["addis-voice-2", TURBO]);
  });

  it("omits model when not set, so existing requests are unchanged", async () => {
    const { addis, calls } = clientWith((call) => (call.path.endsWith("/estimate") ? Response.json({ data: {} }) : call.path.endsWith("/voices") ? Response.json({ data: [] }) : clip()));
    const generated = await addis.voice.generate({ voiceId: "am-hamen", text: "ሰላም", language: "am" });
    await addis.voice.estimate({ voiceId: "am-hamen", text: "ሰላም", language: "am" });
    await addis.voices.list({ language: "am" });
    expect("model" in calls[0]!.body).toBe(false);
    expect("model" in calls[1]!.body).toBe(false);
    expect(calls[2]!.query.has("model")).toBe(false);
    expect(generated.model).toBeUndefined();
  });

  it.each(["addis-voice-2", TURBO] as VoiceModel[])("sends model %s on generate, convert and estimate", async (model) => {
    const { addis, calls } = clientWith((call) => (call.path.endsWith("/estimate") ? Response.json({ data: { price_per_audio_minute: model === TURBO ? 6 : 5 } }) : clip(model)));
    const generated = await addis.voice.generate({ voiceId: "am-hamen", text: "ሰላም", language: "am", model });
    const converted = await addis.textToSpeech.convert("am-hamen", { text: "ሰላም", language: "am", model });
    const estimate = await addis.voice.estimate({ voiceId: "am-hamen", text: "ሰላም", language: "am", model });
    expect(calls.map((c) => c.path)).toEqual(["/api/v1/voice/generations", "/api/v1/voice/generations", "/api/v1/voice/estimate"]);
    for (const call of calls) expect(call.body.model).toBe(model);
    expect(generated.model).toBe(model);
    expect(converted.model).toBe(model);
    expect(estimate.pricePerAudioMinute).toBe(model === TURBO ? 6 : 5);
  });

  it("reports addis-voice-2 when a turbo request was served by it", async () => {
    const { addis } = clientWith(() => clip("addis-voice-2"));
    const generated = await addis.voice.generate({ voiceId: "am-hamen", text: "ሰላም", language: "am", model: TURBO });
    expect(generated.model).toBe("addis-voice-2");
  });

  it("filters the catalog with voices.list({ model })", async () => {
    const { addis, calls } = clientWith(() => Response.json({ data: [{ id: "am-hamen", language: "am" }] }));
    const voices = await addis.voices.list({ model: TURBO });
    expect(calls[0]!.path).toBe("/api/v1/voice/voices");
    expect(calls[0]!.query.get("model")).toBe(TURBO);
    expect(voices.map((v) => v.id)).toEqual(["am-hamen"]);
  });

  it("passes a future model ID through and leaves validation to the API", async () => {
    const { addis, calls } = clientWith(() => Response.json({ error: { code: "INVALID_REQUEST", message: "unknown model" } }, { status: 422 }));
    await expect(addis.voice.generate({ voiceId: "am-hamen", text: "ሰላም", language: "am", model: "addis-voice-3" })).rejects.toMatchObject({ status: 422 });
    await expect(addis.voice.generate({ voiceId: "om-bikila", text: "Akkam", language: "om", model: TURBO })).rejects.toMatchObject({ status: 422 });
    expect(calls.map((c) => c.body.model)).toEqual(["addis-voice-3", TURBO]);
  });
});
