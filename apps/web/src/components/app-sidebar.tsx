'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react';
import { BackpackIcon, BookOpenIcon, ExternalLinkIcon, FlaskConicalIcon, GraduationCapIcon, SearchIcon } from 'lucide-react';
import { NavMain, type NavItem } from '@/components/nav-main';
import { NavReview, NavSubject } from '@/components/nav-subject';
import { LessonSlot } from '@/components/LessonSidebar';
import { SUBJECT_ICON } from '@/components/subject-icons';
import { SubjectSwitcher } from '@/components/subject-switcher';
import { TOOLS, type ToolId } from '@/components/tools-context';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  GRADES, LESSONS, classHref, getGrade, getSubject, getTopic, subjectHref, subjectsOf, type GradeId, lessonHref,
} from '@/lib/lessons';
import { LABS_HREF } from '@/lib/labs';
import { locate } from '@/lib/locate';

/**
 * Mục lục toàn hệ thống (shadcn/ui sidebar, thu gọn còn dải icon). Từ trên xuống:
 *  1. Logo, ô tìm bài
 *  2. Ô đổi môn (SubjectSwitcher)
 *  3. Bài đang mở: bài tập 1…5 và dạng đề (LessonSlot, do trang bài học vẽ vào)
 *  4. Các bài học của môn: chủ đề → bài (NavSubject), và đề ôn tập cuối kì (NavReview). Ngoài trang chủ và trang lớp thì là lớp → môn (NavMain)
 *  5. Đáy: Phòng thí nghiệm, rồi công cụ (Bảng tuần hoàn, Máy tính) mở trong tab mới
 */

const GRADE_ICON: Record<GradeId, ReactNode> = {
  'lop-5': <BackpackIcon />,
  'lop-9': <GraduationCapIcon />,
};

/** Bỏ dấu tiếng Việt để tìm không cần gõ dấu */
const plain = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/** Công cụ bản toàn trang, mở trong tab mới (nút tròn trong bài học vẫn mở cửa sổ nổi) */
function ToolItem({ tool, href }: { tool: ToolId; href: string }) {
  const { label, icon: Icon } = TOOLS[tool];
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild tooltip={`${label} (tab mới)`}>
        <a href={href} target="_blank" rel="noopener">
          <Icon />
          <span>{label}</span>
          <ExternalLinkIcon className="ml-auto opacity-50" aria-label="mở trong tab mới" />
        </a>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function AppSidebar(props: ComponentProps<typeof Sidebar>) {
  const path = usePathname() ?? '/';
  const router = useRouter();
  const { setOpen, setOpenMobile } = useSidebar();
  const here = useMemo(() => locate(path), [path]);
  const [query, setQuery] = useState('');

  // màn hình hẹp: bắt đầu ở dạng dải icon để hình minh họa đủ rộng (nhãn "Bài tập…" cạnh Đề bài mở lại sidebar)
  useEffect(() => {
    if (window.innerWidth < 1200) setOpen(false);
    // chỉ xét một lần khi mở trang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // chuyển trang: đóng ngăn kéo trên điện thoại, xóa ô tìm
  useEffect(() => {
    setOpenMobile(false);
    setQuery('');
  }, [path, setOpenMobile]);

  const q = plain(query.trim());
  const hits = useMemo(
    () =>
      q
        ? LESSONS.filter((l) => {
            const t = getTopic(l.topic);
            const s = getSubject(t.subject);
            return plain(`${l.title} ${l.nav} ${l.summary} ${t.title} ${s.title} ${getGrade(s.grade).title}`).includes(q);
          })
        : [],
    [q],
  );

  const content: NavItem[] = GRADES.map((g) => ({
    title: g.title,
    url: classHref(g.id),
    icon: GRADE_ICON[g.id],
    isActive: here.grade === g.id,
    items: subjectsOf(g.id).map((s) => ({
      title: s.title,
      url: subjectHref(s.id),
      icon: SUBJECT_ICON[s.id],
    })),
  }));

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader data-own-keys="">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="SimBook – chọn lớp" isActive={path === '/'}>
              <Link href="/">
                <span className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <BookOpenIcon className="size-4" />
                </span>
                <span className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">SimBook</span>
                  <span className="truncate text-xs">Vở mô phỏng</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="relative group-data-[collapsible=icon]:hidden">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-50" />
          <SidebarInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && hits[0]) router.push(lessonHref(hits[0].slug));
            }}
            placeholder="Tìm bài: khúc xạ, alkane…"
            aria-label="Tìm bài"
            className="pl-8"
          />
        </div>
        {here.subject && <SubjectSwitcher subject={here.subject} />}
      </SidebarHeader>

      <SidebarContent data-own-keys="">
        {q ? (
          <SidebarGroup>
            <SidebarGroupLabel>Kết quả tìm ({hits.length})</SidebarGroupLabel>
            <SidebarMenu>
              {hits.length === 0 && <p className="px-2 py-1 text-sm text-muted-foreground">Không có bài nào khớp “{query.trim()}”</p>}
              {hits.map((l) => {
                const t = getTopic(l.topic);
                const s = getSubject(t.subject);
                return (
                  <SidebarMenuItem key={l.slug}>
                    <SidebarMenuButton asChild isActive={here.lesson === l.slug} className="h-auto py-1.5">
                      <Link href={lessonHref(l.slug)}>
                        {SUBJECT_ICON[s.id]}
                        <span className="grid leading-tight">
                          <span>{l.title}</span>
                          <span className="text-xs text-muted-foreground">
                            {s.title} {getGrade(s.grade).no} · {t.title}
                          </span>
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ) : (
          <>
            {here.lesson && <LessonSlot />}
            {here.subject ? (
              <>
                {!here.lesson && <NavReview subject={here.subject} review={here.review} exam={here.exam} />}
                <NavSubject subject={here.subject} topic={here.topic} lesson={here.lesson} closed={here.review} />
                {here.lesson && <NavReview subject={here.subject} />}
              </>
            ) : (
              <NavMain key={here.grade ?? 'home'} label="Lớp và môn học" items={content} />
            )}
          </>
        )}
      </SidebarContent>

      <SidebarFooter data-own-keys="" className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Phòng thí nghiệm" isActive={path.startsWith(LABS_HREF)}>
              <Link href={LABS_HREF} aria-current={path === LABS_HREF ? 'page' : undefined}>
                <FlaskConicalIcon />
                <span>Phòng thí nghiệm</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <ToolItem tool="periodicTable" href="/bang-tuan-hoan" />
          <ToolItem tool="calculator" href="/may-tinh" />
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
