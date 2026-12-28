'use client';

import { useMemo, useState, type ReactNode } from 'react';
import LessonLayout from '@/components/LessonLayout';
import type { RuleItem } from '@/components/Notebook';
import { useExercises, type Exercises } from '@/hooks/useExercises';
import { useReveal, type Reveal } from '@/hooks/useReveal';
import {
  readRhythm, readSort, readSteps, readStress, readTunes, sentenceOptions, soundOptions,
  type Option, type SentenceExercise, type SoundExercise, type Word,
} from '@/lib/english';
import { getLesson, type LessonSlug } from '@/lib/lessons';
import Speak from './Speak';
import { AnswerBox, En, WordTable } from './parts';

/** Phần đang mở của Unit (xem UnitLesson) */
interface UnitPart {
  slug: LessonSlug;
  tabs: ReactNode;
  /** tên phần: Từ vựng, Phát âm, Ngữ pháp */
  part: string;
}

/** Phần chung của ba phần trong bài Tiếng Anh: đề bài, chọn đáp án, vở bài giải (không có mô phỏng); chọn đúng thì hiện bài giải */
function Shell<P>({ slug, tabs, part, ex, sim, dang, de, options, why, rules, solution, media, listen }: UnitPart & {
  ex: Exercises<P>;
  sim: Reveal;
  dang: string;
  de: string;
  options: Option[];
  why: string;
  rules: RuleItem[];
  solution: ReactNode;
  media?: ReactNode;
  /** nút nghe, chỉ hiện khi nghe không làm lộ đáp án */
  listen?: ReactNode;
}) {
  const [answer, setAnswer] = useState<{ of: P; i: number } | null>(null);
  const picked = answer && answer.of === ex.params ? answer.i : null;
  const key = options.findIndex((o) => o.ok);
  const show = sim.revealed;
  const pick = (i: number) => {
    setAnswer({ of: ex.params, i });
    if (options[i].ok && !show) sim.toggleReveal();
  };

  return (
    <LessonLayout
      slug={slug}
      still
      tabs={tabs}
      intro={getLesson(slug).summary}
      sideTitle={part}
      sim={sim}
      exercises={ex}
      panelTitle="Trả lời"
      problem={
        <>
          <p><span className="en-kind">{dang}</span></p>
          {de.split('\n').map((l) => <p key={l}><En text={l} /></p>)}
          {listen && <div className="en-listen">{listen}</div>}
        </>
      }
      media={media}
      fields={<AnswerBox options={options} picked={picked} show={show} why={why} onPick={pick} />}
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

/** Phần Từ vựng, Ngữ pháp: chọn câu hoặc từ đúng, bài giải từng bước */
export function SentenceLesson({ exercises, rules, words, ...unit }: UnitPart & {
  exercises: readonly SentenceExercise[];
  rules: RuleItem[];
  words?: Word[];
}) {
  const ex = useExercises(exercises);
  const q = ex.params;
  const { notes, last } = useMemo(() => readSteps(q.buoc), [q]);
  const options = useMemo(() => sentenceOptions(q), [q]);
  const sim = useReveal(q);
  const show = sim.revealed;

  return (
    <Shell
      {...unit} ex={ex} sim={sim} dang={q.dang} de={q.de} options={options} why={q.vi} rules={rules}
      listen={show && <Speak text={last} label="Nghe câu hoàn chỉnh" />}
      media={words && <WordTable words={words} title="Từ vựng của Unit" used={show ? last : ''} />}
      solution={notes.map((note, i) => (
        <div key={i}>
          <p>{i + 1}. <En text={note} hide={!show} /></p>
          {i === notes.length - 1 && <p className="en-line" lang="en">{show ? last : <span className="blank">?</span>}</p>}
        </div>
      ))}
    />
  );
}

const KIND = { xep: 'Phân biệt âm', 'trong-am': 'Trọng âm của từ', nhip: 'Nhịp và trọng âm của câu', 'ngu-dieu': 'Ngữ điệu' } as const;

/** Phần Phát âm: cột âm, trọng âm, nhịp câu, ngữ điệu */
export function SoundLesson({ exercises, rules, ...unit }: UnitPart & { exercises: readonly SoundExercise[]; rules: RuleItem[] }) {
  const ex = useExercises(exercises);
  const q = ex.params;
  const options = useMemo(() => soundOptions(q), [q]);
  const view = useMemo(() => {
    if (q.kieu === 'xep') {
      const { cols, words } = readSort(q);
      return {
        say: words.map((w) => w.word),
        lines: words.map((w) => [w.mark, w.ipa, cols[w.col]]),
      };
    }
    if (q.kieu === 'trong-am') {
      const words = readStress(q);
      return {
        say: words.map((w) => w.word),
        lines: words.map((w) => [w.word, w.ipa, `trọng âm ở âm tiết thứ ${w.at + 1}`]),
      };
    }
    if (q.kieu === 'nhip') {
      const words = readRhythm(q);
      const text = words.map((w) => w.map((s) => s.text).join('')).join(' ');
      return {
        say: [text],
        lines: [[text, '', `nhấn: ${words.filter((w) => w.some((s) => s.hit)).map((w) => w.map((s) => s.text).join('').replace(/[.,?!]/g, '')).join(', ')}`]],
      };
    }
    const tunes = readTunes(q);
    return {
      // giọng máy không thể hiện chắc chắn ngữ điệu nên không cho nghe
      say: [],
      lines: tunes.map((s) => [s.text, '', s.up ? 'lên giọng ở cuối câu' : 'xuống giọng ở cuối câu']),
    };
  }, [q]);
  const sim = useReveal(q);
  const show = sim.revealed;

  return (
    <Shell
      {...unit} ex={ex} sim={sim} dang={KIND[q.kieu]} de={q.de} options={options} why={q.vi} rules={rules}
      listen={view.say.length > 0 && view.say.map((w) => <Speak key={w} text={w} label={w} />)}
      solution={view.lines.map(([word, ipa, what]) => (
        <p key={word}><En text={`**${word}**`} />{ipa && <span className="ipa"> {show ? ipa : ''}</span>}{ipa ? ': ' : ' → '}{show ? what : <span className="blank">?</span>}</p>
      ))}
    />
  );
}
