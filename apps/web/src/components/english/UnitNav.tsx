import type { ReactNode } from 'react';
import Link from 'next/link';
import type { LessonSlug } from '@/lib/lessons';
import { BOOK_PARTS, EXTRA_PARTS, unitPartHref, type UnitPartId } from '@/lib/unit-parts';

/** Mục lục của Unit ở cột trái, giống nhau trên mọi trang: các tiết của SGK, bên dưới là phần Luyện tập thêm.
 *  `children`: các mục trong trang đang mở, đứng ngay dưới tên trang đó */
export default function UnitNav({ slug, part, children }: { slug: LessonSlug; part: UnitPartId; children?: ReactNode }) {
  const item = (p: { id: UnitPartId; name: string }) => (
    <li key={p.id}>
      <Link href={unitPartHref(slug, p.id)} aria-current={p.id === part ? 'page' : undefined}>
        {p.name}
      </Link>
      {p.id === part && children}
    </li>
  );
  return (
    <nav className="lecture-nav" aria-label="Unit contents" lang="en">
      <ol>{BOOK_PARTS.map(item)}</ol>
      <h2 id="them-nav">More practice</h2>
      <ol aria-labelledby="them-nav">{EXTRA_PARTS.map(item)}</ol>
    </nav>
  );
}
