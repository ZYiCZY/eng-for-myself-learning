export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking() {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(text, { accent = 'en-GB', rate = 0.92 } = {}) {
  if (!isSpeechSupported()) {
    return { ok: false, error: '此瀏覽器不支援語音朗讀（Web Speech API）。' };
  }
  const clean = String(text || '').trim();
  if (!clean) return { ok: false, error: '沒有可朗讀的內容。' };

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(clean);
  utter.lang = accent;
  utter.rate = Math.max(0.6, Math.min(1.4, Number(rate) || 0.92));

  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v => v.lang === accent) || voices.find(v => v.lang.startsWith('en'));
  if (preferred) utter.voice = preferred;

  window.speechSynthesis.speak(utter);
  return { ok: true };
}
