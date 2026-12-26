import type { Metadata } from 'next';
import Link from 'next/link';
import { CatalogHead } from '@/components/Catalog';
import { experimentHref, LABS } from '@/lib/labs';

export const metadata: Metadata = {
  title: 'Phòng thí nghiệm',
  description: 'Phòng thí nghiệm ảo: tự lắp, tự đo, máy kiểm tra từng bước.',
};

export default function LabsPage() {
  return (
    <main className="sheet">
      <CatalogHead title="Phòng thí nghiệm" intro="Tự lắp dụng cụ, đo và trả lời; máy kiểm tra từng bước và chỉ ra chỗ chưa đạt." />
      <ul className="grade-cards">
        {LABS.map((lab) => (
          <li key={lab.slug} className="grade-card">
            <div className="grade-card-head">
              <span className="grade-level">{lab.subject}</span>
              <h2>{lab.title}</h2>
              <span className="grade-count">{lab.experiments.length} thí nghiệm</span>
            </div>
            <p className="lab-intro">{lab.intro}</p>
            <ul className="grade-subjects" aria-label={`Thí nghiệm ${lab.title}`}>
              {lab.experiments.map((e) => (
                <li key={e.slug}>
                  <Link href={experimentHref(lab.slug, e.slug)}>
                    <b>{e.title}</b>
                    <span>{e.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </main>
  );
}
