// Compatibility entry point: all existing pronunciation requests now use human recordings only.
export { isSpeechSupported, stopSpeaking, speakText } from './human-audio.js?v=20261213-stable1';
