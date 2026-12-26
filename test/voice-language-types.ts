import type { Language, RealtimeLanguage, RealtimeSessionParams, TranslateLanguage, TranslateParams, VoiceGenerateParams, VoiceStreamParams } from "../src/index.js";

// These assignments fail typecheck if a public voice union changes.
declare const language: Language;
const voice: "am" | "om" | "ti" | "sw" | "ha" | "sid" | "wal" = language;
declare const realtimeLanguage: RealtimeLanguage;
const realtime: "am" | "om" | "ti" | "sw" | "ha" | "sid" | "wal" = realtimeLanguage;
declare const session: RealtimeSessionParams;
declare const generate: VoiceGenerateParams;
declare const stream: VoiceStreamParams;
const sessionLanguage: typeof realtime = session.language;
const streamLanguage: typeof realtime = stream.language;
const generationLanguage: typeof voice = generate.language;
// Sidama streams since 0.14.0.
const sidamaStream: VoiceStreamParams = { voiceId: "sid-tigist", text: "x", language: "sid" };
// Translation takes the seven languages plus English since 0.19.0.
type TranslateCodes = "am" | "om" | "ti" | "sw" | "ha" | "sid" | "wal" | "en";
declare const translateLanguage: TranslateLanguage;
declare const translateCode: TranslateCodes;
const translateOut: TranslateCodes = translateLanguage;
const translateIn: TranslateLanguage = translateCode;
const hausaToTigrinya: TranslateParams = { text: "x", from: "ha", to: "ti" };
// @ts-expect-error unsupported codes stay a type error
const unsupported: TranslateParams = { text: "x", from: "en", to: "xx" };
void translateOut;
void translateIn;
void hausaToTigrinya;
void unsupported;
void sessionLanguage;
void streamLanguage;
void generationLanguage;
void sidamaStream;
