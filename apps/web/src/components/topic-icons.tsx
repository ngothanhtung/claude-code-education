import type { ReactNode } from 'react';
import {
  BoxIcon, CalculatorIcon, CarIcon, ChartPieIcon, CylinderIcon, DecimalsArrowRightIcon, FuelIcon, GaugeIcon, HammerIcon, LandPlotIcon,
  LightbulbIcon, MountainIcon, PackageOpenIcon, PercentIcon, PizzaIcon, ShapesIcon, WheatIcon, WineIcon, ZapIcon,
} from 'lucide-react';
import type { TopicId } from '@/lib/lessons';

/** Icon (lucide) cho từng chủ đề, dùng ở thẻ chủ đề */
export const TOPIC_ICON: Record<TopicId, ReactNode> = {
  'on-tap-bo-sung': <PizzaIcon />,
  'so-thap-phan': <DecimalsArrowRightIcon />,
  'don-vi-dien-tich': <LandPlotIcon />,
  'phep-tinh-so-thap-phan': <CalculatorIcon />,
  'hinh-phang': <ShapesIcon />,
  'ti-so': <PercentIcon />,
  'the-tich': <BoxIcon />,
  'dien-tich-the-tich-hinh-khoi': <PackageOpenIcon />,
  'chuyen-dong': <CarIcon />,
  'thong-ke-xac-suat': <ChartPieIcon />,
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
