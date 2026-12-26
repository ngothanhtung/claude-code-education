import { Rich, Tex } from './Tex';

export interface FormulaVariable {
  /** Ký hiệu viết bằng LaTeX, ví dụ: W_\text{đ} */
  symbol: string;
  name: string;
  unit: string;
}

export interface FormulaIntroProps {
  title: string;
  description: string;
  formula: string;
  variables: FormulaVariable[];
  /** Nhận xét ngắn; có thể đặt công thức giữa hai dấu $...$ */
  insight?: string;
}

/**
 * Khối giới thiệu một công thức Vật lí: phát biểu, biểu thức, ý nghĩa ký hiệu
 * và hệ quả cần nhớ. Nội dung được truyền qua props để dùng lại cho nhiều bài.
 */
export default function FormulaIntro({
  title,
  description,
  formula,
  variables,
  insight,
}: FormulaIntroProps) {
  return (
    <section className="formula-intro" aria-label={title}>
      <div className="formula-intro-copy">
        <h2>{title}</h2>
        <p><Rich text={description} /></p>
      </div>

      <div className="formula-intro-expression">
        <Tex src={'\\displaystyle ' + formula} />
      </div>

      <dl
        className="formula-intro-variables"
        style={{ '--cols': variables.length === 4 ? 2 : Math.min(variables.length, 3) } as React.CSSProperties}
      >
        {variables.map((variable) => (
          <div key={variable.symbol}>
            <dt>
              <Tex src={variable.symbol} />
            </dt>
            <dd>
              <span>{variable.name}</span>
              <small>Đơn vị: {variable.unit}</small>
            </dd>
          </div>
        ))}
      </dl>

      {insight && (
        <p className="formula-intro-insight">
          <span aria-hidden="true">✓</span>
          <span><Rich text={insight} /></span>
        </p>
      )}
    </section>
  );
}
