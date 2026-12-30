'use client';

import { useCallback, useEffect, useState } from 'react';
import { newId } from '@/lib/log-outbox';
import type { Answer } from '@/lib/quiz';
import { expireTrial, startTrial, submitTrial, TRIAL, type Trial } from '@/lib/trial';

export type QuizMode = 'luyen-tap' | 'thi-thu';

interface Practice { answers: Record<number, Answer>; checked: number[] }

interface Saved { rev: string; mode: QuizMode; practice: Practice; trial: Trial }

const PRACTICE: Practice = { answers: {}, checked: [] };

/**
 * Bài làm của một đề: luyện tập và thi thử giữ riêng, lưu trên máy (localStorage) để tải lại trang không mất.
 * Bản lưu của đề đã sửa nội dung (`rev` khác) thì bỏ. `key` null: chưa biết ai đang làm, chưa đọc và chưa lưu.
 * Đổi `key` thì phải dựng lại component (prop `key`), nếu không bài của người trước bị lưu sang người sau.
 */
export function useQuiz(key: string | null, rev: string, minutes: number) {
  const [saved, setSaved] = useState<Saved>({ rev, mode: 'luyen-tap', practice: PRACTICE, trial: TRIAL });
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(0);

  // đọc bản lưu sau khi trang hiện (HTML dựng sẵn không biết bài làm của máy này)
  useEffect(() => {
    if (key === null) return;
    try {
      const old = JSON.parse(localStorage.getItem(key) ?? 'null') as Saved | null;
      if (old?.rev === rev && old.practice && old.trial) setSaved(old);
    } catch {
      // trình duyệt chặn lưu trữ hoặc bản lưu hỏng: làm bài mới
    }
    setNow(Date.now());
    setReady(true);
  }, [key, rev]);

  useEffect(() => {
    if (!ready || key === null) return;
    try {
      localStorage.setItem(key, JSON.stringify(saved));
    } catch {
      // không lưu được thì vẫn làm bài bình thường
    }
  }, [key, ready, saved]);

  const { mode, practice, trial } = saved;
  const running = trial.end !== null && !trial.done;

  // đồng hồ đếm ngược; hết giờ thì tự nộp
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      setSaved((s) => {
        const next = expireTrial(s.trial, t);
        return next === s.trial ? s : { ...s, trial: next };
      });
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [running]);

  const setMode = useCallback((m: QuizMode) => setSaved((s) => ({ ...s, mode: m })), []);

  const answer = useCallback((i: number, a: Answer) => setSaved((s) => {
    const part = s.mode === 'thi-thu' ? 'trial' : 'practice';
    return { ...s, [part]: { ...s[part], answers: { ...s[part].answers, [i]: a } } };
  }), []);

  const check = useCallback((i: number) => setSaved((s) => (
    s.practice.checked.includes(i) ? s : { ...s, practice: { ...s.practice, checked: [...s.practice.checked, i] } }
  )), []);

  /** Làm lại một câu trong luyện tập */
  const retry = useCallback((i: number) => setSaved((s) => {
    const answers = { ...s.practice.answers };
    delete answers[i];
    return { ...s, practice: { ...s.practice, answers, checked: s.practice.checked.filter((x) => x !== i) } };
  }), []);

  const resetPractice = useCallback(() => setSaved((s) => ({ ...s, practice: PRACTICE })), []);
  const start = useCallback(() => {
    const t = Date.now();
    setNow(t);
    const id = newId();
    setSaved((s) => ({ ...s, trial: startTrial(id, minutes, t) }));
  }, [minutes]);
  const submit = useCallback(() => {
    const t = Date.now();
    setSaved((s) => ({ ...s, trial: submitTrial(s.trial, t) }));
  }, []);
  const markLogged = useCallback(() => setSaved((s) => ({ ...s, trial: { ...s.trial, logged: true } })), []);
  const resetTrial = useCallback(() => setSaved((s) => ({ ...s, trial: TRIAL })), []);

  return {
    ready, mode, practice, trial, running,
    left: trial.end === null ? minutes * 60 : Math.max(0, Math.ceil((trial.end - now) / 1000)),
    setMode, answer, check, retry, resetPractice, start, submit, markLogged, resetTrial,
  };
}
