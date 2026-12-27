import { RNA_BASES, STOP, aminoOf } from '@/lib/genetics';

/** Bảng mã di truyền (mã bộ ba trên mRNA); tô nổi các mã đang dùng trong bài */
export default function CodonTable({ used = [] }: { used?: readonly string[] }) {
  return (
    <section className="codon-table" aria-labelledby="ma-di-truyen">
      <h2 id="ma-di-truyen">Bảng mã di truyền</h2>
      <div className="codon-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Chữ 1</th>
              {RNA_BASES.map((b) => <th key={b} scope="col">Chữ 2 là {b}</th>)}
            </tr>
          </thead>
          <tbody>
            {RNA_BASES.map((a) => (
              <tr key={a}>
                <th scope="row">{a}</th>
                {RNA_BASES.map((b) => (
                  <td key={b}>
                    {RNA_BASES.map((c) => {
                      const codon = a + b + c;
                      const aa = aminoOf(codon);
                      return (
                        <span key={c} className={used.includes(codon) ? 'on' : undefined}>
                          <b>{codon}</b> {aa === STOP ? 'kết thúc' : codon === 'AUG' ? 'Met (mở đầu)' : aa}
                        </span>
                      );
                    })}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
