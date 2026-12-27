import type { ReactNode } from 'react';
import {
  BoxIcon, CalculatorIcon, CarIcon, ChartColumnIcon, ChartPieIcon, ChartSplineIcon, CircleDotIcon, CylinderIcon, DecimalsArrowRightIcon, DicesIcon, FuelIcon, GaugeIcon, HammerIcon, LandPlotIcon,
  BabyIcon, DnaIcon, FlowerIcon, FootprintsIcon, LightbulbIcon, MagnetIcon, MountainIcon, PackageOpenIcon, PentagonIcon, PercentIcon, PizzaIcon, RadicalIcon, ScaleIcon, ShapesIcon, TriangleRightIcon, VariableIcon, WheatIcon, WindIcon, WineIcon, ZapIcon,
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
  'phuong-trinh-bac-nhat-hai-an': <VariableIcon />,
  'phuong-trinh-bat-phuong-trinh': <ScaleIcon />,
  'can-bac-hai-can-bac-ba': <RadicalIcon />,
  'he-thuc-luong': <TriangleRightIcon />,
  'duong-tron': <CircleDotIcon />,
  'ham-so-phuong-trinh-bac-hai': <ChartSplineIcon />,
  'tan-so': <ChartColumnIcon />,
  'xac-suat': <DicesIcon />,
  'ngoai-tiep-noi-tiep': <PentagonIcon />,
  'hinh-khoi': <CylinderIcon />,
  'nang-luong-co-hoc': <GaugeIcon />,
  'quang-hoc': <LightbulbIcon />,
  'dien-hoc': <ZapIcon />,
  'dien-tu': <MagnetIcon />,
  'nang-luong-cuoc-song': <WindIcon />,
  'kim-loai': <HammerIcon />,
  hydrocarbon: <FuelIcon />,
  'ruou-axit': <WineIcon />,
  'hop-chat-thien-nhien': <WheatIcon />,
  'vo-trai-dat': <MountainIcon />,
  'di-truyen-mendel': <FlowerIcon />,
  'di-truyen-nhiem-sac-the': <DnaIcon />,
  'di-truyen-doi-song': <BabyIcon />,
  'tien-hoa': <FootprintsIcon />,
};
