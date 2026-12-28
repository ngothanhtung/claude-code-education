'use client';

import { SoundLesson } from '@/components/english/EnglishLesson';
import { EXERCISES } from './exercises';
import { RULES } from './notes';

export default function Unit10PronunciationLesson() {
  return <SoundLesson slug="unit-10-phat-am" exercises={EXERCISES} rules={RULES} />;
}
