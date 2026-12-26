import type { ReactNode } from 'react';
import {
  CarIcon, CylinderIcon, FuelIcon, GaugeIcon, HammerIcon, LightbulbIcon, MountainIcon, RulerIcon, WheatIcon, WineIcon, ZapIcon,
} from 'lucide-react';
import type { TopicId } from '@/lib/lessons';

/** Icon (lucide) cho từng chủ đề, dùng ở thẻ chủ đề */
export const TOPIC_ICON: Record<TopicId, ReactNode> = {
  'chuyen-dong': <CarIcon />,
  'do-luong': <RulerIcon />,
  'hinh-khoi': <CylinderIcon />,
  'nang-luong-co-hoc': <GaugeIcon />,
  'quang-hoc': <LightbulbIcon />,
  'dien-hoc': <ZapIcon />,
  'kim-loai': <HammerIcon />,
  hydrocarbon: <FuelIcon />,
  'ruou-axit': <WineIcon />,
  'hop-chat-thien-nhien': <WheatIcon />,
  'vo-trai-dat': <MountainIcon />,
};
