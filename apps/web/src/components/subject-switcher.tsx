'use client';

import Link from 'next/link';
import { Fragment } from 'react';
import { CheckIcon, ChevronsUpDownIcon } from 'lucide-react';
import { SUBJECT_ICON } from '@/components/subject-icons';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar';
import { GRADES, getGrade, getSubject, lessonCountOfSubject, subjectHref, subjectsOf, type SubjectId } from '@/lib/lessons';

/** Ô đổi môn ở đầu sidebar: hiện môn đang xem, bấm để chọn môn khác (xếp theo lớp) */
export function SubjectSwitcher({ subject }: { subject: SubjectId }) {
  const { isMobile } = useSidebar();
  const s = getSubject(subject);
  const name = `${s.title} ${getGrade(s.grade).no}`;
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              variant="outline"
              className="h-10 font-semibold"
              tooltip={`${name} – đổi môn`}
              aria-label={`Đang xem ${name}, bấm để đổi môn`}
            >
              {SUBJECT_ICON[subject]}
              <span>{name}</span>
              <ChevronsUpDownIcon className="ml-auto opacity-50" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side={isMobile ? 'bottom' : 'right'} className="min-w-56" data-own-keys="">
            {GRADES.map((g, i) => (
              <Fragment key={g.id}>
                {i > 0 && <DropdownMenuSeparator />}
                <DropdownMenuLabel>{g.title}</DropdownMenuLabel>
                {subjectsOf(g.id).map((x) => (
                  <DropdownMenuItem key={x.id} asChild>
                    <Link href={subjectHref(x.id)} aria-current={x.id === subject ? 'true' : undefined}>
                      {SUBJECT_ICON[x.id]}
                      <span>{x.title}</span>
                      <span className="ml-auto text-xs opacity-60">{lessonCountOfSubject(x.id)} bài</span>
                      {x.id === subject ? <CheckIcon /> : <span className="size-4" />}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </Fragment>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
