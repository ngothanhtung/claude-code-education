import type { FormulaIntroProps } from '@/components/FormulaIntro';
import type { LessonSlug } from './lessons';

interface LessonTheory {
  definition: string;
  formulas: readonly FormulaIntroProps[];
  example: string;
}

const THEORY: Partial<Record<LessonSlug, LessonTheory>> = {
  'dong-nang': {
    definition: 'Động năng là năng lượng mà một vật có được do chuyển động. Vật đứng yên có động năng bằng 0.',
    formulas: [{
      title: 'Công thức tính động năng',
      description: 'Một vật có khối lượng $m$ chuyển động với tốc độ $v$ thì có động năng:',
      formula: 'W_\\text{đ} = \\frac{1}{2} \\times m \\times v^2',
      variables: [
        { symbol: 'm', name: 'Khối lượng của vật', unit: 'kilôgam (kg)' },
        { symbol: 'v', name: 'Tốc độ của vật', unit: 'mét trên giây (m/s)' },
        { symbol: 'W_\\text{đ}', name: 'Động năng của vật', unit: 'jun (J)' },
      ],
      insight: 'Với cùng một vật, khi tốc độ tăng gấp đôi thì động năng tăng gấp bốn.',
    }],
    example: 'Quả bóng có khối lượng 0,8 kg lăn với tốc độ 5 m/s thì có động năng $\\frac{1}{2} \\times 0{,}8 \\times 5^2 = 10\\,\\text{J}$.',
  },
  'the-nang': {
    definition: 'Thế năng trọng trường là năng lượng của vật do vị trí của nó trong trọng trường. Giá trị thế năng phụ thuộc vào mốc được chọn.',
    formulas: [{
      title: 'Công thức tính thế năng trọng trường',
      description: 'Vật có trọng lượng $P$ ở độ cao $h$ so với mốc thế năng có thế năng trọng trường:',
      formula: 'W_\\text{t} = P \\times h',
      variables: [
        { symbol: 'P', name: 'Trọng lượng của vật', unit: 'niutơn (N)' },
        { symbol: 'h', name: 'Độ cao của vật so với mốc thế năng', unit: 'mét (m)' },
        { symbol: 'W_\\text{t}', name: 'Thế năng trọng trường của vật', unit: 'jun (J)' },
      ],
      insight: 'Tại mốc đã chọn, $h = 0$ nên thế năng bằng 0.',
    }],
    example: 'Chọn sàn nhà làm mốc thế năng. Vật có trọng lượng 20 N ở độ cao 3 m so với sàn có thế năng $20 \\times 3 = 60\\,\\text{J}$.',
  },
  'co-nang': {
    definition: 'Động năng và thế năng có thể chuyển hoá qua lại. Chẳng hạn, khi một vật rơi, thế năng trọng trường giảm và động năng tăng.',
    formulas: [{
      title: 'Công thức tính cơ năng',
      description: 'Cơ năng của một vật là tổng động năng và thế năng của vật:',
      formula: 'W_\\text{c} = W_\\text{đ} + W_\\text{t} = \\frac{1}{2} \\times m \\times v^2 + P \\times h',
      variables: [
        { symbol: 'W_\\text{c}', name: 'Cơ năng của vật', unit: 'jun (J)' },
        { symbol: 'W_\\text{đ}', name: 'Động năng của vật', unit: 'jun (J)' },
        { symbol: 'W_\\text{t}', name: 'Thế năng trọng trường của vật', unit: 'jun (J)' },
      ],
      insight: 'Khi vật rơi và bỏ qua sức cản không khí, cơ năng của vật không đổi.',
    }],
    example: 'Tại một vị trí, vật có động năng 8 J và thế năng 12 J. Cơ năng của vật ở vị trí đó là $W_\\text{c} = 8 + 12 = 20\\,\\text{J}$.',
  },
  'cong-co-hoc': {
    definition: 'Khi kéo một thùng hàng làm nó dịch chuyển cùng hướng kéo, lực kéo thực hiện công. Công thức dưới đây áp dụng khi lực không đổi và vật dịch chuyển cùng hướng với lực.',
    formulas: [{
      title: 'Công thức tính công cơ học',
      description: 'Công bằng độ lớn của lực nhân với quãng đường vật dịch chuyển theo hướng của lực:',
      formula: 'A = F \\times s',
      variables: [
        { symbol: 'F', name: 'Độ lớn của lực tác dụng', unit: 'niutơn (N)' },
        { symbol: 's', name: 'Quãng đường dịch chuyển theo hướng của lực', unit: 'mét (m)' },
        { symbol: 'A', name: 'Công cơ học', unit: 'jun (J)' },
      ],
      insight: 'Khi nâng đều một vật lên độ cao $h$, lực nâng có độ lớn bằng trọng lượng $P$ của vật nên công nâng là $A = P \\times h$.',
    }],
    example: 'Một lực kéo 30 N làm thùng hàng dịch chuyển 4 m cùng hướng với lực. Công của lực kéo là $A = 30 \\times 4 = 120\\,\\text{J}$.',
  },
  'cong-suat': {
    definition: 'Công suất cho biết công được thực hiện nhanh hay chậm. Với cùng một công, máy mất ít thời gian hơn có công suất lớn hơn.',
    formulas: [{
      title: 'Công thức tính công suất',
      description: 'Công suất bằng công thực hiện được chia cho thời gian thực hiện công:',
      formula: '\\mathscr{P} = A \\chia t',
      variables: [
        { symbol: 'A', name: 'Công cơ học', unit: 'jun (J)' },
        { symbol: 't', name: 'Thời gian thực hiện công', unit: 'giây (s)' },
        { symbol: '\\mathscr{P}', name: 'Công suất', unit: 'oát (W)' },
      ],
      insight: 'Công suất 1 W tương ứng với công 1 J thực hiện trong 1 giây.',
    }],
    example: 'Một máy thực hiện công 120 J trong 4 giây. Công suất trung bình của máy là $\\mathscr{P} = 120 \\chia 4 = 30\\,\\text{W}$.',
  },
  'khuc-xa-anh-sang': {
    definition: 'Khúc xạ ánh sáng là hiện tượng tia sáng đổi hướng tại mặt phân cách khi truyền xiên từ môi trường trong suốt này sang môi trường trong suốt khác có chiết suất khác nhau.',
    formulas: [
      {
        title: 'Định luật khúc xạ ánh sáng',
        description: 'Tia khúc xạ nằm trong mặt phẳng chứa tia tới và pháp tuyến, ở phía bên kia pháp tuyến so với tia tới. Khi tia tới truyền xiên và có tia khúc xạ, tỉ số giữa sin của hai góc bằng chiết suất tỉ đối:',
        formula: '\\sin i \\chia \\sin r = n_{21} = n_2 \\chia n_1',
        variables: [
          { symbol: 'i', name: 'Góc tới, đo từ pháp tuyến đến tia tới', unit: 'độ (°)' },
          { symbol: 'r', name: 'Góc khúc xạ, đo từ pháp tuyến đến tia khúc xạ', unit: 'độ (°)' },
          { symbol: 'n_{21}', name: 'Chiết suất tỉ đối của môi trường 2 đối với môi trường 1', unit: 'không có' },
        ],
        insight: '$n_1$ và $n_2$ lần lượt là chiết suất của môi trường chứa tia tới và tia khúc xạ. Nếu tia tới vuông góc với mặt phân cách thì tia truyền thẳng và $i = r = 0^\\circ$.',
      },
      {
        title: 'Chiết suất tuyệt đối',
        description: 'Chiết suất tuyệt đối bằng tỉ số giữa tốc độ ánh sáng trong chân không và tốc độ ánh sáng trong môi trường:',
        formula: 'n = c \\chia v',
        variables: [
          { symbol: 'n', name: 'Chiết suất tuyệt đối của môi trường', unit: 'không có' },
          { symbol: 'c', name: 'Tốc độ ánh sáng trong chân không', unit: 'mét trên giây (m/s)' },
          { symbol: 'v', name: 'Tốc độ ánh sáng trong môi trường', unit: 'mét trên giây (m/s)' },
        ],
        insight: '$c \\approx 3 \\times 10^8\\,\\text{m/s}$. Trong bài tập, có thể lấy chiết suất của không khí gần bằng 1.',
      },
    ],
    example: 'Ánh sáng truyền trong một loại thủy tinh với tốc độ $2 \\times 10^8\\,\\text{m/s}$. Chiết suất của thủy tinh là $n = (3 \\times 10^8) \\chia (2 \\times 10^8) = 1{,}5$.',
  },
};

export function getLessonTheory(slug: LessonSlug) {
  return THEORY[slug];
}
