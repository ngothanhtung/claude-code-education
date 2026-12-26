'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeftIcon, ChevronRightIcon, HouseIcon } from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { classHref, getGrade, getLesson, getSubject, getTopic, subjectHref, topicHref, lessonHref } from '@/lib/lessons';
import { experimentHref, LABS_HREF, locateLab } from '@/lib/labs';
import { locate, neighbours } from '@/lib/locate';

/**
 * Thanh trên cùng, dính khi cuộn, có ở mọi trang. Trả lời "đang ở đâu": đường dẫn từ lớp tới bài,
 * và bài trước / bài sau. Đây là breadcrumb duy nhất của hệ thống, các trang không tự vẽ thêm.
 */
export function SiteHeader() {
  const path = usePathname() ?? '/';
  const here = locate(path);
  const inLab = locateLab(path);
  const crumbs: { label: string; href: string }[] = [];
  if (here.grade) crumbs.push({ label: getGrade(here.grade).title, href: classHref(here.grade) });
  if (here.subject) crumbs.push({ label: getSubject(here.subject).title, href: subjectHref(here.subject) });
  if (here.topic) crumbs.push({ label: getTopic(here.topic).title, href: topicHref(here.topic) });
  if (here.lesson) crumbs.push({ label: getLesson(here.lesson).nav, href: lessonHref(here.lesson) });
  if (inLab) crumbs.push({ label: 'Phòng thí nghiệm', href: LABS_HREF });
  if (inLab?.lab && inLab.experiment) {
    crumbs.push({ label: `${inLab.lab.title}: ${inLab.experiment.title}`, href: experimentHref(inLab.lab.slug, inLab.experiment.slug) });
  }
  const { prev, next } = here.lesson ? neighbours(here.lesson) : {};

  return (
    <header data-slot="site-header" className="site-header">
      <SidebarTrigger aria-label="Thu gọn hoặc mở mục lục" title="Thu gọn hoặc mở mục lục (Ctrl/⌘ + B)" />
      <nav className="site-crumbs" aria-label="Vị trí">
        <ol>
          <li>
            <Link href="/" aria-label="Trang chủ" title="Trang chủ">
              <HouseIcon size={16} />
            </Link>
          </li>
          {crumbs.map((c, i) => (
            <li key={c.href}>
              <ChevronRightIcon size={14} aria-hidden="true" />
              {i === crumbs.length - 1 ? <span aria-current="page">{c.label}</span> : <Link href={c.href}>{c.label}</Link>}
            </li>
          ))}
        </ol>
      </nav>
      {here.lesson && (
        <nav className="site-steps" aria-label="Bài trước, bài sau">
          {prev && (
            <Link href={lessonHref(prev.slug)} title={`Bài trước: ${prev.title}`} aria-label={`Bài trước: ${prev.title}`}>
              <ChevronLeftIcon size={16} />
              <span>{prev.nav}</span>
            </Link>
          )}
          {next && (
            <Link href={lessonHref(next.slug)} title={`Bài sau: ${next.title}`} aria-label={`Bài sau: ${next.title}`}>
              <span>{next.nav}</span>
              <ChevronRightIcon size={16} />
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
