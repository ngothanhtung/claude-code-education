'use client';

import { createContext, useContext, useMemo, useState, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { LessonForms } from '@/components/Controls';
import { useSidebar } from '@/components/ui/sidebar';
import type { Exercises } from '@/hooks/useExercises';

/**
 * Khung "bài đang mở" trong sidebar: chọn bài tập 1…5 và dạng đề.
 * Sidebar nằm ở app/layout.tsx còn số liệu nằm trong Lesson, nên sidebar chỉ chừa một chỗ trống (LessonSlot)
 * và bài học vẽ vào đó bằng portal: không phải đồng bộ state hai nơi.
 */
const SlotContext = createContext<{ slot: HTMLElement | null; setSlot: (el: HTMLElement | null) => void } | null>(null);

function useSlot() {
  const ctx = useContext(SlotContext);
  if (!ctx) throw new Error('Cần nằm trong <LessonSlotProvider>');
  return ctx;
}

export function LessonSlotProvider({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const value = useMemo(() => ({ slot, setSlot }), [slot]);
  return <SlotContext.Provider value={value}>{children}</SlotContext.Provider>;
}

/** Chỗ trống trong sidebar, đặt trên danh sách bài học */
export function LessonSlot() {
  return <div ref={useSlot().setSlot} />;
}

/** Bấm chuột thì bỏ focus khỏi nút, để phím Space ngay sau đó chạy mô phỏng chứ không bấm lại nút */
const releaseFocus = (e: MouseEvent<HTMLElement>) => {
  if (e.detail > 0) e.currentTarget.blur();
};

type PanelExercises = Pick<Exercises<unknown>, 'current' | 'base' | 'count' | 'pick'>;

interface PanelProps {
  title: string;
  exercises?: PanelExercises;
  forms?: LessonForms;
  onPick: () => void;
}

/** Sidebar thu gọn thì khung này chỉ còn cột số bài tập (xem .lesson-panel trong globals.css) */
export function LessonPanel({ title, exercises: ex, forms, onPick }: PanelProps) {
  const { slot } = useSlot();
  const { setOpenMobile } = useSidebar();
  if (!slot || (!ex && !forms)) return null;

  return createPortal(
    <section className="lesson-panel" aria-label={`Bài đang mở: ${title}`}>
      <h2>{title}</h2>
      {ex && (
        <div role="group" aria-label="Bài tập">
          <h3>
            Bài tập
            {ex.current === null && <span>đã đổi số liệu</span>}
          </h3>
          <div className="panel-exercises">
            {Array.from({ length: ex.count }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Bài tập ${i + 1}`}
                title={ex.current === null && ex.base === i ? `Về số liệu gốc của bài tập ${i + 1}` : `Bài tập ${i + 1}`}
                aria-pressed={ex.base === i}
                data-changed={ex.base === i && ex.current === null ? '' : undefined}
                onClick={(e) => {
                  ex.pick(i);
                  onPick();
                  releaseFocus(e);
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}
      {forms && (
        <div role="group" aria-label={forms.legend} className="panel-forms">
          <h3>{forms.legend}</h3>
          {forms.options.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={o.value === forms.value}
              onClick={(e) => {
                forms.onChange(o.value);
                setOpenMobile(false); // điện thoại: đóng ngăn kéo để thấy đề bài
                releaseFocus(e);
              }}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </section>,
    slot,
  );
}

/** Nhãn cạnh chữ "Đề bài": bài tập và dạng đề đang mở; bấm để mở sidebar chọn bài khác */
export function LessonTag({ exercises: ex, forms }: Pick<PanelProps, 'exercises' | 'forms'>) {
  const { isMobile, setOpen, setOpenMobile } = useSidebar();
  if (!ex && !forms) return null;
  const own = ex?.current === null;
  const form = forms?.options.find((o) => o.value === forms.value)?.label;
  const text = [ex && (own ? 'Số liệu tự đặt' : `Bài tập ${ex.base + 1}`), form].filter(Boolean).join(' · ');
  return (
    <button
      type="button"
      className={`ex-tag${own ? ' ex-own' : ''}`}
      title="Chọn bài tập, dạng đề trong mục lục bên trái"
      onClick={(e) => {
        if (isMobile) setOpenMobile(true);
        else setOpen(true);
        releaseFocus(e);
      }}
    >
      {text}
    </button>
  );
}
