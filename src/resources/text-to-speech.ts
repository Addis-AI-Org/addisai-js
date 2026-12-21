import type { RequestOptions } from "../core/request.js";
import type { AddisClip } from "../lib/clip.js";
import type { AudioStream } from "../lib/audio-stream.js";
import type { Voice, VoiceModel, VoiceSettings } from "./voice.js";
import type { Language, OutputFormat, RealtimeLanguage } from "./shared.js";

/**
 * Familiar text-to-speech alias over `voice.*`, for developers migrating from
 * other voice SDKs. `client.textToSpeech.convert(voiceId, { text, language })`.
 */
export interface ConvertParams {
  text: string;
  language: Language;
  outputFormat?: OutputFormat;
  voiceSettings?: VoiceSettings;
  /** Model ID, e.g. `"addis-voice-2.5-turbo"`; omitted means `"addis-voice-2"`. */
  model?: VoiceModel;
  clientRequestId?: string;
}

export class TextToSpeech {
  constructor(private readonly voice: Voice) {}

  /** Synthesize speech for a voice: `textToSpeech.convert(voiceId, params)`. */
  convert(voiceId: string, params: ConvertParams, opts?: RequestOptions): Promise<AddisClip> {
    return this.voice.generate({ voiceId, ...params }, opts);
  }

  stream(voiceId: string, params: Omit<ConvertParams, "language" | "model"> & { language: RealtimeLanguage }, opts?: RequestOptions): Promise<AudioStream> {
    return this.voice.stream({ voiceId, ...params }, opts);
  }
}
