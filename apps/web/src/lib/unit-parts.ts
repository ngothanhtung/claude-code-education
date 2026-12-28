import { lessonHref, type LessonSlug } from './lessons';

/** Các tiết của một Unit, đúng thứ tự trong SGK Global Success */
export const PERIODS = [
  { id: 'getting-started', name: 'Getting Started' },
  { id: 'a-closer-look-1', name: 'A Closer Look 1' },
  { id: 'a-closer-look-2', name: 'A Closer Look 2' },
  { id: 'communication', name: 'Communication' },
  { id: 'skills-1', name: 'Skills 1' },
  { id: 'skills-2', name: 'Skills 2' },
  { id: 'looking-back', name: 'Looking Back' },
] as const;

/** Các trang của phần Bài học; trang đầu (id rỗng) là trang của chính Unit */
export const BOOK_PARTS = [
  { id: '', name: 'Glossary' },
  ...PERIODS,
  { id: 'project', name: 'Project' },
] as const;

/** Các trang của phần Luyện tập thêm */
export const EXTRA_PARTS = [
  { id: 'luyen-them', name: 'Reading and Listening' },
  { id: 'tu-vung', name: 'Vocabulary' },
  { id: 'phat-am', name: 'Pronunciation' },
  { id: 'ngu-phap', name: 'Grammar' },
] as const;

export type BookPartId = (typeof BOOK_PARTS)[number]['id'];
export type ExtraPartId = (typeof EXTRA_PARTS)[number]['id'];
export type UnitPartId = BookPartId | ExtraPartId;

const ALL: readonly { id: UnitPartId; name: string }[] = [...BOOK_PARTS, ...EXTRA_PARTS];

/** Các đoạn đường dẫn sau unit-N, cho generateStaticParams */
export const unitPartParams = () => ALL.filter((p) => p.id).map((p) => ({ phan: p.id }));

/** Phần có đường dẫn riêng (không tính trang đầu của Unit) */
export const unitPart = (id: string) => (id ? ALL.find((p) => p.id === id) : undefined);

export const unitPartHref = (slug: LessonSlug, id: UnitPartId) => (id ? `${lessonHref(slug)}/${id}` : lessonHref(slug));
