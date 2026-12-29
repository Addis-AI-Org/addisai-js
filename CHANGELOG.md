# Changelog

## Unreleased

- **`VOICES` matches the live catalog again:** 72 voices that the API already serves are now in the offline list.
  Amharic has 69 (50 added), Tigrinya 21 (14 added) and Swahili 15 (8 added). The defaults and the other languages are
  unchanged. `voices.list({ language: "am" })` returns each voice's name and preview.
- Tigrinya adds `ti-freweyni`, `ti-merhawit`, `ti-saba`, `ti-abraha`, `ti-gebrehiwot`, `ti-hagos`, `ti-luwam`,
  `ti-tesfay`, `ti-haile`, `ti-mebrahtu`, `ti-goitom`, `ti-yemane`, `ti-teklay`, `ti-mehret`.
- Swahili adds `sw-zawadi`, `sw-halima`, `sw-asha`, `sw-imani`, `sw-baraka`, `sw-omari`, `sw-salim`, `sw-hamisi`.
- Amharic adds `am-meskerem`, `am-eden`, `am-bekele`, `am-biruk`, `am-zerihun`, `am-konjit`, `am-yodit`, `am-belay`,
  `am-kirubel`, `am-tamrat`, `am-tsehay`, `am-liya`, `am-lidya`, `am-yared`, `am-azeb`, `am-bezawit`, `am-hana`,
  `am-mihret`, `am-seble`, `am-abel`, `am-ashenafi`, `am-eyob`, `am-habtamu`, `am-henok`, `am-hirut`, `am-rediet`,
  `am-yordanos`, `am-eskinder`, `am-natnael`, `am-zelalem`, `am-aster`, `am-genet`, `am-nardos`, `am-meseret`,
  `am-ermias`, `am-fasil`, `am-girma`, `am-kidist`, `am-getachew`, `am-mesfin`, `am-tadesse`, `am-kalkidan`,
  `am-tsion`, `am-dagim`, `am-fitsum`, `am-mikiyas`, `am-mahlet`, `am-abebe`, `am-teshome`, `am-tilahun`.
- Earlier versions already accept these IDs: the SDK checks only the shape of a voice ID and its language, and the API
  decides the rest.

## 0.19.0

- **Translation in all seven languages plus English:** `TranslateLanguage` gains Swahili (`sw`), Hausa (`ha`), Sidama
  (`sid`) and Wolaytta (`wal`) next to `am`, `om`, `ti` and `en`, in every direction:
  `translate.create({ text, from: "ha", to: "ti" })` goes straight from Hausa to Tigrinya.
- The API already accepted these languages, and so did earlier versions at run time; only the types and the docs
  changed. TypeScript no longer reports an error on the new codes, so an `as any` cast is not needed any more.

## 0.18.0 (2026-12-25)

- **Addis Voice 2.5 Turbo speaks Afaan Oromo and Tigrinya:** pass `model: "addis-voice-2.5-turbo"` with
  `language: "om"` or `language: "ti"` to `voice.generate`, `textToSpeech.convert` and `voice.estimate`, at the same 6
  ETB per audio minute as Amharic. Afaan Oromo has 9 voices: `om-hawi`, `om-leensaa`, `om-ebba`, `om-bikila`,
  `om-diriba`, `om-chala`, `om-ayyaantuu`, `om-leta` and `om-obse`. Tigrinya has 17: `ti-yonas`, `ti-luwam`,
  `ti-tesfay`, `ti-haile`, `ti-mebrahtu`, `ti-goitom`, `ti-yemane`, `ti-teklay`, `ti-haben`, `ti-rahel`, `ti-berhane`,
  `ti-danait`, `ti-filimon`, `ti-senait`, `ti-abraha`, `ti-gebrehiwot` and `ti-hagos`.
  `voices.list({ model: "addis-voice-2.5-turbo", language: "om" })` lists the Afaan Oromo ones.
- `voices.list` with `model: "addis-voice-2.5-turbo"` and no `language` now returns the turbo voices of all three
  languages. Pass a `language` to get one.
- No code change is needed: 0.16.0 and later already work with the new languages. Streaming and real time stay on
  `addis-voice-2`.

## 0.17.0

