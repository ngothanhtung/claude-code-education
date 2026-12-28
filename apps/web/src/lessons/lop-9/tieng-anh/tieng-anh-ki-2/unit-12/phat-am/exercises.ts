import type { SoundExercise } from '@/lib/english';

/** Unit 12, Phát âm: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SoundExercise[] = [
  {
    kieu: 'ngu-dieu',
    de: 'Bạn nói muốn làm đầu bếp. Em ngạc nhiên và hỏi lại: **You want to be a chef?** Cuối câu đọc thế nào?',
    tu: 'You want to be a chef? len | You want to be a chef. xuong',
    cot: '',
    dap: 'lên giọng ở cuối câu | xuống giọng ở cuối câu | giữ giọng ngang cả câu | ngắt giọng sau từ You',
    vi: 'Câu kể dùng để hỏi thì lên giọng ở cuối. Nếu xuống giọng, câu trở thành câu kể bình thường.',
  },
  {
    kieu: 'ngu-dieu',
    de: 'Em kể cho bạn nghe về mẹ: **She works as a surgeon.** Cuối câu đọc thế nào?',
    tu: 'She works as a surgeon. xuong',
    cot: '',
    dap: 'xuống giọng ở cuối câu | lên giọng ở cuối câu | lên giọng ở từ She | giữ giọng ngang cả câu',
    vi: 'Đây là câu kể để thông báo nên xuống giọng ở cuối.',
  },
  {
    kieu: 'ngu-dieu',
    de: 'Bạn nói: **I’m going to a vocational college.** Em ngạc nhiên, muốn hỏi lại. Chọn câu phù hợp.',
    tu: 'You’re not going to high school? len | You’re not going to high school. xuong',
    cot: '',
    dap: 'You’re not going to high school? | You’re not going to high school. | Don’t go to high school! | What a high school!',
    vi: 'Câu kể có dấu chấm hỏi, đọc lên giọng, dùng để hỏi lại khi ngạc nhiên.',
  },
  {
    kieu: 'ngu-dieu',
    de: 'Minh đọc câu **He got the job?** và lên giọng ở cuối. Minh muốn gì?',
    tu: 'He got the job? len | He got the job. xuong',
    cot: '',
    dap: 'hỏi lại để xác nhận | thông báo một tin | ra lệnh cho người nghe | khen người nghe',
    vi: 'Lên giọng ở cuối câu kể là để hỏi. Muốn thông báo tin thì xuống giọng.',
  },
  {
    kieu: 'ngu-dieu',
    de: 'Câu nào là câu kể được dùng như câu hỏi?',
    tu: 'Your brother is a tailor? len | Is your brother a tailor? len | Your brother is a tailor. xuong',
    cot: '',
    dap: 'Your brother is a tailor? | Is your brother a tailor? | What does your brother do? | Your brother is a tailor.',
    vi: 'Câu này giữ trật tự câu kể, chủ ngữ đứng trước **is**, nhưng có dấu chấm hỏi và lên giọng. **Is your brother a tailor?** là câu hỏi thông thường.',
  },
];
