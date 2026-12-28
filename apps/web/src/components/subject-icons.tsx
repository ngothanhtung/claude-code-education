import type { ReactNode } from 'react';
import { AtomIcon, DnaIcon, FlaskConicalIcon, LanguagesIcon, SigmaIcon } from 'lucide-react';
import type { SubjectId } from '@/lib/lessons';

/** Icon (lucide) cho từng môn, dùng ở sidebar, ô đổi môn và kết quả tìm */
export const SUBJECT_ICON: Record<SubjectId, ReactNode> = {
  'toan-5': <SigmaIcon />,
  'toan-9': <SigmaIcon />,
  'vat-ly-9': <AtomIcon />,
  'hoa-hoc-9': <FlaskConicalIcon />,
  'sinh-hoc-9': <DnaIcon />,
  'tieng-anh-9': <LanguagesIcon />,
};
