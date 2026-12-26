import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Tabs } from '@/components/Catalog';
import LabRunner from '@/lab/LabRunner';
import { experimentHref, LABS } from '@/lib/labs';

type Props = { params: Promise<{ lab: string; experiment: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => LABS.flatMap((lab) => lab.experiments.map((e) => ({ lab: lab.slug, experiment: e.slug })));

const find = async ({ params }: Props) => {
  const { lab: labSlug, experiment: slug } = await params;
  const lab = LABS.find((l) => l.slug === labSlug) ?? notFound();
  return { lab, experiment: lab.experiments.find((e) => e.slug === slug) ?? notFound() };
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lab, experiment } = await find(props);
  return { title: `${experiment.title} – Phòng thí nghiệm ${lab.title.toLowerCase()}`, description: experiment.summary };
}

export default async function Page(props: Props) {
  const { lab, experiment } = await find(props);
  return (
    <>
      <header className="tool-page-head lab-head">
        <h1>{experiment.title}</h1>
        {lab.experiments.length > 1 && (
          <Tabs label={`Thí nghiệm ${lab.title.toLowerCase()}`} variant="topic"
            items={lab.experiments.map((e) => ({ key: e.slug, label: e.title, href: experimentHref(lab.slug, e.slug), current: e === experiment }))} />
        )}
      </header>
      <LabRunner key={experiment.slug} id={experiment.slug} />
    </>
  );
}
