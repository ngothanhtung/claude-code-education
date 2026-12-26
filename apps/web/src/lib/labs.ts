export interface Lab {
  slug: string;
  title: string;
  subject: string;
  intro: string;
  experiments: { slug: string; title: string; summary: string }[];
}

/** Phòng thí nghiệm ảo: nguồn chung cho menu, breadcrumb và trang danh sách. Nội dung nằm ở lab/experiments/<slug>.json */
export const LABS: Lab[] = [
  {
    slug: 'mach-dien',
    title: 'Mạch điện',
    subject: 'Vật lý 9',
    intro: 'Tự nối mạch điện một chiều trên bàn 3D hoặc trên sơ đồ, đọc ampe kế và vôn kế.',
    experiments: [
      { slug: 'mach-den', title: 'Mạch đèn', summary: 'Đóng khóa cho đèn sáng, đo I và U rồi tính công suất của đèn.' },
      { slug: 'mach-tu-noi', title: 'Nối tiếp và song song', summary: 'Mắc hai điện trở theo hai cách và so sánh cường độ dòng điện.' },
    ],
  },
  {
    slug: 'chuan-do',
    title: 'Chuẩn độ',
    subject: 'Hóa học 9',
    intro: 'Nhỏ dung dịch NaOH từ burette vào mẫu acid, dừng đúng lúc chất chỉ thị đổi màu.',
    experiments: [
      { slug: 'chuan-do-giam-an', title: 'Nồng độ giấm ăn', summary: 'Tìm nồng độ acetic acid trong giấm bằng NaOH và phenolphthalein.' },
    ],
  },
];

export const LABS_HREF = '/phong-thi-nghiem';
export const experimentHref = (lab: string, experiment: string) => `${LABS_HREF}/${lab}/${experiment}`;

/** Phòng và thí nghiệm ứng với đường dẫn hiện tại */
export function locateLab(path: string) {
  const [root, labSlug, slug] = path.split('/').filter(Boolean);
  if (`/${root}` !== LABS_HREF) return null;
  const lab = LABS.find((l) => l.slug === labSlug);
  return { lab, experiment: lab?.experiments.find((e) => e.slug === slug) };
}
