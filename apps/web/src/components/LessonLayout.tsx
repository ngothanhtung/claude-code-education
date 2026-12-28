'use client';

import type { ReactNode } from 'react';
import type { Simulation } from '@/hooks/useSimulation';
import { trailOf, type LessonSlug, lessonHref, sgkOf } from '@/lib/lessons';
import { getLessonTheory } from '@/lib/lesson-theory';
import FormulaDialog from './FormulaDialog';
import ToolToggle from './ToolToggle';
import LessonTabs from './LessonTabs';
import SimCanvas, { type Sketch } from './SimCanvas';
import { LessonPanel, LessonTag } from './LessonSidebar';
import { PlaybackControls, Readout, type LessonForms, type PlayLabels, type ReadoutItem } from './Controls';
import type { Exercises } from '@/hooks/useExercises';
import { Notebook, Rules, type RuleItem } from './Notebook';

interface LessonBaseProps {
  slug: LessonSlug;
  sim: Simulation;
  /** nội dung đề bài (đoạn văn + câu hỏi) */
  problem: ReactNode;
  /** cảnh báo khi số liệu không hợp lệ */
  notice?: string | null;
  readout: ReadoutItem[];
  /** dạng đề (hoặc đại lượng cần tìm), chọn trong sidebar; khai báo bằng formChoice */
  forms?: LessonForms;
  /** nhóm chọn các tham số khác (vật liệu, môi trường…) */
  mode?: ReactNode;
  /** các thanh trượt */
  fields: ReactNode;
  solution: ReactNode;
  rules: RuleItem[];
  activeRule?: string;
  /** tên bảng bên phải khi bài có phần trả lời (mặc định: "Điều chỉnh") */
  panelTitle?: string;
  /** nhãn nút phát (mặc định: "Cho xe chạy"…) */
  playLabels?: PlayLabels;
  /** khối minh họa thêm dưới ô số liệu (vd. mô hình phân tử 3D) */
  media?: ReactNode;
  /** bộ bài tập soạn sẵn (Bài tập 1…5) */
  exercises?: Pick<Exercises<unknown>, 'current' | 'base' | 'count' | 'pick'>;
}

/** Hình minh họa: canvas p5 (`draw`) hoặc cảnh 3D dựng sẵn (`scene`, xem Scene3D) */
type LessonVisual =
  | { draw: Sketch; canvasLabel: string; scene?: never }
  | { scene: ReactNode; draw?: never; canvasLabel?: never };

type LessonLayoutProps = LessonBaseProps & LessonVisual;

/** Khung chung của mọi bài: tiêu đề + đề bài + canvas + số liệu + điều chỉnh | vở bài giải + cần nhớ */
export default function LessonLayout(props: LessonLayoutProps) {
  const { slug, sim, exercises: ex } = props;
  const { lesson, topic, subject, grade } = trailOf(slug);
  const theory = getLessonTheory(slug);
  const sgk = sgkOf(slug);

  return (
    <>
      {/* Bài tập 1…5 và dạng đề: vẽ vào khung "bài đang mở" của sidebar */}
      <LessonPanel title={lesson.title} exercises={ex} forms={props.forms} onPick={sim.reset} />

      <header className="masthead">
        <div>
          {sgk && <span className="sgk-ref">{/^(Bài|Unit)/.test(sgk) ? `SGK ${subject.title} ${grade.no}: ${sgk}` : `${sgk}, không có trong mục lục SGK`}</span>}
          <h1>{lesson.title}</h1>
          {theory && <LessonTabs slug={slug} current="simulation" />}
        </div>
        <p>{topic.intro}</p>
      </header>

      <main className="workspace">
        <section className="stage" aria-labelledby="de-bai">
          <div className="problem">
            <div className="problem-heading">
              <h2 id="de-bai">
                Đề bài
                <LessonTag exercises={ex} forms={props.forms} />
              </h2>
              {theory && <FormulaDialog formulas={theory.formulas} theoryHref={lessonHref(slug)} />}
            </div>
            {props.problem}
            {props.notice && <p className="notice">{props.notice}</p>}
          </div>

          {props.draw ? <SimCanvas draw={props.draw} label={props.canvasLabel} /> : props.scene}

          <Readout items={props.readout} />
          {props.media}
        </section>

        {/* Bảng điều chỉnh: nút thao tác + tham số, đặt cạnh mô phỏng */}
        <section className="control-panel" aria-labelledby="dieu-chinh">
          <h2 id="dieu-chinh">{props.panelTitle ?? 'Điều chỉnh'}</h2>
          <PlaybackControls sim={sim} labels={props.playLabels} />
          <div className="controls">
            {props.mode}
            <div className="fields">{props.fields}</div>
          </div>
        </section>

        {/* Bài giải nằm dưới mô phỏng, rộng hết cột */}
        <Notebook sim={sim}>{props.solution}</Notebook>

        <Rules items={props.rules} active={props.activeRule} />
      </main>

      <p className="footnote">
        Phím tắt khi trình chiếu: <kbd>Space</kbd> để chạy hoặc tạm dừng, <kbd>R</kbd> để làm lại. Mỗi lần đổi số liệu,
        hình minh họa và bài giải sẽ bắt đầu lại từ đầu.
      </p>

      {/* Nút nhanh ở góc phải dưới: bảng tuần hoàn (Hóa học), máy tính (Vật lý, Hóa học); cửa sổ gắn ở ToolsProvider, mở được từ sidebar ở mọi trang */}
      {(subject.calculator || subject.periodicTable) && (
        <div className="tool-dock">
          {subject.periodicTable && <ToolToggle tool="periodicTable" />}
          {subject.calculator && <ToolToggle tool="calculator" />}
        </div>
      )}
    </>
  );
}
