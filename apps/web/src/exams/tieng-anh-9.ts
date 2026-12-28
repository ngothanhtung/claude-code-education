import type { LessonSlug } from '@/lib/lessons';
import { chon, dethi, dungSai, type ExamData, type Method, type Question } from '@/lib/quiz';
import { castOf } from '@/lib/speech';

/** Phương pháp giải theo dạng câu của đề Tiếng Anh 9 */
const DANG = {
  am: { ten: 'Phần gạch chân phát âm khác', cach: 'Đọc thầm cả bốn từ, chỉ so âm của phần gạch chân.\nCùng cách viết có thể đọc khác nhau (**hear** /hɪə/ và **bear** /beə/), nên đừng đoán theo mặt chữ.\nChú ý chữ câm: **h** trong **hour**, **l** trong **walk**, **s** trong **island**.' },
  nhan: { ten: 'Trọng âm khác', cach: 'Đọc từng từ và đếm xem âm tiết thứ mấy được nhấn.\nTừ có đuôi **-ic**, **-ious**, **-ion**, **-ity**: trọng âm rơi vào âm tiết ngay trước đuôi.' },
  tu: { ten: 'Chọn từ hợp nghĩa', cach: 'Đọc cả câu, đoán nghĩa của chỗ trống trước khi nhìn phương án.\nTìm từ gợi ý trong câu và các cụm từ đi liền nhau, ví dụ **give priority to**, **run out of**.\nThay từng từ vào câu, bỏ những từ làm câu vô lí.' },
  nghia: { ten: 'Từ gần nghĩa, trái nghĩa', cach: 'Xem đề hỏi gần nghĩa (CLOSEST) hay trái nghĩa (OPPOSITE).\nĐoán nghĩa của từ gạch chân từ các từ xung quanh, rồi thay phương án vào câu.' },
  noi: { ten: 'Chọn lời đáp phù hợp', cach: 'Xác định người nói đang làm gì: nhờ giúp, xin phép, xin lỗi, cảm ơn, chúc may mắn…\nChọn câu đáp đúng tình huống. Câu đúng ngữ pháp nhưng lạc ý là sai.' },
  doc: { ten: 'Đọc hiểu', cach: 'Đọc lướt cả bài để nắm ý chính, rồi đọc câu hỏi.\nTìm trong bài câu có từ khóa của câu hỏi. Đề thường diễn đạt lại bằng từ khác.\nÝ chính phải bao được cả bài, không chỉ một đoạn.' },
  nghe: { ten: 'Nghe hiểu', cach: 'Đọc các câu hỏi trước, gạch chân từ khóa: tên, số, nơi chốn, thời gian.\nLần một nghe để nắm ý chung và chọn đáp án. Lần hai nghe để kiểm tra lại.\nCẩn thận khi người nói nhắc hai thông tin rồi mới chọn một.' },
  loai: { ten: 'Dạng đúng của từ', cach: 'Xem chỗ trống cần loại từ nào: sau **a**, **the**, tính từ là danh từ; trước danh từ là tính từ; đi với động từ là trạng từ.\nThêm đầu hoặc đuôi từ cho đúng, rồi xem có cần nghĩa phủ định hay số nhiều không.' },
} satisfies Record<string, Method>;

