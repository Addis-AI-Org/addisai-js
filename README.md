# addisai

The official [Addis AI](https://addisassistant.com) SDK for Node.js — voice (text‑to‑speech), chat/LLM with system prompts, personas and function calling, speech‑to‑text, and translation, for **Amharic (`am`)**, **Afaan Oromo (`om`)**, **Tigrinya (`ti`)**, **Swahili (`sw`)**, **Hausa (`ha`)**, **Sidama (`sid`)** and **Wolaytta (`wal`)**.

Designed to feel familiar if you've used other popular AI SDKs.

```bash
npm install addisai
```

Requires Node.js 18+ (also runs on Deno, Bun, Cloudflare Workers, and Vercel Edge).

## Quickstart

```ts
import AddisAI from "addisai";

const addis = new AddisAI({ apiKey: process.env.ADDIS_API_KEY });

// Text-to-speech
const clip = await addis.voice.generate({
  voiceId: "am-hamen",
  text: "ሰላም፣ እንኳን ወደ አዲስ ኤአይ በደህና መጡ።",
  language: "am",
});
await clip.toFile("welcome.mp3");

// Chat
const res = await addis.chat.completions.create({
  language: "am",
  messages: [{ role: "user", content: "ስለ አዲስ አበባ ንገረኝ" }],
});
console.log(res.choices[0].message.content);
```

CommonJS:

```js
const { AddisAI } = require("addisai");
```

## Configuration

```ts
const addis = new AddisAI({
  apiKey: process.env.ADDIS_API_KEY, // or set ADDIS_API_KEY
  timeout: 60_000,                    // ms (voice.generate raises this to ≥95s automatically)
  maxRetries: 2,                      // automatic backoff on 408/409/425/429/5xx
  defaultHeaders: {},
  logLevel: "warn",                   // "off" | "error" | "warn" | "info" | "debug" (never logs secrets)
});
```

The API key is read from the `apiKey` option or the `ADDIS_API_KEY` environment variable. It is never logged and is redacted from errors. The SDK refuses to run in a browser unless you pass `dangerouslyAllowBrowser: true` — keep your key server‑side.

## Languages

<!-- languages:start -->
| Language | Code | Voices (default first) | Streaming and real time | Scribe (speech-to-text) |
| --- | --- | --- | --- | --- |
| Amharic | `am` | `am-hamen` and 68 more (`voices.list({ language: "am" })`) | yes | yes, with speakers |
| Afaan Oromo | `om` | `om-bikila`, `om-ayyaantuu`, `om-leensaa`, `om-hawi`, `om-diriba`, `om-leta`, `om-ebba`, `om-chala`, `om-obse` | yes | yes, with speakers |
| Tigrinya | `ti` | `ti-berhane`, `ti-senait`, `ti-haben`, `ti-rahel`, `ti-filimon`, `ti-danait`, `ti-yonas`, `ti-freweyni`, `ti-merhawit`, `ti-saba`, `ti-abraha`, `ti-gebrehiwot`, `ti-hagos`, `ti-luwam`, `ti-tesfay`, `ti-haile`, `ti-mebrahtu`, `ti-goitom`, `ti-yemane`, `ti-teklay`, `ti-mehret` | yes | yes, with speakers |
| Swahili | `sw` | `sw-rashid`, `sw-neema`, `sw-hassan`, `sw-bakari`, `sw-amina`, `sw-juma`, `sw-zainab`, `sw-zawadi`, `sw-halima`, `sw-asha`, `sw-imani`, `sw-baraka`, `sw-omari`, `sw-salim`, `sw-hamisi` | yes | yes |
| Hausa | `ha` | `ha-mustapha`, `ha-sani`, `ha-usman`, `ha-musa` | yes | yes, with speakers |
| Sidama | `sid` | `sid-tigist`, `sid-desta`, `sid-bereket`, `sid-selam`, `sid-alemu` | yes | yes, with speakers |
| Wolaytta | `wal` | `wal-tona`, `wal-almaz`, `wal-amado`, `wal-gobe`, `wal-hiwot` | yes | yes, with speakers |
<!-- languages:end -->

`voice.generate`, `voice.estimate`, `textToSpeech.convert`, batches, `voices.list`, `voice.stream`,
`textToSpeech.stream` and `realtime` take all seven languages. A voice ID is
`<language>-<name>` and must match the request's `language` (`sid-tigist` with `language: "sid"`); anything else is
rejected locally before any request or socket. `VOICES` and `DEFAULT_VOICES` mirror the public catalog for offline
checks; `voices.list` is the source of truth and also returns each voice's name and preview.

```ts
import AddisAI, { DEFAULT_VOICES } from "addisai";


const addis = new AddisAI();
const samples = {
  sw: "Habari, karibu sana. Leo ni siku nzuri ya kujifunza kitu kipya pamoja.",
  ha: "Barka da zuwa. Yau rana ce mai kyau don koyon sabon abu tare.",
  sid: "Kunino babbaxxinno sidaamu budu tima, adonna shaanu babbaxxinno sidaamu budi sagale leeltawo yaate.",
  wal: "Giyaa giddon daro asay shammes, baassi koshshiyabaa bayzzes.",
} as const;
for (const [language, text] of Object.entries(samples) as Array<[keyof typeof samples, string]>) {
  const clip = await addis.voice.generate({ voiceId: DEFAULT_VOICES[language], text, language });
  await clip.toFile(`${language}.mp3`);
}
```

Chat takes `am`, `om` and `ti`. Translation takes all seven plus English (see below), and Scribe takes all seven.

## Voice (text‑to‑speech)

```ts
const clip = await addis.voice.generate({
  voiceId: "am-hamen",
  text: "ሰላም ለዓለም።",
  language: "am",                 // must match the voice
  outputFormat: "mp3_44100",      // "mp3_44100" | "wav_44100" | "pcm_16000"
  voiceSettings: { speed: 50, stability: 50, similarity: 50, style: 0 }, // 0–100
});

clip.id;               // "clip_…"
clip.audioUrl;         // short-lived signed playback URL
clip.durationSeconds;
clip.usage;            // { creditsUsed, creditsRemaining, currency: "ETB", … }

const bytes = await clip.arrayBuffer(); // fetch audio into memory
await clip.toFile("out.mp3");           // …or write to disk

import { play } from "addisai";
await play(clip);                       // local playback (needs ffmpeg/mpv)
```

**Idempotent billing.** `voice.generate` requires an idempotency key. The SDK generates one automatically and reuses it across retries, so a network retry is never billed twice. Pass your own for full control:

```ts
await addis.voice.generate({ voiceId: "am-hamen", text, language: "am", clientRequestId: myId });
```

Reusing a key with the *same* inputs replays the existing clip (`clip.meta.idempotentReplay === true`, no new charge); reusing it with *changed* inputs throws `IdempotencyConflictError`.

### Models

| `model` | Name | Languages | Price |
| --- | --- | --- | --- |
| `addis-voice-2` (default) | Addis Voices 2 | All seven voice languages | 5 ETB per audio minute |
| `addis-voice-2.5-turbo` | Addis Voice 2.5 Turbo | Amharic (`am`), Afaan Oromo (`om`) and Tigrinya (`ti`) | 6 ETB per audio minute |

```ts
const clip = await addis.voice.generate({
  voiceId: "am-hamen", text: "ሰላም ለዓለም።", language: "am", model: "addis-voice-2.5-turbo",
});
clip.model; // "addis-voice-2.5-turbo", or "addis-voice-2" if that model served it

const turboVoices = await addis.voices.list({ model: "addis-voice-2.5-turbo" });
const est = await addis.voice.estimate({ voiceId: "am-hamen", text, language: "am", model: "addis-voice-2.5-turbo" });
```

- Without `model`, requests use `addis-voice-2`, unchanged.
- An unknown model, or a language or voice the model does not support, answers `422 INVALID_REQUEST`.
- If turbo is briefly unavailable, `addis-voice-2` serves the request at the standard price; `clip.model` says
  which model ran.
- `textToSpeech.convert` takes `model` too. Streaming and real time use `addis-voice-2`.

### Voice catalog, estimates, usage, history

```ts
const voices = await addis.voices.list({ language: "am", gender: "female" });
const preview = await addis.voices.preview("am-hamen");

const est = await addis.voice.estimate({ voiceId: "am-hamen", text, language: "am" });
if (!est.canGenerate) console.log("Top up:", est.estimatedCost, est.currency);

const wallet = await addis.voice.usage();

for await (const c of addis.voice.clips.list({ language: "am" })) {
  console.log(c.id, c.text); // auto-paginates
}
await addis.voice.clips.delete("clip_123");
```

### Real-time voice

`voice.stream()` yields MP3 phrases as they arrive and exposes final clip and
billing information as `audio.metadata` after the iterator completes.

```js
import { randomUUID } from "node:crypto";

// Select a matching pair from the Languages table.
const voiceId = "ti-berhane";
const language = "ti";
const text = "ሰላም፣ እንቋዕ ናብ ኣዲስ ኤኣይ ብደሓን መጻእኩም።";

const audio = await addis.voice.stream({
  voiceId, language, text, clientRequestId: randomUUID(),
});
await audio.toFile("speech.mp3");
console.log(audio.metadata?.usage);

const voice = await addis.realtime.connect({ voiceId, language });
try {
  for await (const bytes of voice.speak(text, randomUUID())) {
    // Feed each chunk to your MP3 player or writable stream.
  }
  console.log(voice.lastCompletion?.usage);
} finally { voice.close(); }
```

For browsers, call `realtime.createSession()` on your application server and
return the scoped ticket to your authenticated user. Connect with the exported
`connectRealtime(ticket)` helper; never put a developer key in browser code.
A ticket is one-use, valid for 60 seconds, scoped to a voice and language, with
a cumulative text budget. The socket lasts up to 10 minutes with one utterance
at a time. Use `append()` plus `commit()` to buffer generated text for one turn.
Cancellation mutes delivery; an already-started synthesis completes and is billed.

Use any matching voice and language pair from the Languages table.
HTTP streams support MP3 only. For early
WAV pieces, choose a `wav_mp3` socket session and consume `audio.delta` events
with `decodeRealtimeAudio(event)`, playing according to `event.format`.

See [examples/realtime.mjs](examples/realtime.mjs).

Run the same example with any of the documented languages:

```bash
ADDIS_VOICE_LANGUAGE=am ADDIS_VOICE_ID=am-hamen node examples/realtime.mjs "ሰላም፣ እንኳን ወደ አዲስ ኤአይ በደህና መጡ።"
ADDIS_VOICE_LANGUAGE=om ADDIS_VOICE_ID=om-bikila node examples/realtime.mjs "Nagaa, gara Addis AI baga nagaan dhuftan."
ADDIS_VOICE_LANGUAGE=ti ADDIS_VOICE_ID=ti-berhane node examples/realtime.mjs "ሰላም፣ እንቋዕ ናብ ኣዲስ ኤኣይ ብደሓን መጻእኩም።"
ADDIS_VOICE_LANGUAGE=sw ADDIS_VOICE_ID=sw-rashid node examples/realtime.mjs "Habari, karibu sana. Leo ni siku nzuri ya kujifunza kitu kipya pamoja."
ADDIS_VOICE_LANGUAGE=ha ADDIS_VOICE_ID=ha-mustapha node examples/realtime.mjs "Barka da zuwa. Yau rana ce mai kyau don koyon sabon abu tare."
ADDIS_VOICE_LANGUAGE=sid ADDIS_VOICE_ID=sid-tigist node examples/realtime.mjs "Kunino babbaxxinno sidaamu budu tima, adonna shaanu babbaxxinno sidaamu budi sagale leeltawo yaate."
ADDIS_VOICE_LANGUAGE=wal ADDIS_VOICE_ID=wal-tona node examples/realtime.mjs "Giyaa giddon daro asay shammes, baassi koshshiyabaa bayzzes."
```

### Migrating from another voice SDK

```ts
const clip = await addis.textToSpeech.convert("am-hamen", { text: "ሰላም", language: "am" });
```

## Batches (2.5 ETB a minute, within 24 hours)

Send many text to speech requests at once. They run when demand is low, every
batch finishes within 24 hours, and only finished requests are billed, at 2.5
ETB per generated minute, half the Voices 2 list price. Any account with at
least one paid top-up can create batches; signup credit alone does not count.

```ts
const batch = await addis.batches.createFromRequests({
  requests: chapters.map((text, index) => ({
    customId: `chapter-${index + 1}`,
    text,                  // Tigrinya text, e.g. "ሎሚ ጽቡቕ መዓልቲ እዩ።"
    voiceId: "ti-berhane",
    language: "ti",
  })),
  metadata: { project: "audiobook" },
});

const done = await addis.batches.waitFor(batch.id); // polls every 30 s
for await (const result of addis.batches.results(done.id)) {
  if (result.status === "succeeded") {
    const audio = await addis.files.content(result.response!.audioFileId);
    // save audio
  } else {
    console.warn(result.customId, result.error);
  }
}
```

Batches support the same languages and voices as `voice.generate`: Amharic (`am`), Afaan Oromo (`om`), Tigrinya
(`ti`), Swahili (`sw`), Hausa (`ha`), Sidama (`sid`) and Wolaytta (`wal`), with any voice from the Languages table.
Each request's `voiceId` must match its `language`; other languages throw `AddisAIError` before anything is uploaded.

Already have a JSONL file (`{"custom_id": "...", "body": {...}}` per line)? Use
`files.upload(file)` then `batches.create({ inputFileId })`. `batches.cancel(id)`
stops queued requests; running ones finish and are billed.

## Chat / LLM

Drop‑in chat completions (the familiar `chat.completions.create` shape), plus Addis extensions for language, system prompts, personas, and function calling.

```ts
const res = await addis.chat.completions.create({
  language: "am",                                  // "am" | "om" | "ti"
  system: "Answer in concise bullet points.",      // behaviour; does not change identity
  persona: "You are RecipeBot by AcmeCorp.",        // optional branded identity
  messages: [{ role: "user", content: "የእንጀራ አሰራር አስተምረኝ" }],
  temperature: 0.7,
  max_tokens: 1200,
});
console.log(res.choices[0].message.content);
```

> The model is selected by Addis AI; the response reports the model id `addis-1-alef`.

### Function calling (tools)

```ts
const res = await addis.chat.completions.create({
  language: "am",
  messages: [{ role: "user", content: "Check order 123 and summarize it." }],
  tools: [{
    type: "function",
    function: {
      name: "get_order_status",
      description: "Fetch order status by order ID.",
      parameters: { type: "object", properties: { order_id: { type: "string" } }, required: ["order_id"] },
    },
  }],
  tool_choice: "auto",
});

if (res.choices[0].finish_reason === "tool_calls") {
  // execute res.choices[0].message.tool_calls, append a { role: "tool" } result, call again
}
```

Or let the SDK run the loop for you:

```ts
const final = await addis.chat.runTools({
  language: "am",
  messages: [{ role: "user", content: "Check order 123 and summarize it." }],
  tools: [{
    type: "function",
    function: {
      name: "get_order_status",
      description: "Fetch order status by order ID.",
      parameters: { type: "object", properties: { order_id: { type: "string" } }, required: ["order_id"] },
      function: async ({ order_id }) => db.getOrder(order_id), // ← your implementation
    },
  }],
  maxToolRoundtrips: 5,
});
```

### Attachments & audio input

```ts
import { fileFromPath } from "addisai";

const res = await addis.chat.completions.create({
  language: "am",
  messages: [{ role: "user", content: "Describe this image." }],
  attachments: [{ file: await fileFromPath("photo.jpg") }],
});

const voiceCmd = await addis.chat.completions.create({
  language: "am",
  messages: [{ role: "user", content: "" }],
  audio: await fileFromPath("command.wav"),
});
voiceCmd.transcription?.clean; // the transcript
```

### Streaming (beta)

`stream: true` returns a `ChatStream` — an async‑iterable of chat-completion chunks with accumulators and cancellation:

```ts
const stream = await addis.chat.completions.create({ language: "am", messages, stream: true });

for await (const chunk of stream) {
  process.stdout.write(chunk.choices[0]?.delta?.content ?? "");
}

// or, instead of iterating:
const text = await stream.finalText();              // concatenated text
const completion = await stream.finalCompletion();  // assembled ChatCompletion (with usage)
stream.transcription;                                // present if audio input was sent
stream.abort();                                      // cancel mid-stream
stream.toReadableStream();                            // re-encode as an SSE byte stream
```

Pass `signal` to cancel via your own `AbortController`:

```ts
const ac = new AbortController();
const stream = await addis.chat.completions.create({ language: "am", messages, stream: true }, { signal: ac.signal });
```

Streaming is beta and not available with tools; non‑streaming is recommended for production.

## Addis Scribe

Scribe transcribes **Amharic** (`am`, the default), **Afaan Oromo** (`om`), **Tigrinya** (`ti`), **Hausa** (`ha`),
**Sidama** (`sid`), **Wolaytta** (`wal`), **Swahili** (`sw`), **English** (`en`) and **French** (`fr`). Choose
`backend: "turbo"` (default) or `backend: "standard"` (Amharic only); both bill the same character rate.
Save a request ID before sending audio; recover it after an interrupted response.

```ts
const requestId = ulid();
const result = await addis.scribe.transcribe({
  audio: await fileFromPath("speech.wav"), backend: "standard", requestId,
});
console.log(result.text, result.usage.creditsUsed);
// Recovery returns the original settled result without another charge:
// const recovered = await addis.scribe.recover(requestId);

const stream = await addis.scribe.stream({
  audio: await fileFromPath("speech.wav"), requestId: ulid(),
});
for await (const event of stream) {
  if (event.type === "transcript.partial") console.log(event.text);
  if (event.type === "transcript.completed") console.log(event.data.usage);
}
```

### Afaan Oromo

Pass `language: "om"` to any Scribe call: `transcribe`, `stream`, `transcribeLong`, `jobs.upload` / `jobs.create`
and live `connect` / `createSession`. Oromo runs on the turbo backend (the default) and supports word timestamps,
captions, speaker labels and long files at the same rate. Without `language` a request is Amharic, exactly as before.

```ts
const oromo = await addis.scribe.transcribe({
  audio: await fileFromPath("oromo.wav"), language: "om", requestId: ulid(),
});
console.log(oromo.language, oromo.model); // om addis-scribe-oromo-streaming
const live = await addis.scribe.connect({ language: "om", requestId: ulid() }); // live Oromo session
```

`capabilities()` returns `languages` with each language's model, backends and speaker support.

### Tigrinya

Pass `language: "ti"` to any Scribe call: `transcribe`, `stream`, `transcribeLong`, `jobs.upload` / `jobs.create`
and live `connect` / `createSession`. Tigrinya runs on the turbo backend (the default) and supports word timestamps,
captions, speaker labels and long files at the same rate as Amharic.

```ts
const tigrinya = await addis.scribe.transcribe({
  audio: await fileFromPath("tigrinya.wav"), language: "ti", requestId: ulid(),
});
console.log(tigrinya.language, tigrinya.model); // ti addis-scribe-tigrinya-streaming
const live = await addis.scribe.connect({ language: "ti", requestId: ulid() }); // live Tigrinya session
```

### Hausa, Sidama, Wolaytta and Swahili

Pass `language: "ha"` (Hausa), `"sid"` (Sidama), `"wal"` (Wolaytta) or `"sw"` (Swahili) to any Scribe call:
`transcribe`, `stream`, `transcribeLong`, `jobs.upload` / `jobs.create` and live `connect` / `createSession`. All four
run on the turbo backend (the default) and support word timestamps, speaker labels, captions and long files at the
same rate as Amharic. Hausa, Sidama and Wolaytta text is lowercase without punctuation; Swahili text has capitals,
punctuation and numbers as digits.

| Language | `language` | `model` in results |
| --- | --- | --- |
| Hausa | `ha` | `addis-scribe-hausa-streaming` |
| Sidama | `sid` | `addis-scribe-sidama-streaming` |
| Wolaytta | `wal` | `addis-scribe-wolaytta-streaming` |
| Swahili | `sw` | `addis-scribe-swahili-streaming` |

```ts
const hausa = await addis.scribe.transcribe({
  audio: await fileFromPath("hausa.wav"), language: "ha", requestId: ulid(),
});
console.log(hausa.language, hausa.model); // ha addis-scribe-hausa-streaming
const live = await addis.scribe.connect({ language: "sw", requestId: ulid() }); // live Swahili session
```

### English and French

Pass `language: "en"` (English) or `language: "fr"` (French) to any Scribe call, as above. Both run on the turbo
backend only and support word timestamps, speaker labels, captions and long files at the same rate. Scribe transcribes
English and French only; there are no English or French voices.

| Language | `language` | `model` in results |
| --- | --- | --- |
| English | `en` | `addis-scribe-english-streaming` |
| French | `fr` | `addis-scribe-french-streaming` |

```ts
const french = await addis.scribe.transcribe({
  audio: await fileFromPath("french.wav"), language: "fr", requestId: ulid(),
});
console.log(french.language, french.model); // fr addis-scribe-french-streaming
```

### Word timestamps and captions

Pass `timestamps: "word"` to `transcribe()` to receive `words` and caption-ready
`segments` (times in seconds from the start of the file). Timestamps cost nothing
extra. `toSrt()` and `toVtt()` format the segments locally, without another API call,
wrapping each cue at 42 characters per line and at most 2 lines.

```ts

import { fileFromPath, toSrt, toVtt, ulid } from "addisai";

const result = await addis.scribe.transcribe({
  audio: await fileFromPath("speech.wav"), timestamps: "word", requestId: ulid(),
});
console.log(result.words?.[0]);    // { text: "ሰላም", start: 18.9, end: 19.52 }
await writeFile("speech.srt", toSrt(result));
await writeFile("speech.vtt", toVtt(result));
// 1
// 00:00:18,800 --> 00:00:21,800
// ሰላም ወዳጆቻችን እንዴት ከረማችሁ ዛሬ እንግዲህ እንግዳ አድርጌ
// ያቀረኩላችሁ
```

Timestamps are available for completed uploads only: `stream()` rejects
`timestamps: "word"` locally, and live sessions return them only with `speakers: true`.
`toSrt()`/`toVtt()` throw if the result has no `segments`; they also work on a
result from `recover()` when the original request used timestamps.

#### Speaker labels

Pass `speakers: true` with `backend: "turbo"` to label who is talking. It turns on
word timestamps, costs nothing extra, and adds a `speaker` number to every word and
segment plus a `speakers` count on the result. Speakers are numbered 1, 2, … in the
order they first talk; a word that could not be attributed has `speaker: null`.
A new caption cue starts whenever the speaker changes. `toSrt()` starts each labelled
cue with `Speaker N: `, and `toVtt()` marks it with a `<v Speaker N>` voice tag.

```ts
const result = await addis.scribe.transcribe({
  audio: await fileFromPath("interview.wav"), backend: "turbo", speakers: true,
  requestId: ulid(),
});
console.log(result.speakers);          // 2
await writeFile("interview.srt", toSrt(result));
// 1
// 00:00:00,600 --> 00:00:01,600
// Speaker 1: ሰላም ወዳጆቻችን
//
// 2
// 00:00:01,700 --> 00:00:03,000
// Speaker 2: እንዴት ናችሁ
```

Good to know:

- Speaker labels need `backend: "turbo"`; other backends fail locally before any
  request. `stream()` does not support them; live sessions do, see [below](#live-speaker-labels).
- On simulated Amharic conversations, 97.8% of words got the right speaker.
- Labels work best with 2 to 4 people and get less accurate when people talk over
  each other.
- Labels are "Speaker 1", "Speaker 2" and so on, not names.

### Long audio (up to three hours)

Recordings longer than one upload allows go through a **job**: one request ID, one
transcript, one speaker numbering, one bill. `transcribeLong` sends a file of at most
95 MiB in one request and declares a larger one (a three-hour WAV, say) and sends it in
4 MiB parts, then polls every 5 seconds (honouring `Retry-After`) for up to four hours
and returns the settled result in the same shape as `transcribe` (`mode: "job"`, plus
`chunks`, the number of pieces the file was cut into). Jobs run on the turbo backend
and default to word timestamps.

```ts
const result = await addis.scribe.transcribeLong({
  audio: await fileFromPath("meeting.m4a"), speakers: true,
  onProgress: p => console.log(`${p.status}: ${p.processedSeconds ?? 0}/${p.audioSeconds ?? "?"} s`),
});
console.log(result.chunks, result.speakers, result.usage.creditsUsed);
```

Paid steps are never retried; a dropped part is resent, and a second `transcribeLong`
with the same `requestId` resumes from the parts the server already has. If your
process stops while the job runs, `recover(requestId)` (or `jobs.wait`) reads the result
for 24 hours. A failed job (`402 INSUFFICIENT_CREDITS`, `422 INVALID_AUDIO`) throws its
own error and charges nothing. At most two jobs per account run at once (`429 BUSY`).

Aborting `opts.signal` before the upload is complete cancels the job, so it does not hold one
of those two slots. An unfinished upload also expires on its own 30 minutes after its last new
part (`expiresAt` in `jobs.status`): it stops counting, it is deleted, and a later `transcribeLong`
with the same `requestId` sends the file again from the start. Once the job is queued, aborting
only stops the waiting. To stop a job yourself, call `jobs.cancel(requestId)`; nothing is charged,
even for a job stopped while processing. An upload or queued job is removed and its request ID is
free again; a processing one ends with `REQUEST_CANCELLED`.

```ts
const controller = new AbortController();
const pending = addis.scribe.transcribeLong({ audio, requestId }, { signal: controller.signal });
// controller.abort();               // during the upload: the job is cancelled too
// await addis.scribe.jobs.cancel(requestId);   // any time before it finishes
```

For manual control use `addis.scribe.jobs`: `upload(params)` (one request), `create({ requestId, bytes })`
then `putPart(requestId, index, bytes)` and `complete(requestId)`, `status(requestId)` for progress and
`wait(requestId, { onProgress, pollMs, timeoutMs })` for the settled result, `cancel(requestId)` to stop it.
A part sent after `complete` gets `409 UPLOAD_CLOSED`. `capabilities().jobs` carries the limits.

### Live audio

`addis.scribe.connect({ requestId })` opens live audio. Read its async event iterator
while calling `sendAudio(frame)` with **raw 16 kHz mono PCM16 little-endian**
(3,200 bytes per 100 ms), then call `finish()` and read the settled completion.
`completion` includes the final transcript and usage. Use `createSession` on your
server and exported `connectScribe(session)` for a browser; the first socket frame
contains only the scoped one-use ticket. Socket URLs contain no credentials.
Python uses equivalent snake_case names. `capabilities()` returns model limits and
`usage()` returns your wallet balance and current rate.

HTTP uploads accept 95 MiB and up to one hour of audio (speaker labels included); a live session takes up to 15 minutes.
`capabilities()` returns the current limits (`max_upload_bytes`, `max_upload_seconds`, `max_live_seconds`).
A long upload may answer "still processing"; `transcribe` then polls until the result is ready. Anything longer than an hour goes through `transcribeLong`.
File streams emit partials after upload;
WebSockets accept audio incrementally. Both default to the turbo backend: HTTP with 1120ms chunks,
sockets with 320ms. Tickets expire after 60 seconds.
Only final transcript UTF-16 character units are billed; partials have no separate
charge. Paid requests/ticket creation are not automatically retried. Disconnecting
or closing a stream can still bill accepted audio. Recover settled results for 24
hours; pending settlement remains recoverable. New audio/settings need a new ID.

#### Live speaker labels

Pass `speakers: true` to `connect` or `createSession` to label who is talking while the audio arrives (turbo only, at no
extra charge). After each pause the session sends a `transcript.segment` event with the new labelled lines:

```ts
const live = await addis.scribe.connect({ speakers: true, requestId: ulid() });
// send audio as above, then:
for await (const event of live) {
  if (event.type === "transcript.segment") {
    for (const line of event.segments) console.log(`Speaker ${line.speaker ?? "?"}: ${line.text}`);
    // event.uncommitted is the text not yet labelled
  }
}
await writeFile("call.srt", toSrt(live.completion!)); // words, segments and speakers, as for a file
```

Words and labels already sent never change; the completion may join short lines into longer ones. Labels work best
with two people; for a group, upload the recording instead.

See the [Scribe guide](https://docs.addisassistant.com/docs/capabilities/speech-to-text)
for complete live PCM, recovery and billing examples.

## Speech‑to‑text & translation

```ts
import { fileFromPath } from "addisai";

const t = await addis.speech.transcribe({ audio: await fileFromPath("call.wav"), language: "am" });
console.log(t.text);

const out = await addis.translate.create({ text: "Hello, how are you?", from: "en", to: "am" });
console.log(out.text);
```

STT supports `am | om | ti | en | ha | sw` (max 25 MB / 120 s). Translation supports
`am | om | ti | sw | ha | sid | wal | en` in every direction, so Hausa translates straight to Tigrinya, for example.
Speech recognition uses `/api/v2/stt`; confidence may be `null` (always for Tigrinya).

## Legacy audio (deprecated)

The old `/audio` endpoint is exposed only as a migration bridge. Prefer `voice.generate`.

```ts
// ⚠️ deprecated — use addis.voice.generate instead
const out = await addis.legacy.audio.generate({ text: "ሰላም", language: "am" });
await out.toFile("legacy.wav"); // base64 audio, decoded for you
```

It logs a one‑time deprecation warning, is capped at 1500 characters, and lacks the durable clips, signed URLs, and idempotent billing of `voice.generate`.

The legacy endpoint also streams audio. `stream()` returns an `AudioStream` — an async‑iterable of `Uint8Array` chunks that normalizes both legacy encodings into one byte stream:

```ts
const audio = await addis.legacy.audio.stream({ text: "ሰላም", language: "am" });
for await (const chunk of audio) { /* Uint8Array */ }
// or:
await audio.toFile("legacy.wav");
const bytes = await audio.arrayBuffer();
```

## Errors

```ts
import {
  AddisAIError, APIError, AuthenticationError, RateLimitError,
  InsufficientCreditsError, IdempotencyConflictError, NotFoundError,
} from "addisai";

try {
  await addis.voice.generate({ voiceId: "am-hamen", text, language: "am" });
} catch (err) {
  if (err instanceof InsufficientCreditsError) showTopUp(err.availableBalance);
  else if (err instanceof RateLimitError) await wait(err.retryAfter ?? 1);
  else if (err instanceof APIError) console.error(err.status, err.code, err.message, err.details);
}
```

| Class | HTTP | Notes |
| --- | --- | --- |
| `BadRequestError` | 400 | |
| `AuthenticationError` | 401 | |
| `InsufficientCreditsError` | 402 | `.availableBalance` |
| `PermissionDeniedError` | 403 | |
| `NotFoundError` | 404 | |
| `ConflictError` / `IdempotencyConflictError` / `GenerationInProgressError` | 409 | `.retryAfter` |
| `UnprocessableEntityError` | 422 | `.details[]` |
| `RateLimitError` | 429 | `.retryAfter` `.limit` `.remaining` `.reset` |
| `InternalServerError` | ≥500 | |
| `APIConnectionError` / `APIConnectionTimeoutError` | — | network / timeout |

## Per‑request options

Every method accepts a final options argument:

```ts
await addis.voice.generate(params, {
  timeout: 120_000,
  maxRetries: 0,
  signal: controller.signal,
  idempotencyKey: "my-key",
  headers: { "x-trace-id": traceId },
});
```

## License

MIT
