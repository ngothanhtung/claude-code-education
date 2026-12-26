'use client';

import Link from 'next/link';
import { Dialog } from 'radix-ui';
import FormulaIntro, { type FormulaIntroProps } from './FormulaIntro';

export default function FormulaDialog({ formulas, theoryHref }: {
  formulas: readonly FormulaIntroProps[];
  theoryHref: string;
}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="link-btn">Xem công thức</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="formula-dialog-overlay" />
        <Dialog.Content className="formula-dialog" data-own-keys aria-describedby={undefined}>
          <div className="formula-dialog-head">
            <Dialog.Title>Xem nhanh công thức</Dialog.Title>
            <Dialog.Close className="link-btn">Đóng</Dialog.Close>
          </div>
          {formulas.map((formula) => <FormulaIntro key={formula.title} {...formula} />)}
          <Link href={theoryHref}>Đọc lý thuyết</Link>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
