'use client';

import ReviewLesson from '@/components/english/ReviewLesson';
import { BOOK } from './bai-hoc';
import { TEXT } from './sach';

export default function Review4Lesson() {
  return <ReviewLesson slug="review-4" book={BOOK} text={TEXT} />;
}
