import { expect, it, vi } from "vitest";
import AddisAI, { connectScribe, toSrt, type ScribeSession, type ScribeSocket } from "../src/index.js";

const raw = { text: "ሰላም😀", request_id: "stable", seconds: 1, compute_ms: 5, backend: "standard", chunk: "1120ms", mode: "offline", model: "addis-scribe-streaming", usage: { record_id: "ledger", characters: 6, price_per_1000_characters: 3.5, credits_used: .021, credits_remaining: 9.979, currency: "ETB", settled: true } };
const ticket: ScribeSession = { token: "ephemeral", requestId: "stable", expiresAt: 9999999999, websocketUrl: "wss://api.addisassistant.com/api/v1/scribe/stream", backend: "standard", chunk: "320ms", maxAudioSeconds: 180 };
function client(fetch: typeof globalThis.fetch) { return new AddisAI({ apiKey: "test-secret", fetch }); }
function ndjson(events: unknown[]): Response {
  const bytes = new TextEncoder().encode(events.map(e => JSON.stringify(e)).join("\n")); let i = 0;
  return new Response(new ReadableStream({ pull(c) { if (i < bytes.length) c.enqueue(bytes.slice(i, ++i)); else c.close(); } }), { headers: { "Content-Type": "application/x-ndjson" } });
}
it("sends Scribe multipart and stable request ID, maps timing and settled usage", async () => {
  const addis = client(async (url, init) => {
    expect(new URL(String(url)).pathname).toBe("/api/v1/scribe/transcribe");
    expect(new URL(String(url)).searchParams.get("request_id")).toBe("stable");
    expect(new URL(String(url)).searchParams.get("stream")).toBe("false");
    expect(new Headers(init?.headers).get("x-api-key")).toBe("test-secret");
    expect(new Headers(init?.headers).has("content-type")).toBe(false);
    expect((init?.body as FormData).get("audio")).toBeInstanceOf(Blob);
    return Response.json({ data: raw });
  });
  const result = await addis.scribe.transcribe({ audio: new Uint8Array([1, 2]), requestId: "stable" });
  expect(result.text).toBe(raw.text); expect(result.computeMs).toBe(5); expect(result.usage.creditsUsed).toBe(.021);
});
it("never automatically retries a paid upload or ticket issuance", async () => {
  let calls = 0; const addis = client(async () => { calls++; return Response.json({ error: { code: "BILLING_PENDING", message: "recover" } }, { status: 503 }); });
  await expect(addis.scribe.transcribe({ audio: new Uint8Array([1, 2]), requestId: "stable" }, { maxRetries: 3 })).rejects.toThrow("recover");
  await expect(addis.scribe.createSession({ requestId: "stable" }, { maxRetries: 3 })).rejects.toThrow("recover");
  expect(calls).toBe(2);
});
it("parses split UTF-8 partials and a completion without a trailing newline", async () => {
  const stream = await client(async () => ndjson([{ type: "transcript.partial", text: "ሰላ", request_id: "stable" }, { type: "transcript.completed", data: raw }])).scribe.stream({ audio: new Uint8Array([1, 2]), requestId: "stable" });
  const events = []; for await (const event of stream) events.push(event);
  expect(events.map(e => e.type)).toEqual(["transcript.partial", "transcript.completed"]);
  expect(stream.requestId).toBe("stable"); expect(stream.completion?.usage.characters).toBe(6);
});
it("handles already paid JSON replay through the streaming interface", async () => {
  const stream = await client(async () => Response.json({ data: { ...raw, idempotent_replay: true } })).scribe.stream({ audio: new Uint8Array([1, 2]), requestId: "stable" });
  expect((await stream.read()).idempotentReplay).toBe(true);
});
it("rejects truncated and unsettled completions and preserves stream error codes", async () => {
  for (const events of [[{ type: "transcript.partial", text: "ሰላ", request_id: "stable" }], [{ type: "transcript.completed", data: { ...raw, usage: { settled: false } } }]]) {
    const stream = await client(async () => ndjson(events)).scribe.stream({ audio: new Uint8Array([1, 2]) });
    await expect(stream.read()).rejects.toThrow(/billing/);
  }
  const stream = await client(async () => ndjson([{ type: "error", status: 429, error: { code: "BUSY", message: "busy" } }])).scribe.stream({ audio: new Uint8Array([1, 2]) });
  await expect(stream.read()).rejects.toMatchObject({ status: 429, code: "BUSY" });
});
it("validates inputs before HTTP and recovers a result without uploading audio", async () => {
  let calls = 0; const addis = client(async url => { calls++; expect(String(url)).toContain("/requests/stable"); return Response.json({ data: { ...raw, idempotent_replay: true } }); });
  await expect(addis.scribe.createSession({ requestId: "bad/id" })).rejects.toThrow(/requestId/);
  await expect(addis.scribe.transcribe({ audio: new Uint8Array() })).rejects.toThrow(/95 MiB/);
  expect(calls).toBe(0); expect((await addis.scribe.recover("stable")).idempotentReplay).toBe(true); expect(calls).toBe(1);
});
it("maps capabilities, usage and default microphone session parameters", async () => {
  const addis = client(async (url, init) => {
    if (String(url).endsWith("/sessions")) { expect(JSON.parse(String(init?.body))).toEqual({ backend: "turbo", chunk: "320ms", request_id: "stable" }); return Response.json({ data: { ...ticket, websocket_url: ticket.websocketUrl, request_id: "stable" } }); }
    if (String(url).endsWith("/usage")) return Response.json({ data: { balance: 10, currency: "ETB", pricing: { unit: "character", price_per_1000_characters: 3.5 } } });
    return Response.json({ data: { language: "am", max_audio_seconds: 180 } });
  });
  expect((await addis.scribe.capabilities()).language).toBe("am");
  expect((await addis.scribe.usage()).pricing.pricePer1000Characters).toBe(3.5);
  expect((await addis.scribe.createSession({ requestId: "stable" })).requestId).toBe("stable");
});
class Socket implements ScribeSocket {
  handlers: Record<string, Array<(e: any) => void>> = {}; sent: Array<string | Uint8Array> = []; bufferedAmount = 0; closed = false;
  constructor(private replay = false) { queueMicrotask(() => this.emit("open", {})); }
  addEventListener(type: string, cb: (e: any) => void) { (this.handlers[type] ??= []).push(cb); }
  emit(type: string, event: any) { for (const cb of this.handlers[type] ?? []) cb(event); }
  event(data: unknown) { this.emit("message", { data: JSON.stringify(data) }); }
  send(data: string | Uint8Array) {
    this.sent.push(data); if (typeof data !== "string") { this.event({ type: "transcript.partial", text: "ሰላ", request_id: "stable" }); return; }
    const event = JSON.parse(data);
    if (event.type === "session.authenticate") this.event(this.replay ? { type: "transcript.completed", data: { ...raw, idempotent_replay: true } } : { type: "session.created", sample_rate: 16000, format: "pcm_s16le", request_id: "stable" });
    if (event.type === "audio.finish") this.event({ type: "transcript.completed", data: raw });
  }
  close() { this.closed = true; this.emit("close", {}); }
}
it("uses a first-frame ticket, sends PCM as binary, finishes and exposes settled metadata", async () => {
  const socket = new Socket(); const live = await connectScribe(ticket, { webSocketFactory: url => { expect(url).not.toContain("ephemeral"); return socket; } });
  live.sendAudio(new Uint8Array(6400)); live.finish();
  const events = []; for await (const event of live) events.push(event.type);
  expect(events).toEqual(["session.created", "transcript.partial", "transcript.completed"]);
  expect(JSON.parse(socket.sent[0] as string)).toEqual({ type: "session.authenticate", token: "ephemeral" });
  expect(socket.sent[1]).toBeInstanceOf(Uint8Array); expect(live.completion?.usage.settled).toBe(true); live.close();
});
it("accepts completed microphone replay without requiring session.created or sending audio", async () => {
  const socket = new Socket(true); const live = await connectScribe(ticket, { webSocketFactory: () => socket });
  expect(live.completion?.idempotentReplay).toBe(true); expect(socket.sent).toHaveLength(1);
  await expect((async () => { for await (const event of live) expect(event.type).toBe("transcript.completed"); })()).resolves.toBeUndefined(); live.close();
});
it("rejects socket URL credentials, invalid PCM and slow audio sending", async () => {
  await expect(connectScribe({ ...ticket, websocketUrl: ticket.websocketUrl + "?token=secret" })).rejects.toThrow(/without credentials/);
  const socket = new Socket(); const live = await connectScribe(ticket, { webSocketFactory: () => socket });
  expect(() => live.sendAudio(new Uint8Array(3))).toThrow(/PCM16/);
  socket.bufferedAmount = 300000; expect(() => live.sendAudio(new Uint8Array(6400))).toThrow(/keep up/); live.close();
});
it("reports interrupted sockets rather than successful completion", async () => {
  const socket = new Socket(); const live = await connectScribe(ticket, { webSocketFactory: () => socket }); socket.close();
  await expect((async () => { for await (const _event of live) {} })()).rejects.toThrow(/billing confirmation/);
});
it("polls a long upload until the result is ready", async () => {
  vi.useFakeTimers();
  const calls: string[] = [];
  const addis = client(async (url, init) => {
    calls.push(`${init?.method ?? "GET"} ${new URL(String(url)).pathname}`);
    if (init?.method === "POST") return Response.json({ data: { request_id: "stable", status: "processing", poll_url: "/api/v1/scribe/requests/stable" } }, { status: 202 });
    if (calls.length < 3) return Response.json({ error: { code: "IN_PROGRESS", message: "Transcription is still processing." } }, { status: 409 });
    return Response.json({ data: { ...raw, idempotent_replay: true } });
  });
  const pending = addis.scribe.transcribe({ audio: new Uint8Array([1, 2]), requestId: "stable" });
  await vi.advanceTimersByTimeAsync(11_000);
  expect((await pending).text).toBe(raw.text);
  expect(calls).toEqual(["POST /api/v1/scribe/transcribe", "GET /api/v1/scribe/requests/stable", "GET /api/v1/scribe/requests/stable"]);
  vi.useRealTimers();
});

