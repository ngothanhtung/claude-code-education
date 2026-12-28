'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { DndContext, DragOverlay, PointerSensor, pointerWithin, useSensor, useSensors, type Announcements } from '@dnd-kit/core';
import { SortableContext, arraySwap, rectSwappingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CheckIcon, GripVerticalIcon, XIcon } from 'lucide-react';
import type { Work } from '@/lib/english-work';
import { plain } from '@/lib/plain';
import { En, Pic } from './parts';

/** Bài nối mỗi ý với đúng một ô: dùng Match, không dùng nút a, b, c */
export const isMatch = (w: Work): w is Work & { defs: NonNullable<Work['defs']> } =>
  Boolean(w.defs) && w.items.length === w.defs!.length && w.items.every((x) => x.kind === 'pick')
  && new Set(w.items.map((x) => plain(x.answer))).size === w.items.length;

/** Lời đọc cho phần mềm đọc màn hình; bàn phím dùng cách chọn lần lượt hai ý */
const READER = { draggable: 'Press Enter to pick this item, then press Enter on another item to swap them.' };
const SAY: Announcements = {
  onDragStart: ({ active }) => `Dragging item ${active.id}.`,
  onDragOver: ({ active, over }) => (over && over.id !== active.id ? `Item ${active.id} is over item ${over.id}.` : undefined),
  onDragEnd: ({ active, over }) => (over && over.id !== active.id ? `Swapped items ${active.id} and ${over.id}.` : `Item ${active.id} stays in place.`),
  onDragCancel: ({ active }) => `Item ${active.id} stays in place.`,
};

/** Một ý ở cột phải (dnd-kit): kéo được, và nhận ý khác thả vào */
function Card({ id, done, state, picked, onPick, children }: {
  id: string; done: boolean; state: string; picked: boolean; onPick: () => void; children: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id, disabled: done, attributes: { roleDescription: 'draggable item' },
  });
  return (
    <button ref={setNodeRef} type="button" {...attributes} {...listeners} disabled={done} aria-pressed={picked} onClick={onPick}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`match-card${state}${isDragging ? ' is-lifted' : ''}`}>
      {children}
    </button>
  );
}

/**
 * Bài nối xếp hai cột như trong sách: cột trái cố định, cột phải lúc đầu theo thứ tự a, b, c… của sách.
 * Kéo một ý thả lên ý khác (hoặc bấm lần lượt hai ý) để đổi chỗ cho khớp. Câu đã chấm đúng thì khóa lại.
 */
export default function Match({ work: w, show }: { work: Work & { defs: NonNullable<Work['defs']> }; show: boolean }) {
  /** chữ cái của ý đang ở từng hàng */
  const [order, setOrder] = useState(() => w.defs.map((d) => d.key));
  const [graded, setGraded] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  /** chữ cái của ý đang được kéo */
  const [drag, setDrag] = useState<string | null>(null);
  const dnd = useId();
  const list = useRef<HTMLOListElement>(null);
  /** chỗ nhả tay: máy chậm mà kéo nhanh thì `over` của dnd-kit chưa kịp cập nhật */
  const end = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const note = (e: PointerEvent) => { end.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener('pointerup', note, true);
    return () => window.removeEventListener('pointerup', note, true);
  }, []);
  const rowAtEnd = () => [...(list.current?.children ?? [])].findIndex((li) => {
    const b = li.getBoundingClientRect();
    const { x, y } = end.current;
    return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
  });
  // phải kéo quá 6px mới tính là kéo, nhờ vậy bấm chọn vẫn dùng được
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const own = (i: number) => plain(w.items[i].answer);
  const right = (i: number) => graded.includes(i) && order[i] === own(i);
  const good = w.items.filter((_, i) => right(i)).length;
  /** ý bằng tranh: nghĩa chỉ hiện khi đã đúng */
  const label = (key: string, done = false, why = '') => {
    const d = w.defs.find((x) => x.key === key)!;
    return (
      <>
        <b className="match-key">{key}</b>
        {d.pic && <Pic pic={d.pic} className="match-pic" />}
        <span>{(!d.pic || done) && <En text={d.text} />}{done && why && <span className="why"><En text={why} /></span>}</span>
      </>
    );
  };

  function swap(a: number, b: number) {
    setPicked(null);
    if (a === b || right(a) || right(b)) return;
    setOrder(arraySwap(order, a, b));
    setGraded(graded.filter((i) => i !== a && i !== b));
  }

  /** câu dài: hai cột rộng bằng nhau, trên điện thoại xếp chồng */
  const long = w.items.some((x) => x.prompt.length > 34);
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shown = show ? w.items.map((_, i) => own(i)) : order;
  return (
    <div className="work">
      {!show && <p className="work-how">Drag the items on the right to match the left column, or tap two items to swap them.</p>}
      <DndContext id={dnd} sensors={sensors} collisionDetection={pointerWithin}
        accessibility={{ announcements: SAY, screenReaderInstructions: READER }}
        onDragStart={({ active }) => { setPicked(null); setDrag(String(active.id)); }}
        onDragCancel={() => setDrag(null)}
        onDragEnd={({ active }) => {
          setDrag(null);
          const to = rowAtEnd();
          if (to >= 0) swap(order.indexOf(String(active.id)), to);
        }}>
        <SortableContext items={shown} strategy={rectSwappingStrategy}>
          <ol ref={list} className={`match-list${long ? ' is-long' : ''}${w.defs.some((d) => d.pic) ? ' has-pics' : ''}`}>
            {w.items.map((x, i) => {
              const key = shown[i];
              const done = right(i) || show;
              const state = done ? ' is-ok' : graded.includes(i) ? ' is-bad' : '';
              return (
                <li key={i}>
                  <div className="match-item">
                    <span className="work-no">{i + 1}</span>
                    <p>
                      {x.prompt.split('____').map((p, k) => <span key={k}>{k > 0 && <span className="work-gap" />}<En text={p} /></span>)}
                    </p>
                  </div>
                  <Card key={key} id={key} done={done} state={state} picked={picked === i}
                    onPick={() => (picked === null ? setPicked(i) : swap(picked, i))}>
                    {!done && <GripVerticalIcon className="match-grip" aria-hidden="true" />}
                    {label(key, done, x.why)}
                    {!show && graded.includes(i) && (right(i)
                      ? <CheckIcon className="quiz-mark is-ok" aria-label="correct" />
                      : <XIcon className="quiz-mark is-bad" aria-label="incorrect" />)}
                  </Card>
                </li>
              );
            })}
          </ol>
        </SortableContext>
        <DragOverlay zIndex={90} dropAnimation={still ? null : undefined}>
          {drag && <div className="match-card match-ghost"><GripVerticalIcon className="match-grip" />{label(drag)}</div>}
        </DragOverlay>
      </DndContext>
      {!show && (
        <div className="work-check">
          <button type="button" className="btn btn-secondary" onClick={() => { setPicked(null); setGraded(order.map((_, i) => i)); }}>Check</button>
          <p role="status">
            {graded.length > 0 && <><b>{good}/{order.length}</b> correct{good < order.length ? '. Move the red items, then check again' : ''}.</>}
          </p>
        </div>
      )}
    </div>
  );
}