/** Ngữ pháp của từng Unit */
const NGU_PHAP: Partial<Record<LessonSlug, Method>> = {
  'unit-1': { ten: 'Từ để hỏi trước to V, cụm động từ', cach: '**who / what / where / when / how + to V**: I don’t know what to do.\nCụm động từ có nghĩa riêng, học cả cụm: **pass down** (truyền lại), **run out of** (hết), **look around** (đi quanh ngắm), **get on with** (hòa hợp với).' },
  'unit-2': { ten: 'So sánh kép, cụm động từ', cach: '**The + so sánh hơn + S + V, the + so sánh hơn + S + V**: càng … thì càng …\nTính từ ngắn thêm **-er**, tính từ dài dùng **more**, không dùng cả hai.\nCụm động từ: **carry out** (tiến hành), **come down with** (mắc bệnh), **cut down on** (cắt giảm), **hang out with** (đi chơi với).' },
  'unit-3': { ten: 'Động từ khuyết thiếu trong câu điều kiện loại 1', cach: '**If + S + V (hiện tại đơn), S + can / must / may / might / should + V**.\n**can**: khả năng, được phép; **must**: bắt buộc; **should**: lời khuyên; **may, might**: có thể xảy ra.' },
  'unit-4': { ten: 'Quá khứ tiếp diễn, câu ước với wish', cach: '**was / were + V-ing**: việc đang diễn ra tại một lúc trong quá khứ. Việc xen vào dùng quá khứ đơn: I was cooking when he came.\n**wish + quá khứ đơn**: ước điều trái với hiện tại; **wish + could + V**: ước có thể làm gì.' },
  'unit-5': { ten: 'Thì hiện tại hoàn thành', cach: '**have / has + V3**: trải nghiệm, việc vừa xong, việc kéo dài đến nay.\nDấu hiệu: **ever, never, just, already, yet, since, for, the first time**.\nCó thời điểm rõ trong quá khứ (**yesterday, last week, in 2020**) thì dùng quá khứ đơn.' },
  'unit-6': { ten: 'Động từ theo sau bởi to V hoặc V-ing', cach: '**+ to V**: want, decide, promise, agree, plan, hope, learn.\n**+ V-ing**: enjoy, avoid, mind, suggest, fancy, finish.' },
  'unit-7': { ten: 'Tường thuật câu hỏi Yes / No', cach: '**S + asked (+ O) / wanted to know + if / whether + S + V (lùi thì)**.\nKhông đảo ngữ, bỏ **do, does, did** và dấu hỏi.\nĐổi đại từ và từ chỉ thời gian, nơi chốn: **today** thành **that day**, **here** thành **there**.' },
  'unit-8': { ten: 'Đại từ quan hệ', cach: '**who**: thay cho người; **which**: thay cho vật; **whose**: chỉ sở hữu, đứng trước danh từ.\nTìm danh từ đứng trước chỗ trống, rồi xem sau chỗ trống là động từ hay danh từ.' },
  'unit-9': { ten: 'Mệnh đề quan hệ xác định', cach: 'Mệnh đề cần thiết để biết đang nói về ai, vật nào; không có dấu phẩy.\nDùng **who, which, that, whose**. Bỏ đại từ đã được thay: viết **the book which I bought**, không thêm **it** ở cuối.' },
  'unit-10': { ten: 'Mệnh đề quan hệ không xác định', cach: 'Chỉ thêm thông tin cho danh từ đã rõ (tên riêng, vật duy nhất); có dấu phẩy.\nDùng **who, which, whose**, không dùng **that**.' },
  'unit-11': { ten: 'suggest, advise, recommend', cach: '**suggest / advise / recommend + V-ing**: suggest buying a tablet.\n**suggest / advise / recommend (+ that) + S + should + V**. Có thể bỏ **should**, động từ vẫn ở dạng nguyên thể.' },
  'unit-12': { ten: 'Mệnh đề trạng ngữ', cach: 'Nhượng bộ: **although, though** (mặc dù), không đi cùng **but**.\nNguyên nhân: **because, since, as** (vì), không đi cùng **so**.\nKết quả: **so + tính từ / trạng từ + that**; **such (+ a / an) + tính từ + danh từ + that**.' },
};

type Pick = [bai: LessonSlug, q: string, dap: [string, string, string, string], giai: string];
type Claim = [t: string, d: boolean, vi: string];
/** `dap`: mọi cách viết được chấm đúng, cách đầu hiện làm đáp án */
type Fill = [bai: LessonSlug, q: string, dap: string[], giai: string];

