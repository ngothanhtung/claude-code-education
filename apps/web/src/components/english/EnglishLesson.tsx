'use client';

import { useMemo, useState, type ReactNode } from 'react';
import type p5 from 'p5';
import LessonLayout from '@/components/LessonLayout';
import { playLabels } from '@/components/Controls';
import type { RuleItem } from '@/components/Notebook';
import { useExercises, type Exercises } from '@/hooks/useExercises';
import { useSimulation, type Simulation } from '@/hooks/useSimulation';
import { drawRhythm, drawSentence, drawSort, drawStress, drawTunes } from '@/lib/draw/english';
import {
  readRhythm, readSort, readStages, readStress, readTunes, sentenceOf, sentenceOptions, soundOptions,
  type Option, type SentenceExercise, type SoundExercise, type Word,
} from '@/lib/english';
import type { LessonSlug } from '@/lib/lessons';
import Speak from './Speak';
import { AnswerBox, En, WordTable } from './parts';

/** Phần chung của mọi bài Tiếng Anh: đề bài, chọn đáp án, vở bài giải */
function Shell<P>({ slug, ex, sim, dang, de, options, why, rules, draw, label, labels, unit, solution, media, listen }: {
  slug: LessonSlug;
  ex: Exercises<P>;
  sim: Simulation;
  dang: string;
  de: string;
  options: Option[];
  why: string;
  rules: RuleItem[];
  draw: (p: p5) => void;
  label: string;
  labels: ReturnType<typeof playLabels>;
  unit: { name: string; total: number };
  solution: ReactNode;
  media?: ReactNode;
  /** nút nghe, chỉ hiện khi nghe không làm lộ đáp án */
  listen?: ReactNode;
}) {
  const [answer, setAnswer] = useState<{ of: P; i: number } | null>(null);
  const picked = answer && answer.of === ex.params ? answer.i : null;
  const key = options.findIndex((o) => o.ok);
  const show = sim.revealed;

  return (
    <LessonLayout
      slug={slug}
      sim={sim}
      exercises={ex}
      panelTitle="Trả lời"
      problem={
        <>
          <p><span className="en-kind">{dang}</span></p>
          {de.split('\n').map((l) => <p key={l}><En text={l} /></p>)}
        </>
      }
      draw={draw}
      canvasLabel={label}
      playLabels={labels}
      readout={[
        { label: unit.name, value: `${Math.min(unit.total, Math.ceil(sim.t - 1e-9))}/${unit.total}`, tone: 'time' },
        { label: 'Em chọn', value: picked === null ? '–' : 'ABCD'[picked], tone: picked === null ? 'plain' : options[picked].ok ? 'b' : 'a' },
        { label: 'Đáp án', value: show || picked === key ? 'ABCD'[key] : '?', tone: 'b' },
      ]}
      media={<>{listen && <div className="en-listen">{listen}</div>}{media}</>}
      fields={<AnswerBox options={options} picked={picked} show={show} why={why} onPick={(i) => setAnswer({ of: ex.params, i })} />}
      solution={
        <>
          {solution}
          <p className="answer">
            <span className="u">Đáp án:</span>{' '}
            {show ? <mark className="hl hl-wrap" lang="en">{'ABCD'[key]}. <En text={options[key].text} /></mark> : <span className="blank">?</span>}
          </p>
        </>
      }
      rules={rules}
    />
  );
}

const STEP_LABELS = playLabels('Chạy từng bước', 'Chạy tiếp', 'Chạy lại');

/** Bài Từ vựng, Ngữ pháp: câu biến đổi từng bước */
export function SentenceLesson({ slug, exercises, rules, words }: {
  slug: LessonSlug;
  exercises: readonly SentenceExercise[];
  rules: RuleItem[];
  words?: Word[];
}) {
  const ex = useExercises(exercises);
  const q = ex.params;
  const stages = useMemo(() => readStages(q.buoc), [q]);
  const options = useMemo(() => sentenceOptions(q), [q]);
  const n = stages.length - 1;
  const sim = useSimulation({ total: n, defaultDuration: n * 6, resetOn: q });
  const show = sim.revealed;
  const last = sentenceOf(stages[n]);

  return (
    <Shell
      slug={slug} ex={ex} sim={sim} dang={q.dang} de={q.de} options={options} why={q.vi} rules={rules}
      draw={(p) => drawSentence(p, { stages, t: sim.t })}
      label={`Các từ trong câu được đánh dấu, thêm, bớt hoặc đổi chỗ qua ${n} bước.`}
      labels={STEP_LABELS}
      unit={{ name: 'Bước', total: n }}
      listen={show && <Speak text={last} label="Nghe câu hoàn chỉnh" />}
      media={words && <WordTable words={words} title="Từ vựng của Unit" used={show ? last : ''} />}
      solution={stages.slice(1).map((s, i) => (
        <div key={i}>
          <p>{i + 1}. <En text={s.note} hide={!show} /></p>
          {i === n - 1 && <p className="en-line" lang="en">{show ? last : <span className="blank">?</span>}</p>}
        </div>
      ))}
    />
  );
}

