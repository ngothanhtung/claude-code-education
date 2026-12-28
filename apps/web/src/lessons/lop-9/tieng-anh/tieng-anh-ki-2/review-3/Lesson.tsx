'use client';

import ReviewLesson from '@/components/english/ReviewLesson';
import { BOOK } from './bai-hoc';
import { TEXT } from './sach';

export default function Review3Lesson() {
  return <ReviewLesson slug="review-3" book={BOOK} text={TEXT} />;
}