/** Một đề Tiếng Anh, 24 câu; phương án đúng viết ở đầu */
interface Draft {
  /** `nhan`: tìm từ có trọng âm khác, `am`: tìm từ có phần gạch chân đọc khác */
  phatAm: [bai: LessonSlug, dang: 'am' | 'nhan', dap: [string, string, string, string], giai: string][];
  tu: Pick[];
  /** gần nghĩa (CLOSEST) hoặc trái nghĩa (OPPOSITE) với từ gạch chân */
  nghia: [bai: LessonSlug, kieu: 'CLOSEST' | 'OPPOSITE', q: string, dap: [string, string, string, string], giai: string];
  nguPhap: Pick[];
  noi: Pick[];
  doc: { bai: LessonSlug; ten: string; doan: string; hoi: [q: string, dap: [string, string, string, string], giai: string][]; y: Claim[] };
  /** `loi`: mỗi dòng `người nói | câu` */
  nghe: { bai: LessonSlug; de: string; loi: string; y: Claim[]; dien: [q: string, dap: string[], giai: string] };
  /** bốn câu, câu nào viết đúng ngữ pháp */
  cau: [bai: LessonSlug, y: Claim[]];
  loai: Fill;
  chia: Fill;
  viet: Fill[];
}

export function deAnh(seed: number, d: Draft): ExamData {
  const rows = d.nghe.loi.trim().split('\n').map((l) => l.split(' | '));
  const cast = castOf(rows);
  const nghe = rows.map(([who, text], i) => ({ who, text, voice: cast[i] }));
  const doc = { ten: d.doc.ten, doan: d.doc.doan.trim().split('\n') };
  const np = (bai: LessonSlug) => [NGU_PHAP[bai]!];
  const go = ([bai, q, dap, giai]: Fill, pp: Method[]): Question => ({ k: 'dien', bai, q, o: [{ dap: dap[0], chu: dap }], giai, pp });

  return dethi(seed, [
    ...d.phatAm.map(([bai, dang, dap, giai]): Question => ({
      ...chon(bai, dang === 'am' ? 'Choose the word whose underlined part is pronounced differently.' : 'Choose the word whose main stress is placed differently.', dap, giai),
      pp: [DANG[dang]],
    })),
    ...d.tu.map((x): Question => ({ ...chon(...x), pp: [DANG.tu] })),
    { ...chon(d.nghia[0], `Choose the word or phrase ${d.nghia[1]} in meaning to the underlined part.\n${d.nghia[2]}`, d.nghia[3], d.nghia[4]), pp: [DANG.nghia] },
    ...d.nguPhap.map((x): Question => ({ ...chon(...x), pp: np(x[0]) })),
    ...d.noi.map(([bai, q, dap, giai]): Question => ({ ...chon(bai, `Choose the best response.\n${q}`, dap, giai), pp: [DANG.noi] })),
    ...d.doc.hoi.map(([q, dap, giai]): Question => ({ ...chon(d.doc.bai, q, dap, giai), doc, pp: [DANG.doc] })),
    { ...dungSai(d.doc.bai, 'Đọc bài và cho biết mỗi câu đúng hay sai.', d.doc.y), doc, pp: [DANG.doc] },
    { ...dungSai(d.nghe.bai, `${d.nghe.de} Cho biết mỗi câu đúng hay sai.`, d.nghe.y), nghe, pp: [DANG.nghe] },
    { ...dungSai(d.cau[0], 'Mỗi câu sau viết đúng hay sai ngữ pháp?', d.cau[1]), pp: np(d.cau[0]) },
    { ...go([d.nghe.bai, `Nghe lại bài và điền từ hoặc số còn thiếu.\n${d.nghe.dien[0]}`, d.nghe.dien[1], d.nghe.dien[2]], [DANG.nghe]), nghe },
    go([d.loai[0], `Viết dạng đúng của từ trong ngoặc.\n${d.loai[1]}`, d.loai[2], d.loai[3]], [DANG.loai]),
    go([d.chia[0], `Viết dạng đúng của động từ trong ngoặc.\n${d.chia[1]}`, d.chia[2], d.chia[3]], np(d.chia[0])),
    ...d.viet.map(([bai, q, dap, giai]) => go([bai, `Hoàn thành câu thứ hai sao cho cùng nghĩa với câu thứ nhất.\n${q}`, dap, giai], np(bai))),
  ]);
}
