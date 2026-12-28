'use client';

import UnitLesson from '@/components/english/UnitLesson';
import { LECTURE } from './bai-hoc';
import { EXERCISES as WORD_EXERCISES } from './tu-vung/exercises';
import * as words from './tu-vung/notes';
import { EXERCISES as SOUND_EXERCISES } from './phat-am/exercises';
import * as sounds from './phat-am/notes';
import { EXERCISES as GRAMMAR_EXERCISES } from './ngu-phap/exercises';
import * as grammar from './ngu-phap/notes';

export default function Unit12Lesson() {
  return (
    <UnitLesson
      slug="unit-12"
      lecture={LECTURE}
      vocabulary={{ title: words.TITLE, exercises: WORD_EXERCISES, rules: words.RULES, words: words.WORDS }}
      pronunciation={{ title: sounds.TITLE, exercises: SOUND_EXERCISES, rules: sounds.RULES }}
      grammar={{ title: grammar.TITLE, exercises: GRAMMAR_EXERCISES, rules: grammar.RULES }}
    />
  );
}
