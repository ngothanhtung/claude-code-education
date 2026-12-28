'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { Volume2Icon } from 'lucide-react';

/** Giọng đọc tiếng Anh có sẵn trên máy (Web Speech API): không cần mạng, máy không có giọng tiếng Anh thì ẩn nút */
let voice: SpeechSynthesisVoice | null = null;

function pickVoice() {
  const list = window.speechSynthesis.getVoices().filter((v) => /^en\b/i.test(v.lang));
  const rank = (v: SpeechSynthesisVoice) => (/GB/i.test(v.lang) ? 0 : /US/i.test(v.lang) ? 1 : 2) + (v.localService ? 0 : 0.5);
  voice = list.sort((a, b) => rank(a) - rank(b))[0] ?? null;
  return voice;
}

function subscribe(fn: () => void) {
  if (!('speechSynthesis' in window)) return () => {};
  window.speechSynthesis.addEventListener('voiceschanged', fn);
  return () => window.speechSynthesis.removeEventListener('voiceschanged', fn);
}
const hasVoice = () => 'speechSynthesis' in window && (voice ?? pickVoice()) !== null;

/** Nút loa: đọc `text`, bấm lần nữa hoặc rời trang thì dừng; `label` là chữ trên nút (không có thì chỉ hiện biểu tượng) */
export default function Speak({ text, label }: { text: string; label?: string }) {
  const ready = useSyncExternalStore(subscribe, hasVoice, () => false);
  const now = useRef<SpeechSynthesisUtterance | null>(null);
  const stop = () => {
    if (!now.current) return false;
    now.current = null;
    window.speechSynthesis.cancel();
    return true;
  };
  useEffect(() => () => void stop(), []);
  const say = useCallback(() => {
    if (stop()) return;
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice?.lang ?? 'en-GB';
    u.rate = 0.85;
    u.onend = u.onerror = () => {
      if (now.current === u) now.current = null;
    };
    window.speechSynthesis.cancel();
    now.current = u;
    window.speechSynthesis.speak(u);
  }, [text]);
  if (!ready) return null;
  return (
    <button type="button" className={label ? 'speak has-label' : 'speak'} onClick={say} aria-label={label ? undefined : `Nghe: ${text}`} title="Nghe đọc">
      <Volume2Icon aria-hidden="true" />
      {label}
    </button>
  );
}