- **Live speaker labels:** pass `speakers: true` to `scribe.connect` or `scribe.createSession` to label who is talking
  as the audio arrives, in every Scribe language. The session sends `transcript.segment` events with the new labelled
  `words` and `segments`, `transcript.partial` gains `uncommitted` (the text not yet labelled), and the completion
  carries `words`, `segments` and `speakers`, so `toSrt` and `toVtt` work on it. Turbo only, at no extra charge.
  Without `speakers` nothing changes. New exports `ScribeSessionParams` and `ScribeSegmentEvent`.
- Speaker labels also work in Swahili and French.

## 0.16.0 (2026-12-23)

- **Addis Voice 2.5 Turbo:** pass `model: "addis-voice-2.5-turbo"` to `voice.generate`, `textToSpeech.convert` and
  `voice.estimate` for lower latency in Amharic. Turbo takes `language: "am"` with 18 voices: `am-hamen`, `am-simon`,
  `am-yohanes-calm`, `am-tesfa`, `am-muaz`, `am-roba`, `am-nejat`, `am-loza`, `am-nahom`, `am-amanuel`, `am-kaleb`,
  `am-dawit`, `am-meron`, `am-makda`, `am-feven`, `am-melat`, `am-dibora` and `am-sara`, at 6 ETB per audio minute.
  `voices.list({ model: "addis-voice-2.5-turbo" })` lists them. If turbo is briefly unavailable, `addis-voice-2`
  serves the request at the standard price, and `clip.model` says which model ran.
- `model` defaults to `"addis-voice-2"` (Addis Voices 2). Without `model` nothing reaches the wire and nothing
  changes. `VoiceModel` accepts any string, so new model IDs work without an SDK release; the API answers
  `422 INVALID_REQUEST` for an unknown model or a language or voice the model does not support. New exports
  `VoiceModel` and `VOICE_MODELS`; clips gain `model`.
- `voice.stream`, `textToSpeech.stream` and real time stay on `addis-voice-2`.

## 0.15.0 (2026-11-27)

- **Scribe transcribes English:** pass `language: "en"` to `scribe.transcribe`, `scribe.stream`, `scribe.connect` /
  `createSession` (live), `scribe.transcribeLong` and jobs. Results carry `"en"` and the model
  `addis-scribe-english-streaming`. English runs on the turbo backend only, with speaker labels, word timestamps,
  captions and long files, at the same per-character rate. `ScribeLanguage` and `SCRIBE_LANGUAGES` now include `"en"`.
- **Scribe transcribes French:** pass `language: "fr"` to the same calls. Results carry `"fr"` and the model
  `addis-scribe-french-streaming`. French runs on the turbo backend only, with word timestamps, captions and long files
  at the same per-character rate, but no speaker labels. `ScribeLanguage` and `SCRIBE_LANGUAGES` now include `"fr"`.

## 0.14.0

- **Streaming and real time in Hausa, Sidama and Wolaytta:** `voice.stream`, `textToSpeech.stream`,
  `realtime.createSession`, `realtime.connect` and `connectRealtime` take `language: "ha"`, `"sid"` and `"wal"` with
  their voices (`ha-mustapha`, `sid-tigist`, `wal-tona` and the rest), so streaming covers all seven voice languages.
  `RealtimeLanguage` is now `Language`, and `REALTIME_LANGUAGES` equals `VOICE_LANGUAGES`.

## 0.13.0

- **Scribe transcribes Hausa, Sidama, Wolaytta and Swahili:** pass `language: "ha"`, `"sid"`, `"wal"` or `"sw"` to
  `scribe.transcribe`, `scribe.stream`, `scribe.createSession` / `scribe.connect` (live), `scribe.transcribeLong` and
  `scribe.jobs.upload` / `jobs.create`, exactly as for Afaan Oromo and Tigrinya. Results carry the language code and
  the model: `addis-scribe-hausa-streaming`, `addis-scribe-sidama-streaming`, `addis-scribe-wolaytta-streaming` or
  `addis-scribe-swahili-streaming`. All four run on the turbo backend only (the API answers `422` for
  `backend: "standard"`); word timestamps, captions and long files work as for Amharic, at the same per-character rate.
  Speaker labels work in Hausa, Sidama and Wolaytta; Swahili has none (`languages.sw.speakers` is `false`).
- `ScribeLanguage` is now `"am" | "om" | "ti" | "ha" | "sid" | "wal" | "sw"`. Without `language`, requests are Amharic,
  exactly as before.
