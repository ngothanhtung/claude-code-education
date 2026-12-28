import { lessonHref, type LessonSlug } from './lessons';

/** Các tiết của một Unit, đúng thứ tự trong SGK Global Success */
export const PERIODS = [
  { id: 'getting-started', name: 'Getting Started', vi: 'Hội thoại mở đầu' },
  { id: 'a-closer-look-1', name: 'A Closer Look 1', vi: 'Từ vựng và phát âm' },
  { id: 'a-closer-look-2', name: 'A Closer Look 2', vi: 'Ngữ pháp' },
  { id: 'communication', name: 'Communication', vi: 'Giao tiếp' },
  { id: 'skills-1', name: 'Skills 1', vi: 'Đọc và nói' },
  { id: 'skills-2', name: 'Skills 2', vi: 'Nghe và viết' },
  { id: 'looking-back', name: 'Looking Back', vi: 'Ôn lại' },
] as const;

/** Các trang của phần Bài học; trang đầu (id rỗng) là trang của chính Unit */
export const BOOK_PARTS = [
  { id: '', name: 'Glossary', vi: 'Bảng từ của Unit' },
  ...PERIODS,
  { id: 'project', name: 'Project', vi: 'Dự án' },
] as const;

/** Các trang của phần Luyện tập thêm */
export const EXTRA_PARTS = [
  { id: 'luyen-them', name: 'Đọc và nghe' },
  { id: 'tu-vung', name: 'Từ vựng' },
  { id: 'phat-am', name: 'Phát âm' },
  { id: 'ngu-phap', name: 'Ngữ pháp' },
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
