import type { Row, Worked } from '@/lib/dat-tinh';

function Digits({ row, cls }: { row: Row; cls?: string }) {
  return (
    <div className={cls ? `dt-row ${cls}` : 'dt-row'}>
      {row.map((c, i) => <span key={i} className={c?.them ? 'is-added' : undefined}>{c?.d}{c?.phay && <i>,</i>}</span>)}
    </div>
  );
}

/** Phép tính đặt dọc như trong vở, kèm lời từng bước */
export default function DatTinh({ w }: { w: Worked }) {
  return (
    <div className="dt">
      <div className="dt-sheet" aria-hidden="true">
        {w.chia ? (
          <div className="dt-div">
            <div>{[...w.tren, ...w.giua].map((r, i) => <Digits key={i} row={r} />)}</div>
            <div className="dt-by"><p>{w.chia.so}</p><p>{w.chia.thuong}</p></div>
          </div>
        ) : (
          <>
            <div className="dt-top">
              <b>{w.dau}</b>
              <div>{w.tren.map((r, i) => <Digits key={i} row={r} />)}</div>
            </div>
            {w.giua.length > 0 && <div className="dt-mid">{w.giua.map((r, i) => <Digits key={i} row={r} />)}</div>}
            {w.duoi && <Digits row={w.duoi} cls="dt-sum" />}
          </>
        )}
      </div>
      <div className="dt-steps">{w.buoc.map((b, i) => <p key={i}>{b}</p>)}</div>
    </div>
  );
}
