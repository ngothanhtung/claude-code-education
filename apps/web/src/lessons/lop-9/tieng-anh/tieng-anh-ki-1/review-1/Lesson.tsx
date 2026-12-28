'use client';

import ReviewLesson from '@/components/english/ReviewLesson';
import { BOOK } from './bai-hoc';
import { TEXT } from './sach';

export default function Review1Lesson() {
  return <ReviewLesson slug="review-1" book={BOOK} text={TEXT} />;
}
