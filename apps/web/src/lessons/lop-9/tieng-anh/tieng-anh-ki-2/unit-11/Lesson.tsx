'use client';

import UnitLesson from '@/components/english/UnitLesson';
import { BOOK } from './bai-hoc';
import { WORK } from './bai-lam';
import { GLOSSARY } from './bang-tu';
import { LECTURE } from './luyen-them';
import { TEXT } from './sach';
import { EXERCISES as WORD_EXERCISES } from './tu-vung/exercises';
import * as words from './tu-vung/notes';
import { EXERCISES as SOUND_EXERCISES } from './phat-am/exercises';
import * as sounds from './phat-am/notes';
import { EXERCISES as GRAMMAR_EXERCISES } from './ngu-phap/exercises';
import * as grammar from './ngu-phap/notes';

export default function Unit11Lesson() {
  return (
    <UnitLesson
      slug="unit-11"
      book={BOOK}
      text={TEXT}
      work={WORK}
      glossary={GLOSSARY}
      lecture={LECTURE}
      vocabulary={{ title: words.TITLE, exercises: WORD_EXERCISES, rules: words.RULES, words: words.WORDS }}
      pronunciation={{ title: sounds.TITLE, exercises: SOUND_EXERCISES, rules: sounds.RULES }}
      grammar={{ title: grammar.TITLE, exercises: GRAMMAR_EXERCISES, rules: grammar.RULES }}
    />
  );
}
