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
  'phan-xa-toan-phan': {
    definition: 'Hiện tượng phản xạ toàn phần là hiện tượng phản xạ toàn bộ tia tới, xảy ra ở mặt phân cách giữa hai môi trường trong suốt. Điều kiện để có phản xạ toàn phần: ánh sáng truyền từ môi trường có chiết suất n₁ tới môi trường có chiết suất n₂ với n₁ > n₂, và góc tới lớn hơn hoặc bằng góc tới hạn.',
    formulas: [{
      title: 'Góc tới hạn',
      description: 'Ánh sáng truyền từ môi trường có chiết suất $n_1$ sang môi trường có chiết suất $n_2$ nhỏ hơn. Phản xạ toàn phần xảy ra khi $i \\ge i_\\text{th}$, với:',
      formula: '\\sin i_\\text{th} = n_2 \\chia n_1',
      variables: [
        { symbol: 'n_1', name: 'Chiết suất của môi trường chứa tia tới (lớn hơn)', unit: 'không có' },
        { symbol: 'n_2', name: 'Chiết suất của môi trường bên kia mặt phân cách (nhỏ hơn)', unit: 'không có' },
        { symbol: 'i_\\text{th}', name: 'Góc tới hạn', unit: 'độ (°)' },
      ],
      insight: 'Khi ánh sáng đi ra không khí ($n_2 = 1$) thì $\\sin i_\\text{th} = 1 \\chia n$. Nếu $i < i_\\text{th}$ vẫn có tia khúc xạ; tăng dần $i$ thì tia khúc xạ mờ dần, tia phản xạ sáng dần.',
    }],
    example: 'Ánh sáng đi từ thủy tinh ($n = 1{,}5$) ra không khí: $\\sin i_\\text{th} = 1 \\chia 1{,}5 \\approx 0{,}6667$ nên $i_\\text{th} \\approx 41{,}8^\\circ$. Chiếu tia sáng với góc tới $50^\\circ \\ge i_\\text{th}$ thì xảy ra phản xạ toàn phần, không có tia ló ra không khí.',
  },
  'thau-kinh': {
    definition: 'Thấu kính là một khối đồng chất trong suốt, giới hạn bởi hai mặt cong hoặc bởi một mặt cong và một mặt phẳng. Mọi tia sáng tới quang tâm O đều truyền thẳng qua thấu kính; trục chính là đường thẳng đi qua O và vuông góc với tiết diện thẳng của thấu kính. Chùm tia tới song song với trục chính cho chùm tia ló hội tụ tại tiêu điểm chính F (thấu kính hội tụ), hoặc có đường kéo dài hội tụ tại F (thấu kính phân kì); OF = f gọi là tiêu cự. Vật đặt ngoài khoảng tiêu cự của thấu kính hội tụ cho ảnh thật, ngược chiều với vật; vật đặt trong khoảng tiêu cự cho ảnh ảo, lớn hơn vật và cùng chiều với vật. Thấu kính phân kì luôn cho ảnh ảo, cùng chiều, nhỏ hơn vật. Ảnh thật hứng được trên màn chắn, ảnh ảo thì không.',
    formulas: [{
      title: 'Độ cao của ảnh',
      description: 'Vẽ ảnh bằng hai tia đặc biệt (tia qua quang tâm truyền thẳng, tia song song trục chính ló qua tiêu điểm). Từ hai tam giác đồng dạng $ABO$ và $A\'B\'O$:',
      formula: "A'B' \\chia AB = OA' \\chia OA",
      variables: [
        { symbol: 'AB', name: 'Độ cao của vật', unit: 'xentimét (cm)' },
        { symbol: "A'B'", name: 'Độ cao của ảnh', unit: 'xentimét (cm)' },
        { symbol: 'OA', name: 'Khoảng cách từ vật đến thấu kính', unit: 'xentimét (cm)' },
        { symbol: "OA'", name: 'Khoảng cách từ ảnh đến thấu kính', unit: 'xentimét (cm)' },
      ],
      insight: "Để tìm $OA'$, xét thêm cặp tam giác đồng dạng có chung tiêu điểm ($OI = AB$), ví dụ với ảnh thật qua thấu kính hội tụ: $A'B' \\chia OI = (OA' - OF') \\chia OF'$.",
    }],
    example: "Vật AB cao 2 cm đặt trước thấu kính hội tụ có tiêu cự 10 cm, cách thấu kính 30 cm. Ảnh là ảnh thật, ngược chiều, cách thấu kính $OA' = 30 \\times 10 \\chia (30 - 10) = 15\\,\\text{cm}$ và cao $A'B' = 2 \\times 15 \\chia 30 = 1\\,\\text{cm}$.",
  },
  'dien-tro-dinh-luat-om': {
    definition: 'Đối với một đoạn dây dẫn, thương số $U \\chia I$ (trong đó $U$ là hiệu điện thế giữa hai đầu đoạn dây dẫn, $I$ là cường độ dòng điện chạy qua đoạn dây) có giá trị không đổi gọi là điện trở của đoạn dây dẫn, kí hiệu là $R$. Điện trở là đại lượng đặc trưng cho tính chất cản trở dòng điện của một đoạn dây dẫn khi có dòng điện chạy qua.',
    formulas: [
      {
        title: 'Định luật Ohm',
        description: 'Cường độ dòng điện chạy qua một đoạn dây dẫn tỉ lệ thuận với hiệu điện thế giữa hai đầu dây dẫn và tỉ lệ nghịch với điện trở của nó:',
        formula: 'I = U \\chia R',
        variables: [
          { symbol: 'I', name: 'Cường độ dòng điện', unit: 'ampe (A)' },
          { symbol: 'U', name: 'Hiệu điện thế', unit: 'vôn (V)' },
          { symbol: 'R', name: 'Điện trở', unit: 'ôm (Ω)' },
        ],
      },
      {
        title: 'Điện trở của một đoạn dây dẫn',
        description: 'Điện trở của một đoạn dây dẫn tỉ lệ thuận với chiều dài của đoạn dây, tỉ lệ nghịch với tiết diện của dây và phụ thuộc vào bản chất của chất làm dây dẫn. Công thức tính điện trở của một đoạn dây dẫn:',
        formula: 'R = \\rho \\frac{l}{S}',
        variables: [
          { symbol: 'R', name: 'Điện trở của đoạn dây dẫn', unit: 'ôm (Ω)' },
          { symbol: '\\rho', name: 'Điện trở suất của chất làm dây dẫn', unit: 'ôm mét (Ωm)' },
          { symbol: 'l', name: 'Chiều dài của đoạn dây dẫn', unit: 'mét (m)' },
          { symbol: 'S', name: 'Tiết diện của dây dẫn', unit: 'mét vuông (m²)' },
        ],
        insight: 'Tiết diện thường cho bằng mm²: đổi $1\\,\\text{mm}^2 = 10^{-6}\\,\\text{m}^2$ trước khi tính.',
      },
    ],
    example: 'Đặt hiệu điện thế 6 V vào hai đầu một điện trở 12 Ω thì cường độ dòng điện chạy qua điện trở là $I = 6 \\chia 12 = 0{,}5\\,\\text{A}$.',
  },
  'mach-noi-tiep-song-song': {
    definition: 'Các điện trở có thể mắc nối tiếp (nối thành một dãy, dòng điện lần lượt chạy qua từng điện trở) hoặc mắc song song (mắc giữa hai điểm chung, dòng điện mạch chính rẽ vào các mạch rẽ). Điện trở tương đương $R_\\text{tđ}$ của đoạn mạch là điện trở có thể thay thế cho các điện trở đó, sao cho với cùng hiệu điện thế thì cường độ dòng điện chạy qua đoạn mạch không thay đổi.',
    formulas: [
      {
        title: 'Đoạn mạch nối tiếp',
        description: 'Đoạn mạch gồm hai điện trở mắc nối tiếp: $I = I_1 = I_2$ và $R_\\text{tđ} = R_1 + R_2$. Đoạn mạch gồm $n$ điện trở mắc nối tiếp:',
        formula: '\\begin{gathered} I = I_1 = I_2 = \\dots = I_n \\\\ R_\\text{tđ} = R_1 + R_2 + \\dots + R_n \\end{gathered}',
        variables: [
          { symbol: 'I', name: 'Cường độ dòng điện chạy trong đoạn mạch', unit: 'ampe (A)' },
          { symbol: 'I_1, I_2', name: 'Cường độ dòng điện chạy qua từng điện trở', unit: 'ampe (A)' },
          { symbol: 'R_\\text{tđ}', name: 'Điện trở tương đương của đoạn mạch', unit: 'ôm (Ω)' },
          { symbol: 'R_1, R_2', name: 'Điện trở của từng điện trở', unit: 'ôm (Ω)' },
        ],
        insight: 'Hiệu điện thế giữa hai đầu đoạn mạch bằng tổng hiệu điện thế trên từng điện trở: $U = U_1 + U_2$.',
      },
      {
        title: 'Đoạn mạch song song',
        description: 'Đoạn mạch gồm hai điện trở mắc song song: $I = I_1 + I_2$ và $\\frac{1}{R_\\text{tđ}} = \\frac{1}{R_1} + \\frac{1}{R_2}$. Đoạn mạch gồm $n$ điện trở mắc song song:',
        formula: '\\begin{gathered} I = I_1 + I_2 + \\dots + I_n \\\\ \\frac{1}{R_\\text{tđ}} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\dots + \\frac{1}{R_n} \\end{gathered}',
        variables: [
          { symbol: 'I', name: 'Cường độ dòng điện chạy trong mạch chính', unit: 'ampe (A)' },
          { symbol: 'I_1, I_2', name: 'Cường độ dòng điện chạy trong các mạch rẽ', unit: 'ampe (A)' },
          { symbol: 'R_\\text{tđ}', name: 'Điện trở tương đương của đoạn mạch', unit: 'ôm (Ω)' },
          { symbol: 'R_1, R_2', name: 'Điện trở của từng điện trở', unit: 'ôm (Ω)' },
        ],
        insight: 'Hiệu điện thế giữa hai đầu các mạch rẽ bằng nhau: $U = U_1 = U_2$. Với hai điện trở có thể tính nhanh $R_\\text{tđ} = R_1 \\times R_2 \\chia (R_1 + R_2)$.',
      },
    ],
    example: 'Hai điện trở $R_1 = 4\\,\\Omega$ và $R_2 = 6\\,\\Omega$. Mắc nối tiếp: $R_\\text{tđ} = 4 + 6 = 10\\,\\Omega$. Mắc song song: $\\frac{1}{R_\\text{tđ}} = \\frac{1}{4} + \\frac{1}{6} = \\frac{5}{12}$ nên $R_\\text{tđ} = 2{,}4\\,\\Omega$.',
  },
  'lang-kinh': {
    definition: 'Lăng kính là một khối chất trong suốt, đồng chất (thủy tinh, nhựa,...) thường có dạng lăng trụ tam giác. Chiếu một chùm sáng trắng hẹp qua lăng kính thì thu được nhiều chùm sáng màu nằm sát cạnh nhau, tạo thành một dải màu như cầu vồng: đỏ, da cam, vàng, lục, lam, chàm, tím — đó là quang phổ của ánh sáng trắng. Lăng kính có tác dụng tách riêng các chùm sáng màu có sẵn trong chùm sáng trắng cho mỗi chùm đi theo một phương khác nhau. Ánh sáng đơn sắc là ánh sáng có một màu nhất định và không bị tán sắc khi đi qua lăng kính. Vật màu đen hấp thụ tất cả các ánh sáng màu và không có ánh sáng phản xạ; ta nhận ra vật màu đen vì nó được đặt bên cạnh những vật có màu sắc khác.',
    formulas: [{
      title: 'Đường đi của tia sáng qua lăng kính',
      description: 'Tia sáng đơn sắc khúc xạ hai lần, ở mặt bên thứ nhất (không khí → lăng kính) và ở mặt bên thứ hai (lăng kính → không khí), theo định luật khúc xạ:',
      formula: '\\sin i_1 = n \\times \\sin r_1;\\quad \\sin e = n \\times \\sin i_2',
      variables: [
        { symbol: 'i_1', name: 'Góc tới ở mặt bên thứ nhất', unit: 'độ (°)' },
        { symbol: 'r_1', name: 'Góc khúc xạ ở mặt bên thứ nhất', unit: 'độ (°)' },
        { symbol: 'i_2', name: 'Góc tới ở mặt bên thứ hai', unit: 'độ (°)' },
        { symbol: 'e', name: 'Góc ló ra không khí', unit: 'độ (°)' },
        { symbol: 'n', name: 'Chiết suất của chất làm lăng kính', unit: 'không có' },
      ],
      insight: 'Tia ló luôn lệch về phía đáy lăng kính so với tia tới. Chiết suất của thủy tinh nhỏ nhất với ánh sáng đỏ, lớn nhất với ánh sáng tím nên tia tím lệch nhiều nhất.',
    }],
    example: 'Chiếu ánh sáng trắng qua lăng kính thủy tinh: ánh sáng đỏ lệch ít nhất, ánh sáng tím lệch nhiều nhất, trên màn thu được dải màu đỏ, da cam, vàng, lục, lam, chàm, tím. Chiếu tiếp một chùm sáng đỏ trong dải đó qua lăng kính thứ hai thì chùm sáng chỉ bị lệch về phía đáy, vẫn giữ màu đỏ vì là ánh sáng đơn sắc.',
  },
  'hinh-tru': {
    definition: 'Khi quay hình chữ nhật một vòng quanh một cạnh cố định của nó, ta được một hình trụ. Hai đáy là hai hình tròn bằng nhau nằm trên hai mặt phẳng song song; khoảng cách giữa hai đáy là chiều cao của hình trụ.',
    formulas: [
      {
        title: 'Diện tích xung quanh và diện tích toàn phần',
        description: 'Cắt mặt xung quanh theo một đường sinh rồi trải phẳng, ta được hình chữ nhật có một cạnh bằng chu vi đáy $2 \\times \\pi \\times r$, cạnh kia bằng chiều cao $h$:',
        formula: '\\begin{gathered} S_\\text{xq} = 2 \\times \\pi \\times r \\times h \\\\ S_\\text{tp} = S_\\text{xq} + 2 \\times \\pi \\times r^2 \\end{gathered}',
        variables: [
          { symbol: 'r', name: 'Bán kính đáy', unit: 'xentimét (cm)' },
          { symbol: 'h', name: 'Chiều cao', unit: 'xentimét (cm)' },
          { symbol: 'S_\\text{xq}, S_\\text{tp}', name: 'Diện tích xung quanh, toàn phần', unit: 'xentimét vuông (cm²)' },
        ],
        insight: 'Diện tích toàn phần bằng diện tích xung quanh cộng diện tích hai đáy.',
      },
      {
        title: 'Thể tích hình trụ',
        description: 'Thể tích hình trụ bằng diện tích đáy nhân với chiều cao:',
        formula: 'V = \\pi \\times r^2 \\times h',
        variables: [
          { symbol: 'r', name: 'Bán kính đáy', unit: 'xentimét (cm)' },
          { symbol: 'h', name: 'Chiều cao', unit: 'xentimét (cm)' },
          { symbol: 'V', name: 'Thể tích', unit: 'xentimét khối (cm³)' },
        ],
        insight: 'Giữ nguyên chiều cao, bán kính đáy tăng gấp đôi thì thể tích tăng gấp bốn.',
      },
    ],
    example: 'Hình trụ có bán kính đáy 2 cm, chiều cao 5 cm: $S_\\text{xq} = 2 \\times \\pi \\times 2 \\times 5 = 20\\pi\\,\\text{cm}^2$ và $V = \\pi \\times 2^2 \\times 5 = 20\\pi\\,\\text{cm}^3$.',
  },
  'hinh-non': {
    definition: 'Khi quay tam giác vuông một vòng quanh một cạnh góc vuông cố định, ta được một hình nón. Cạnh góc vuông cố định là chiều cao, cạnh góc vuông còn lại là bán kính đáy, cạnh huyền là đường sinh.',
    formulas: [
      {
        title: 'Độ dài đường sinh',
        description: 'Chiều cao, bán kính đáy và đường sinh là ba cạnh của một tam giác vuông. Theo định lí Pythagore:',
        formula: 'l^2 = r^2 + h^2',
        variables: [
          { symbol: 'r', name: 'Bán kính đáy', unit: 'xentimét (cm)' },
          { symbol: 'h', name: 'Chiều cao', unit: 'xentimét (cm)' },
          { symbol: 'l', name: 'Độ dài đường sinh', unit: 'xentimét (cm)' },
        ],
        insight: 'Đường sinh luôn dài hơn chiều cao và dài hơn bán kính đáy.',
      },
      {
        title: 'Diện tích xung quanh và diện tích toàn phần',
        description: 'Trải phẳng mặt xung quanh, ta được hình quạt tròn có bán kính $l$ và độ dài cung bằng chu vi đáy $2 \\times \\pi \\times r$:',
        formula: '\\begin{gathered} S_\\text{xq} = \\pi \\times r \\times l \\\\ S_\\text{tp} = S_\\text{xq} + \\pi \\times r^2 \\end{gathered}',
        variables: [
          { symbol: 'r', name: 'Bán kính đáy', unit: 'xentimét (cm)' },
          { symbol: 'l', name: 'Độ dài đường sinh', unit: 'xentimét (cm)' },
          { symbol: 'S_\\text{xq}, S_\\text{tp}', name: 'Diện tích xung quanh, toàn phần', unit: 'xentimét vuông (cm²)' },
        ],
        insight: 'Hình nón chỉ có một đáy nên chỉ cộng một lần diện tích đáy.',
      },
      {
        title: 'Thể tích hình nón',
        description: 'Thể tích hình nón bằng một phần ba thể tích hình trụ có cùng đáy và cùng chiều cao:',
        formula: 'V = \\frac{1}{3} \\times \\pi \\times r^2 \\times h',
        variables: [
          { symbol: 'r', name: 'Bán kính đáy', unit: 'xentimét (cm)' },
          { symbol: 'h', name: 'Chiều cao', unit: 'xentimét (cm)' },
          { symbol: 'V', name: 'Thể tích', unit: 'xentimét khối (cm³)' },
        ],
        insight: 'Dùng chiều cao $h$, không dùng đường sinh $l$, để tính thể tích.',
      },
    ],
    example: 'Hình nón có bán kính đáy 3 cm, chiều cao 4 cm: $l = \\sqrt{3^2 + 4^2} = 5\\,\\text{cm}$, $S_\\text{xq} = \\pi \\times 3 \\times 5 = 15\\pi\\,\\text{cm}^2$ và $V = \\frac{1}{3} \\times \\pi \\times 3^2 \\times 4 = 12\\pi\\,\\text{cm}^3$.',
  },
};

export function getLessonTheory(slug: LessonSlug) {
  return THEORY[slug];
}