- **Voices in Swahili, Hausa, Sidama and Wolaytta:** `voice.generate`, `voice.estimate`, `textToSpeech.convert`,
  batches, `voices.list` and `voice.clips.list` take `language: "sw"`, `"ha"`, `"sid"` and `"wal"` next to `am`, `om`
  and `ti`. Voices: `sw-rashid` (default), `sw-neema`, `sw-hassan`, `sw-bakari`, `sw-amina`, `sw-juma`, `sw-zainab`;
  `ha-mustapha` (default), `ha-sani`, `ha-usman`, `ha-musa`; `sid-tigist` (default), `sid-desta`, `sid-bereket`,
  `sid-selam`, `sid-alemu`; `wal-tona` (default), `wal-almaz`, `wal-amado`, `wal-gobe`, `wal-hiwot`.
- `voice.stream`, `textToSpeech.stream` and `realtime` take `am`, `om`, `ti` and `sw` (new type `RealtimeLanguage`,
  params type `VoiceStreamParams`); `ha`, `sid` and `wal` throw locally with a pointer to `voice.generate`. The
  deprecated `legacy.audio` keeps `am`, `om` and `ti` (`LegacyLanguage`).
- A `voiceId` must be `<language>-<name>` and match the request's `language`; a mismatch throws `AddisAIError` before
  any request. New exports `VOICE_LANGUAGES`, `REALTIME_LANGUAGES`, `SCRIBE_LANGUAGES`, `VOICES` and `DEFAULT_VOICES`;
  `voices.list` stays the source of truth.
- `voices.list` now returns voices in all seven languages (it used to drop anything outside `am`, `om` and `ti`).

## 0.12.0

- **Scribe transcribes Tigrinya:** pass `language: "ti"` to `scribe.transcribe`, `scribe.stream`,
  `scribe.createSession` / `scribe.connect` (live), `scribe.transcribeLong` and `scribe.jobs.upload` / `jobs.create`,
  exactly as for Afaan Oromo. Tigrinya results carry `language: "ti"` and `model: "addis-scribe-tigrinya-streaming"`.
  Tigrinya runs on the turbo backend only (the API answers `422` for `backend: "standard"`); word timestamps, captions,
  speaker labels and long files work as for Amharic, at the same per-character rate.
- `ScribeLanguage` is now `"am" | "om" | "ti"`. Without `language`, requests are Amharic, exactly as before.

## 0.11.0

- **Scribe transcribes Afaan Oromo:** pass `language: "om"` to `scribe.transcribe`, `scribe.stream`,
  `scribe.createSession` / `scribe.connect` (live), `scribe.transcribeLong` and `scribe.jobs.upload` / `jobs.create`.
  Uploads and jobs send it as the `language` query parameter; live sessions send it in the session's JSON body.
  Oromo results carry `language: "om"` and `model: "addis-scribe-oromo-streaming"`. Oromo runs on the turbo backend
  only (the API answers `422` for `backend: "standard"`); word timestamps, captions, speaker labels and long files work
  as for Amharic, at the same per-character rate.
- `language` is optional and sent only when set: Amharic requests are exactly as before. An unknown code is passed to
  the API, which answers `422 UNSUPPORTED_LANGUAGE`.
- New types `ScribeLanguage` (`"am" | "om"`) and `ScribeLanguageCapabilities`; `ScribeCapabilities.languages` types the
  API's new per-language object (model, backends, speaker support), and `ScribeTranscription`/`ScribeSession` gain an
  optional `language`.

## 0.10.1

- Scribe job docs: `expiresAt` is 30 minutes after an unfinished upload's last new part, moves forward with each new
  part, and is never more than 24 hours after the declaration; once it passes, the job is gone (`404 NOT_FOUND`), it no
  longer counts toward the account's two long files, and the request ID is free. `putPart` documents
  `409 UPLOAD_CLOSED` after `complete`. `jobs.cancel` charges nothing, also for a job stopped while processing.
  No behaviour changes.

## 0.10.0

- **Scribe jobs can be cancelled:** `scribe.jobs.cancel(requestId)` (`DELETE /api/v1/scribe/jobs/{id}`). Nothing is
  charged. An upload or queued job is removed and its request ID is free again; a processing job is stopped and
  ends failed with `REQUEST_CANCELLED` (its request ID stays used); a finished job is `409 JOB_FINISHED`.
- `transcribeLong` cancels its own job when `opts.signal` aborts before the upload is complete, so an interrupted call no longer holds one of the account's two
  long-file slots. Once the job is queued, an interrupt only stops the waiting (`recover` reads the result later).

## 0.9.0

