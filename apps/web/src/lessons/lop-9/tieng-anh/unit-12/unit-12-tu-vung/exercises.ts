import type { SentenceExercise } from '@/lib/english';

/** Unit 12, Từ vựng: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**The ____ performed a six-hour operation to save the patient.**`,
    buoc: `The ____ performed a six-hour operation to save the patient.
Thực hiện ca mổ, cứu bệnh nhân. || The ____ performed a six-hour ^operation^ to save the ^patient^.
Bác sĩ phẫu thuật là **surgeon**. || The *surgeon<____* performed a six-hour ^operation^ to save the ^patient^.`,
    dap: 'surgeon | tailor | cashier | mechanic',
    vi: 'Ở đây **operation** là ca mổ nên cần **surgeon**. Các từ kia là thợ may, thu ngân, thợ máy.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**He does the same task again and again. His job is ____.**`,
    buoc: `He does the same task again and again. His job is ____.
Làm đi làm lại cùng một việc. || He does the ^same^ task ^again^ ^and^ ^again^. His job is ____.
Lặp đi lặp lại là **repetitive**. || He does the ^same^ task ^again^ ^and^ ^again^. His job is *repetitive<____*.`,
    dap: 'repetitive | creative | decisive | well-paid',
    vi: '**again and again** ứng với **repetitive**. Câu không nói gì về lương hay sự sáng tạo.',
  },
  {
    dang: 'Từ loại',
    de: `Chọn dạng đúng của từ **decide**.
**A good leader must be ____ in difficult moments.**`,
    buoc: `A good leader must be ____ in difficult moments.
Sau be, tả tính cách của người: cần tính từ. || A good leader must ^be^ ____ in difficult moments.
Quyết đoán là **decisive**. || A good leader must ^be^ *decisive<____* in difficult moments.`,
    dap: 'decisive | decision | decide | decisively',
    vi: 'Sau **be** cần tính từ **decisive**. **decision** là danh từ, **decisively** là trạng từ.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**My brother is learning to repair motorbikes at a ____.**`,
    buoc: `My brother is learning to repair motorbikes at a ____.
Học sửa xe máy: học một nghề. || My brother is ^learning^ to ^repair^ motorbikes at a ____.
Trường dạy nghề là **vocational college**. || My brother is ^learning^ to ^repair^ motorbikes at a *vocational college<____*.`,
    dap: 'vocational college | primary school | travel agency | nature reserve',
    vi: 'Nghề sửa xe học ở **vocational college**. **travel agency** là công ty du lịch, **nature reserve** là khu bảo tồn.',
  },
  {
    dang: 'Điền từ',
    de: `Chọn từ thích hợp điền vào chỗ trống.
**Being a nurse is tiring, but helping people makes the job ____.**`,
    buoc: `Being a nurse is tiring, but helping people makes the job ____.
But: ý sau trái với tiring, là điều tích cực. || Being a nurse is ^tiring^, ^but^ ^helping^ people makes the job ____.
Đáng làm, mang lại niềm vui là **rewarding**. || Being a nurse is ^tiring^, ^but^ ^helping^ people makes the job *rewarding<____*.`,
    dap: 'rewarding | demanding | repetitive | boring',
    vi: 'Sau **but** cần nghĩa tích cực: **rewarding**. Ba từ kia cùng hướng tiêu cực với **tiring**.',
  },
];
