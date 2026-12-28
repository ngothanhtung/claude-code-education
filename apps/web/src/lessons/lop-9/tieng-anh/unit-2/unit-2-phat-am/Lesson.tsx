'use client';

import { SoundLesson } from '@/components/english/EnglishLesson';
import { EXERCISES } from './exercises';
import { RULES } from './notes';

export default function Unit2PronunciationLesson() {
  return <SoundLesson slug="unit-2-phat-am" exercises={EXERCISES} rules={RULES} />;
}