const said = (text: string, start: number, speaker: number | null) => ({ text, start, end: start + 0.5, speaker });
it("asks for live speaker labels only when set, as a JSON boolean, and only on turbo", async () => {
  const bodies: any[] = [];
  const addis = new AddisAI({ apiKey: "sk_test", fetch: (async (_url: any, init: any) => { bodies.push(JSON.parse(init.body)); return Response.json({ data: { token: "t", request_id: "stable" } }, { status: 201 }); }) as any });
  await addis.scribe.createSession({ requestId: "stable", language: "fr", speakers: true });
  await addis.scribe.createSession({ requestId: "stable", speakers: false });
  expect(bodies).toEqual([
    { backend: "turbo", chunk: "320ms", request_id: "stable", language: "fr", speakers: true },
    { backend: "turbo", chunk: "320ms", request_id: "stable" },
  ]);
  await expect(addis.scribe.createSession({ backend: "standard", speakers: true })).rejects.toThrow(/turbo/);
  expect(bodies).toHaveLength(2);
});
it("yields labelled live segments and captions the labelled completion", async () => {
  const socket = new Socket(); const live = await connectScribe(ticket, { webSocketFactory: () => socket });
  const words = [said("ሰላም", 0.3, 1), said("እንዴት", 1.6, 2)];
  socket.event({ type: "transcript.partial", text: "ሰላም እንዴት", request_id: "stable", uncommitted: "እንዴት" });
  socket.event({ type: "transcript.segment", request_id: "stable", words, segments: words, speakers: 2, uncommitted: "" });
  socket.event({ type: "transcript.completed", data: { ...raw, words, segments: words, speakers: 2 } });
  const events: any[] = []; for await (const event of live) events.push(event);
  expect(events.map(event => event.type)).toEqual(["session.created", "transcript.partial", "transcript.segment", "transcript.completed"]);
  expect(events[1].uncommitted).toBe("እንዴት");
  expect(events[2]).toEqual({ type: "transcript.segment", requestId: "stable", words, segments: words, speakers: 2, uncommitted: "" });
  expect(live.completion?.speakers).toBe(2); expect(toSrt(live.completion!)).toContain("Speaker 2: እንዴት"); live.close();
});
it("still rejects a malformed labelled segment", async () => {
  const socket = new Socket(); const live = await connectScribe(ticket, { webSocketFactory: () => socket });
  socket.event({ type: "transcript.segment", request_id: "stable", words: "no" });
  await expect((async () => { for await (const _event of live) {} })()).rejects.toThrow(/Invalid Scribe event/);
});
