'use client';

import UnitLesson from '@/components/english/UnitLesson';
import type { UnitPartId } from '@/lib/unit-parts';
import { BOOK } from './bai-hoc';
import { WORK } from './bai-lam';
import { GLOSSARY } from './bang-tu';
import { LECTURE } from './luyen-them';
import { TEXT } from './sach';
import { PICTURES } from './tranh';
import { EXERCISES as WORD_EXERCISES } from './tu-vung/exercises';
import * as words from './tu-vung/notes';
import { EXERCISES as SOUND_EXERCISES } from './phat-am/exercises';
import * as sounds from './phat-am/notes';
import { EXERCISES as GRAMMAR_EXERCISES } from './ngu-phap/exercises';
import * as grammar from './ngu-phap/notes';

export default function Unit12Lesson({ part }: { part?: UnitPartId }) {
  return (
    <UnitLesson
      slug="unit-12"
      part={part}
      book={BOOK}
      text={TEXT}
      pictures={PICTURES}
      work={WORK}
      glossary={GLOSSARY}
      lecture={LECTURE}
      vocabulary={{ title: words.TITLE, exercises: WORD_EXERCISES, rules: words.RULES, words: words.WORDS }}
      pronunciation={{ title: sounds.TITLE, exercises: SOUND_EXERCISES, rules: sounds.RULES }}
      grammar={{ title: grammar.TITLE, exercises: GRAMMAR_EXERCISES, rules: grammar.RULES }}
    />
  );
}
