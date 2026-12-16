// Unified audio entry point: Tier 1 Real Human -> Tier 2 Kokoro-82M / Edge Neural -> Tier 3 Web Speech fallback.
export { isSpeechSupported, stopSpeaking, speakText } from './human-audio.js?v=20261217-audiofix1';