const KIND = { xep: 'Phân biệt âm', 'trong-am': 'Trọng âm của từ', nhip: 'Nhịp và trọng âm của câu', 'ngu-dieu': 'Ngữ điệu' } as const;
const SOUND_LABELS = {
  xep: playLabels('Xếp vào cột âm', 'Xếp tiếp', 'Xếp lại'),
  'trong-am': playLabels('Hiện trọng âm', 'Hiện tiếp', 'Xem lại'),
  nhip: playLabels('Gõ nhịp', 'Gõ tiếp', 'Gõ lại'),
  'ngu-dieu': playLabels('Vẽ ngữ điệu', 'Vẽ tiếp', 'Vẽ lại'),
};

/** Bài Phát âm: cột âm, trọng âm, nhịp câu, ngữ điệu */
export function SoundLesson({ slug, exercises, rules }: { slug: LessonSlug; exercises: readonly SoundExercise[]; rules: RuleItem[] }) {
  const ex = useExercises(exercises);
  const q = ex.params;
  const options = useMemo(() => soundOptions(q), [q]);
  const view = useMemo(() => {
    if (q.kieu === 'xep') {
      const { cols, words } = readSort(q);
      return {
        total: words.length, unit: 'Từ', label: `Bốn từ được xếp vào các cột âm ${cols.join(', ')}.`,
        draw: (p: p5, t: number) => drawSort(p, { cols, words, t }),
        say: words.map((w) => w.word),
        lines: words.map((w) => [w.mark, w.ipa, cols[w.col]]),
      };
    }
    if (q.kieu === 'trong-am') {
      const words = readStress(q);
      return {
        total: words.length, unit: 'Từ', label: 'Mỗi từ tách thành các âm tiết, bong bóng to là âm tiết mang trọng âm.',
        draw: (p: p5, t: number) => drawStress(p, { words, t }),
        say: words.map((w) => w.word),
        lines: words.map((w) => [w.word, w.ipa, `trọng âm ở âm tiết thứ ${w.at + 1}`]),
      };
    }
    if (q.kieu === 'nhip') {
      const words = readRhythm(q);
      const text = words.map((w) => w.map((s) => s.text).join('')).join(' ');
      return {
        total: 2, unit: 'Phần', label: 'Các âm tiết được nhấn rơi vào những phách đều nhau.',
        draw: (p: p5, t: number) => drawRhythm(p, { words, t }),
        say: [text],
        lines: [[text, '', `nhấn: ${words.filter((w) => w.some((s) => s.hit)).map((w) => w.map((s) => s.text).join('').replace(/[.,?!]/g, '')).join(', ')}`]],
      };
    }
    const tunes = readTunes(q);
    return {
      total: tunes.length, unit: 'Câu', label: 'Đường cao độ đi lên hoặc đi xuống ở cuối câu.',
      draw: (p: p5, t: number) => drawTunes(p, { tunes, t }),
      // giọng máy không thể hiện chắc chắn ngữ điệu nên không cho nghe
      say: [],
      lines: tunes.map((s) => [s.text, '', s.up ? 'lên giọng ở cuối câu' : 'xuống giọng ở cuối câu']),
    };
  }, [q]);
  const sim = useSimulation({ total: view.total, defaultDuration: view.total * 3, resetOn: q });
  const show = sim.revealed;

  return (
    <Shell
      slug={slug} ex={ex} sim={sim} dang={KIND[q.kieu]} de={q.de} options={options} why={q.vi} rules={rules}
      draw={(p) => view.draw(p, sim.t)}
      label={view.label}
      labels={SOUND_LABELS[q.kieu]}
      unit={{ name: view.unit, total: view.total }}
      listen={view.say.length > 0 && view.say.map((w) => <Speak key={w} text={w} label={w} />)}
      solution={view.lines.map(([word, ipa, what]) => (
        <p key={word}><En text={`**${word}**`} />{ipa && <span className="ipa"> {show ? ipa : ''}</span>}{ipa ? ': ' : ' → '}{show ? what : <span className="blank">?</span>}</p>
      ))}
    />
  );
}
