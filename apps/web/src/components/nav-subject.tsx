'use client';

import Link from 'next/link';
import { ChevronRightIcon, ClipboardCheckIcon } from 'lucide-react';
import { TOPIC_ICON } from '@/components/topic-icons';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { REVIEW, examHref, examsOf, reviewHref, type Exam } from '@/lib/exams';
import { lessonsOf, topicsOf, type SubjectId, type TopicId, lessonHref } from '@/lib/lessons';

/** Ôn tập cuối học kì: môn có vài đề thì liệt kê, nhiều đề (Toán 5) thì chỉ dẫn tới trang danh sách */
export function NavReview({ subject, review, exam }: { subject: SubjectId; review?: boolean; exam?: Exam }) {
  const exams = examsOf(subject);
  const items = exams.length <= 4
    ? exams.map((e) => ({ href: examHref(e), label: e.nav, active: exam === e }))
    : [{ href: reviewHref(subject), label: REVIEW[subject].title, active: !!review }];
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Ôn tập</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((it) => (
          <SidebarMenuItem key={it.href}>
            <SidebarMenuButton asChild tooltip={it.label} isActive={it.active} className="h-auto min-h-8 font-medium">
              <Link href={it.href} aria-current={it.active && (exam || exams.length > 4) ? 'page' : undefined}>
                <ClipboardCheckIcon />
                <span className="leading-snug">{it.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}

/**
 * Các bài học của môn đang xem, chỉ hai tầng: chủ đề (thu gọn được) → bài học.
 */
export function NavSubject({ subject, topic, lesson, closed }: { subject: SubjectId; topic?: TopicId; lesson?: string; closed?: boolean }) {
  const { state, isMobile, setOpen } = useSidebar();
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Các bài học</SidebarGroupLabel>
      <SidebarMenu>
        {topicsOf(subject).map((t) => {
          // trang môn: mở hết; trang chủ đề, trang bài: chỉ mở chủ đề đang xem; trang ôn tập: gập hết
          const open = !closed && (!topic || topic === t.id);
          return (
            <Collapsible key={`${t.id}-${open}`} asChild defaultOpen={open} className="group/collapsible">
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    tooltip={t.title}
                    isActive={topic === t.id && !lesson}
                    className="h-auto min-h-8 font-medium"
                    onClick={(e) => {
                      // đang thu gọn còn dải icon: bấm chủ đề thì mở rộng sidebar thay vì gập mục
                      if (state === 'collapsed' && !isMobile) {
                        setOpen(true);
                        if (e.currentTarget.dataset.state === 'open') e.preventDefault();
                      }
                    }}
                  >
                    {TOPIC_ICON[t.id]}
                    <span className="leading-snug">{t.title}</span>
                    <ChevronRightIcon className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub className="mr-0 translate-x-0 pr-0">
                    {lessonsOf(t.id).map((l) => (
                      <SidebarMenuSubItem key={l.slug}>
                        <SidebarMenuSubButton
                          asChild
                          isActive={l.slug === lesson}
                          className="h-auto min-h-7 py-1 data-active:font-semibold [&>span:last-child]:whitespace-normal"
                        >
                          <Link href={lessonHref(l.slug)} aria-current={l.slug === lesson ? 'page' : undefined}>
                            <span>{l.nav}</span>
                          </Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
