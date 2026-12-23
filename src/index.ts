import { AddisAI } from "./client.js";

export default AddisAI;
export { AddisAI };
export type { ClientOptions } from "./client.js";

// Errors
export {
  AddisAIError,
  APIError,
  APIConnectionError,
  APIConnectionTimeoutError,
  AuthenticationError,
  BadRequestError,
  ConflictError,
  GenerationInProgressError,
  IdempotencyConflictError,
  InsufficientCreditsError,
  InternalServerError,
  NotFoundError,
  NotSupportedError,
  PermissionDeniedError,
  RateLimitError,
  UnprocessableEntityError,
} from "./core/errors.js";
export type { ErrorDetail } from "./core/errors.js";

// Request/runtime types
export type { LogLevel, RequestOptions } from "./core/request.js";
export { CursorPage, CursorPagePromise } from "./core/pagination.js";

// Helpers
export { play } from "./lib/play.js";
export { fileFromPath } from "./core/uploads.js";
export type { FileInput, Uploadable } from "./core/uploads.js";
export { ulid } from "./core/idempotency.js";

// Clip & streaming
export { AddisClip } from "./lib/clip.js";
export type { ClipData, ClipMeta, ClipUsage } from "./lib/clip.js";
export { ChatStream } from "./lib/chat-stream.js";
export { AudioStream } from "./lib/audio-stream.js";
export { connectRealtime, decodeRealtimeAudio, RealtimeConnection } from "./resources/realtime.js";
export type { RealtimeSession, RealtimeSessionParams, RealtimeEvent, RealtimeInput, RealtimeConnectOptions, RealtimeSocket } from "./resources/realtime.js";

// Shared
export { VOICE_LANGUAGES, REALTIME_LANGUAGES, VOICES, DEFAULT_VOICES } from "./resources/shared.js";
export { SCRIBE_LANGUAGES } from "./resources/scribe.js";
export type {
  Language,
  RealtimeLanguage,
  LegacyLanguage,
  ChatLanguage,
  OutputFormat,
  SttLanguage,
  TranslateLanguage,
} from "./resources/shared.js";

// Chat
export { ADDIS_CHAT_MODEL } from "./resources/chat.js";
export type {
  ChatAttachment,
  ChatCompletion,
  ChatCompletionChunk,
  ChatCompletionChoice,
  ChatCompletionCreateParams,
  ChatCompletionMessage,
  ChatRole,
  ChatUsage,
  FunctionTool,
  ToolCall,
  ToolChoice,
} from "./resources/chat.js";

// Voice
export type {
  ClipListParams,
  VoiceEstimate,
  VoiceEstimateParams,
  VoiceGenerateParams,
  VoiceStreamParams,
  VoiceSettings,
  VoiceUsage,
  VoiceModel,
} from "./resources/voice.js";
export { VOICE_MODELS } from "./resources/voice.js";

// Voices
export type {
  VoiceCatalogEntry,
  VoiceListParams,
  VoicePreview,
} from "./resources/voices.js";

// Speech & Translate
export type { TranscribeParams, Transcription } from "./resources/speech.js";
export type { TranslateParams, Translation } from "./resources/translate.js";
export type { ConvertParams } from "./resources/text-to-speech.js";

// Batches and files
export { toBatchJsonl } from "./resources/batches.js";
export type {
  Batch,
  BatchCreateFromRequestsParams,
  BatchCreateParams,
  BatchEndpoint,
  BatchListParams,
  BatchRequestRecord,
  BatchRequestStatus,
  BatchResult,
  BatchSpeechRequest,
  BatchSpeechResult,
  BatchStatus,
  BatchWaitOptions,
} from "./resources/batches.js";
export type { FileObject, FilePurpose, FileUploadParams, SignedUpload } from "./resources/files.js";

// Legacy (deprecated)
export { LegacyAudio } from "./resources/legacy.js";
export type { LegacyAudioParams } from "./resources/legacy.js";

// Addis Scribe (Amharic, Afaan Oromo, Tigrinya, Hausa, Sidama, Wolaytta, Swahili, English and French file and live transcription)
export { connectScribe, ScribeConnection, ScribeJobs, ScribeTranscriptStream } from "./resources/scribe.js";
export { toSrt, toVtt } from "./lib/captions.js";
export type { ScribeLanguage, ScribeLanguageCapabilities, ScribeParams, ScribeSessionParams, ScribeTranscribeParams, ScribeTranscribeLongParams, ScribeTranscription, ScribeUsage, ScribeAccountUsage, ScribeCapabilities, ScribeJobCapabilities, ScribeJobParams, ScribeJobPart, ScribeJobCancellation, ScribeJobState, ScribeJobStatus, ScribeJobWaitOptions, ScribeBackend, ScribeChunk, ScribeTimestamps, ScribeWord, ScribeSegment, ScribeSession, ScribeEvent, ScribeSegmentEvent, ScribeConnectOptions, ScribeSocket } from "./resources/scribe.js";
