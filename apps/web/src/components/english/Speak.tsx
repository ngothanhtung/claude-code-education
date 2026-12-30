'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SquareIcon, Volume2Icon } from 'lucide-react';
import { audioUrl, type Line, type Voice } from '@/lib/speech';

/** Tốc độ phát: Polly đọc khoảng 170 từ mỗi phút, hơi nhanh với lớp 9 */
export const RATE = 0.9;

/** Dùng chung một thẻ audio cho cả trang: bấm nút khác thì đoạn đang đọc dừng, và Safari cho phát nối tiếp nhiều đoạn */
let player: HTMLAudioElement | null = null;
/** dừng đoạn đang đọc và trả nút của nó về trạng thái đầu */
let stopCurrent: (() => void) | null = null;

/** Giọng tiếng Anh của máy. Chrome nạp danh sách giọng sau lần hỏi đầu tiên, nên chờ một chút nếu danh sách còn trống */
async function deviceVoice() {
  const synth = window.speechSynthesis as SpeechSynthesis | undefined;
  if (!synth) return undefined;
  if (!synth.getVoices().length) {
    await new Promise<void>((ready) => {
      const timer = window.setTimeout(ready, 1000);
      synth.addEventListener('voiceschanged', () => { window.clearTimeout(timer); ready(); }, { once: true });
    });
  }
  const voices = synth.getVoices().filter((v) => /^en\b/i.test(v.lang));
  return voices.find((v) => /GB/i.test(v.lang)) ?? voices[0];
}

/** Không tải được tệp MP3 thì đọc bằng giọng tiếng Anh của máy */
function deviceSpeak(text: string, voice: SpeechSynthesisVoice, done: () => void, fail: () => void) {
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.85;
  u.onend = done;
  u.onerror = fail;
  window.speechSynthesis.speak(u);
}

/** Đang đọc tới đâu: đoạn thứ mấy, giây thứ mấy trong đoạn (-1: giọng của máy, không biết giây); null: đã dừng */
export type Progress = { line: number; time: number } | null;

/** Đọc lần lượt các đoạn, trả về hàm dừng. `onSilent`: không có giọng nào để đọc, đã dừng */
function play(lines: Line[], onEnd: () => void, onSilent: () => void, onProgress?: (p: Progress) => void) {
  stopCurrent?.();
  const audio = (player ??= new Audio());
  audio.defaultPlaybackRate = RATE;
  let live = true;
  let timer = 0;
  let frame = 0;
  const stop = () => {
    if (!live) return;
    live = false;
    window.clearTimeout(timer);
    window.cancelAnimationFrame(frame);
    audio.onended = audio.onerror = null;
    audio.pause();
    window.speechSynthesis?.cancel();
    stopCurrent = null;
    onProgress?.(null);
    onEnd();
  };
  const read = (i: number) => {
    if (!live) return;
    if (i === lines.length) return stop();
    let failed = false;
    // nghỉ một nhịp giữa hai lượt lời
    const next = () => {
      if (live) timer = window.setTimeout(() => read(i + 1), 350);
    };
    const watch = () => {
      onProgress?.({ line: i, time: audio.currentTime });
      frame = window.requestAnimationFrame(watch);
    };
    const silent = () => {
      if (!live) return;
      stop();
      onSilent();
    };
    const fail = async () => {
      if (failed || !live) return;
      failed = true;
      window.cancelAnimationFrame(frame);
      const device = await deviceVoice();
      if (!live) return;
      if (!device) return silent();
      onProgress?.({ line: i, time: -1 });
      deviceSpeak(lines[i].text, device, next, silent);
    };
    audio.onended = next;
    audio.onerror = fail;
    audio.src = audioUrl(lines[i]);
    audio.play().catch(fail);
    if (onProgress) {
      window.cancelAnimationFrame(frame);
      watch();
    }
  };
  stopCurrent = stop;
  read(0);
  return stop;
}

/** Nút loa: đọc `text` (một câu, hoặc nhiều lượt lời với giọng riêng); bấm lần nữa hoặc rời trang thì dừng. `label` là chữ trên nút */
export default function Speak({ text, voice = 'nu', label, onProgress }: {
  text: string | Line[];
  voice?: Voice;
  label?: string;
  /** gọi liên tục khi đang đọc, để chạy chữ theo giọng */
  onProgress?: (p: Progress) => void;
}) {
  const [on, setOn] = useState(false);
  const [silent, setSilent] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  useEffect(() => {
    if (!silent) return;
    const timer = window.setTimeout(() => setSilent(false), 6000);
    return () => window.clearTimeout(timer);
  }, [silent]);

  const lines = typeof text === 'string' ? [{ text, voice }] : text;
  const toggle = () => {
    if (on) return stop.current?.();
    setSilent(false);
    stop.current = play(lines, () => setOn(false), () => setSilent(true), onProgress);
    setOn(true);
  };
  const Icon = on ? SquareIcon : Volume2Icon;
  return (
    <>
      <button type="button" className={`speak${label ? ' has-label' : ''}${on ? ' is-on' : ''}`} onClick={toggle} aria-pressed={on}
        aria-label={label ? undefined : `Listen: ${lines[0].text}`} title={on ? 'Stop' : 'Listen'} data-audio={lines.map(audioUrl).join(' ')}>
        <Icon aria-hidden="true" />
        {label}
      </button>
      {silent && createPortal(
        <p className="speak-silent" role="alert" lang="en">The audio cannot be played. Check your connection and try again.</p>,
        document.body,
      )}
    </>
  );
}
