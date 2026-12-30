'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeftIcon, ChevronRightIcon, HouseIcon } from 'lucide-react';
import AccountMenu from '@/components/account/AccountMenu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { classHref, getGrade, getLesson, getSubject, getTopic, subjectHref, topicHref, lessonHref } from '@/lib/lessons';
import { experimentHref, LABS_HREF, locateLab } from '@/lib/labs';
import { examHref, reviewHref } from '@/lib/exams';
import { unitPartHref } from '@/lib/unit-parts';
import { examNeighbours, locate, neighbours } from '@/lib/locate';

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
  if (here.lesson && here.part) crumbs.push({ label: here.part.name, href: unitPartHref(here.lesson, here.part.id) });
  if (here.subject && here.review) crumbs.push({ label: 'Ôn tập cuối kì', href: reviewHref(here.subject) });
  if (here.exam) crumbs.push({ label: here.exam.nav, href: examHref(here.exam) });
  if (inLab) crumbs.push({ label: 'Phòng thí nghiệm', href: LABS_HREF });
  if (inLab?.lab && inLab.experiment) {
    crumbs.push({ label: `${inLab.lab.title}: ${inLab.experiment.title}`, href: experimentHref(inLab.lab.slug, inLab.experiment.slug) });
  }
  const steps = (() => {
    if (here.lesson) {
      const { prev, next } = neighbours(here.lesson);
      const step = (l?: typeof prev) => l && { href: lessonHref(l.slug), nav: l.nav, title: l.title };
      return { what: 'Bài', prev: step(prev), next: step(next) };
    }
    if (here.exam) {
      const { prev, next } = examNeighbours(here.exam);
      const step = (e?: typeof prev) => e && { href: examHref(e), nav: e.nav, title: e.nav };
      return { what: 'Đề', prev: step(prev), next: step(next) };
    }
    return null;
  })();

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
      {steps && (
        <nav className="site-steps" aria-label={`${steps.what} trước, ${steps.what.toLowerCase()} sau`}>
          {steps.prev && (
            <Link href={steps.prev.href} title={`${steps.what} trước: ${steps.prev.title}`} aria-label={`${steps.what} trước: ${steps.prev.title}`}>
              <ChevronLeftIcon size={16} />
              <span>{steps.prev.nav}</span>
            </Link>
          )}
          {steps.next && (
            <Link href={steps.next.href} title={`${steps.what} sau: ${steps.next.title}`} aria-label={`${steps.what} sau: ${steps.next.title}`}>
              <span>{steps.next.nav}</span>
              <ChevronRightIcon size={16} />
            </Link>
          )}
        </nav>
      )}
      <AccountMenu />
    </header>
  );
}