- **Batches:** `batches.createFromRequests({ requests })` uploads many text to
  speech requests at once; they run off-peak and finish within 24 hours at half
  the standard price. Also `batches.create`, `retrieve`, `list` (auto-paginating),
  `cancel`, `requests`, `results` (parsed result and error lines) and `waitFor`.
- **Files:** `files.upload` (one request up to 25 MB, signed upload up to 100 MB),
  `createSignedUpload`, `complete`, `retrieve`, `delete`, `contentUrl` and
  `content`. Downloads follow the signed storage link without sending your API key.
- **Batches support Tigrinya:** every batch request takes `language: "am" | "om" | "ti"` with a matching voice ID
  (for Tigrinya, `ti-berhane`, `ti-senait`, `ti-haben`, `ti-rahel`, `ti-filimon`, `ti-danait` or `ti-yonas`). Other
  languages are rejected locally before any upload, exactly as `voice.generate` does.
- **Scribe long audio (up to three hours):** `scribe.transcribeLong({ audio, speakers, timestamps, requestId, onProgress })`
  transcribes a recording as one job: one request when the file is at most 95 MiB, otherwise a declaration followed by
  4 MiB parts (resuming from the parts the server already has; a part is resent up to three times after a connection
  error), then polls `GET /requests/{id}` every 5 seconds (honouring `Retry-After`) for up to four hours, calling
  `onProgress` with each `queued`/`processing` answer, and returns the settled result in the shape of `transcribe`
  (`mode: "job"`, new optional `chunks`). Paid steps are never retried automatically.
- `scribe.jobs` for manual control: `upload(params)`, `create({ requestId, bytes, ... })`, `putPart(requestId, index, bytes)`,
  `complete(requestId)`, `status(requestId)` and `wait(requestId, { onProgress, pollMs, timeoutMs })`.
- New types: `ScribeJobStatus`, `ScribeJobState`, `ScribeJobParams`, `ScribeJobPart`, `ScribeJobWaitOptions`,
  `ScribeTranscribeLongParams`, `ScribeJobCapabilities` (`ScribeCapabilities.jobs`); the `ScribeJobs` class is exported.
- `scribe.transcribe` keeps polling when the result endpoint itself answers 202 (`queued`/`processing`) instead of
  returning that progress body as a result.
- Transport: raw-byte request bodies (`application/octet-stream`) for part uploads.

## 0.8.1

- Tigrinya (`ti`) is documented across every modality it supports: voice generation and real-time sessions (seven native voices, `ti-berhane` by default), chat including attachments and audio input, speech-to-text and translation. Types already accepted `ti`; the `TranscribeParams.language` and `TranslateParams.to` comments now say so.
- Tests cover the Tigrinya wire format for chat (`target_language`), speech-to-text (`language_code`) and translation (`source_language`/`target_language`).
- No behaviour change. Addis Scribe remains Amharic-only.

## 0.8.0

