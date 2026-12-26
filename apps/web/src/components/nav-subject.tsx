'use client';

import Link from 'next/link';
import { ChevronRightIcon } from 'lucide-react';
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
import { lessonsOf, topicsOf, type SubjectId, type TopicId, lessonHref } from '@/lib/lessons';

/**
 * Các bài học của môn đang xem, chỉ hai tầng: chủ đề (thu gọn được) → bài học.
 */
export function NavSubject({ subject, topic, lesson }: { subject: SubjectId; topic?: TopicId; lesson?: string }) {
  const { state, isMobile, setOpen } = useSidebar();
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Các bài học</SidebarGroupLabel>
      <SidebarMenu>
        {topicsOf(subject).map((t) => {
          // trang môn: mở hết; trang chủ đề, trang bài: chỉ mở chủ đề đang xem
          const open = !topic || topic === t.id;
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
