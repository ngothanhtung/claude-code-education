'use client';

import { SentenceLesson } from '@/components/english/EnglishLesson';
import { EXERCISES } from './exercises';
import { RULES, WORDS } from './notes';

export default function Unit12VocabularyLesson() {
  return <SentenceLesson slug="unit-12-tu-vung" exercises={EXERCISES} rules={RULES} words={WORDS} />;
}
