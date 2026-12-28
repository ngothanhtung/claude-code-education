'use client';

import { SentenceLesson } from '@/components/english/EnglishLesson';
import { EXERCISES } from './exercises';
import { RULES } from './notes';

export default function Unit8GrammarLesson() {
  return <SentenceLesson slug="unit-8-ngu-phap" exercises={EXERCISES} rules={RULES} />;
}