- Scribe: longer audio. Uploads up to one hour and 95 MB (speaker labels included); live sessions up to 15 minutes (the limit comes from the server's `session.created`, no longer fixed at 180 seconds in the SDK).
- `scribe.transcribe` waits for long files: when the API answers that the upload is still processing, the SDK polls `recover` every 5 seconds until the result is ready (up to an hour).

## 0.7.0

- Scribe: `backend` now defaults to `"turbo"` in `transcribe`, `stream`, `createSession` and `connect`. Turbo is the faster mode, takes many requests at once and costs the same per character. Pass `backend: "standard"` to keep the previous behaviour.

## 0.6.0

- **Scribe speaker labels:** `scribe.transcribe({ backend: "turbo", speakers: true })`
  adds `speaker` (1-based number, or `null` when a word could not be attributed) to
  every word and segment, and a `speakers` count to the result. The `speakers` query
  parameter is sent only when `true`; the default is `false`. Speaker labels require
  `backend: "turbo"` and turn on word timestamps; other backends and `scribe.stream()`
  reject `speakers: true` locally.
- **Captions:** `toSrt()` prefixes labelled cues with `Speaker N: ` (counted toward
  the 42-character line limit) and `toVtt()` opens them with a `<v Speaker N>` voice
  span. Segments without a speaker are formatted exactly as in 0.5.0.
- New optional fields: `ScribeWord.speaker`, `ScribeSegment.speaker`,
  `ScribeTranscription.speakers`, and `ScribeTranscribeParams.speakers`.

## 0.5.0

- **Scribe word timestamps:** `scribe.transcribe({ timestamps: "word" })` returns
  `words` and caption-ready `segments` (seconds from the start of the file). The
  `timestamps` query parameter is sent only when set; the default is `"none"`.
  `scribe.stream()` rejects `timestamps: "word"` locally.
- **Caption helpers:** `toSrt()` and `toVtt()` format `segments` locally (42
  characters per line, at most 2 lines) and throw when segments are missing.
- New exported types: `ScribeTimestamps`, `ScribeWord`, `ScribeSegment`.
- **Scribe backends are now `"standard" | "turbo"`** (default `"standard"`).
  Other values fail locally without an API request.

## 0.4.0

- **Addis Scribe (Amharic transcription):** `addis.scribe.transcribe()` for file
  uploads, `stream()` for provisional text followed by a settled completion,
  `connect()` and `createSession()` for live PCM audio with scoped one-use tickets
  (plus browser-safe `connectScribe()`), `usage()` for wallet balance and rate,
  `recover()` for settled results by request ID, and `capabilities()` for limits.
- Backends `"standard"` (default) and `"turbo"`, 320ms/1120ms chunks, stable
  request IDs, and no automatic retries on paid uploads or ticket issuance.

## 0.3.1

- Present Amharic, Afaan Oromo, and Tigrinya together with real catalog voices:
  Hamen, Bikila, and Berhane, and their matching voice IDs.
- Place real-time streaming under Voice and keep License as the final section.
- Choose an available voice matching the requested language in the runnable
  real-time example when no voice ID is supplied.
- Restrict voice types and runtime requests to `am`, `om`, and `ti`, including
  HTTP streaming, WebSocket session creation and connection, TTS aliases, and
  deprecated audio generation. Filter the discoverable catalog to those languages.
- Preserve existing clip history, non-voice language support, dependencies, and
  billing protocol. Previously accepted voice codes outside these three now fail
  locally without an API request.

## 0.3.0

- Enable billed `voice.stream()` and `textToSpeech.stream()` with MP3 phrase
  decoding, clip/usage metadata, truncation errors, and idempotent clip recovery.
- Add `realtime.createSession()`, `realtime.connect()`, and browser-safe
  `connectRealtime()` with scoped, short-lived WebSocket tickets.
- Add typed text/audio events, text buffering, cancellation, and MP3 `speak()`.
- Expand TTS language types for catalog-backed voice selection; document
  Amharic, Afaan Oromo, and Tigrigna for real-time voice integration.
- Add Tigrigna to chat, speech-to-text, and translation language types without
  changing their request or billing behavior.
- Add the patched `ws` 8.22.0 dependency for Node 18 compatibility.

## 0.2.0

- **Voice 2 billing:** align estimate, usage, and clip types with the production
  minute-based billing contract while preserving legacy character-priced clips.
- **Voice examples:** use the production `am-hamen` voice ID.

## 0.1.2

- **Docs:** correct the homepage/brand link to `https://addisassistant.com`
  (was a placeholder domain). No code changes.

## 0.1.1

- **Build hygiene:** stop shipping source maps (`.js.map` / `.cjs.map`) in the npm
  package. They embedded the full TypeScript source (`sourcesContent`) and bloated
  the tarball by ~265 kB for no consumer benefit — the source is public on GitHub.
  A CI guard now fails the publish if any `.map` with embedded source ever reappears.
  (No API or behavior changes.)

## 0.1.0 — Developer preview

Initial release of the official Addis AI SDK for Node.js.

- **Voice (TTS):** `voice.generate`, `voices.list/preview`, `voice.estimate`,
  `voice.usage`, `voice.clips.*`, `AddisClip` helpers, and a `textToSpeech.convert`
  alias for developers migrating from other voice SDKs.
- **Chat / LLM:** familiar `chat.completions.create` with `system`,
  `persona`, tools/function calling, attachments, audio input; `chat.runTools`
  agent loop; beta SSE streaming via `ChatStream`.
- **Speech-to-text:** `speech.transcribe`. **Translation:** `translate.create`.
- **Reliability/security:** automatic retries with backoff, idempotent paid
  calls, normalized error hierarchy, secret redaction, Addis API-only transport,
  `dangerouslyAllowBrowser` off by default.
- Dual ESM + CJS, full types, zero runtime dependencies.

> Persona, system prompts, and function calling depend on a backend rollout; they
> are verified and ready in the SDK and activate as the server side ships.
