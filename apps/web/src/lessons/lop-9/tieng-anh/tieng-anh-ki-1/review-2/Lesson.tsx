'use client';

import ReviewLesson from '@/components/english/ReviewLesson';
import { BOOK } from './bai-hoc';
import { TEXT } from './sach';

export default function Review2Lesson() {
  return <ReviewLesson slug="review-2" book={BOOK} text={TEXT} />;
}
