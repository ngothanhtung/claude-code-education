import type { SentenceExercise } from '@/lib/english';

/** Unit 6, Ngữ pháp: 5 bài tập (cách viết xem lib/english.ts) */
export const EXERCISES: SentenceExercise[] = [
  {
    dang: 'to V hay V-ing',
    de: `Chọn dạng đúng của động từ **live**.
**My brother has decided ____ alone near his university.**`,
    buoc: `My brother has decided ____ alone near his university.
Động từ đứng trước là decide. || My brother has ^decided^ ____ alone near his university.
**decide** đi với to V: **to live**. || My brother has ^decided^ *to live<____* alone near his university.`,
    dap: 'to live | living | live | lived',
    vi: '**decide to do something**: quyết định làm gì.',
  },
  {
    dang: 'to V hay V-ing',
    de: `Chọn dạng đúng của động từ **listen**.
**My grandparents enjoy ____ to folk songs.**`,
    buoc: `My grandparents enjoy ____ to folk songs.
Động từ đứng trước là enjoy. || My grandparents ^enjoy^ ____ to folk songs.
**enjoy** đi với V-ing: **listening**. || My grandparents ^enjoy^ *listening<____* to folk songs.`,
    dap: 'listening | to listen | listen | listened',
    vi: '**enjoy doing something**: thích làm gì. Không dùng **enjoy to do**.',
  },
  {
    dang: 'to V hay V-ing',
    de: `Chọn dạng đúng của động từ **use**.
**Try to avoid ____ your phone at dinner.**`,
    buoc: `Try to avoid ____ your phone at dinner.
Động từ đứng ngay trước chỗ trống là avoid. || Try to ^avoid^ ____ your phone at dinner.
**avoid** đi với V-ing: **using**. || Try to ^avoid^ *using<____* your phone at dinner.`,
    dap: 'using | to use | use | used',
    vi: '**avoid doing something**: tránh làm gì. **try to** đi với **avoid**, không quyết định dạng của **use**.',
  },
  {
    dang: 'Dạng phủ định',
    de: `Chọn dạng đúng điền vào chỗ trống.
**She promised ____ late for the family dinner again.**`,
    buoc: `She promised ____ late for the family dinner again.
Động từ đứng trước là promise, đi với to V. || She ^promised^ ____ late for the family dinner ^again^.
Hứa không đến muộn: đặt **not** trước to V. || She ^promised^ *not to be<____* late for the family dinner ^again^.`,
    dap: 'not to be | to not being | not being | don’t be',
    vi: '**promise to do**, phủ định là **promise not to do**: **not** đứng trước **to**.',
  },
  {
    dang: 'Hai động từ trong một câu',
    de: `Chọn cặp từ đúng điền vào hai chỗ trống.
**I want ____ the piano, and I don’t mind ____ every day.**`,
    buoc: `I want ____ the piano, and I don’t mind ____ every day.
Chỗ thứ nhất theo sau want, chỗ thứ hai theo sau mind. || I ^want^ ____ the piano, and I don’t ^mind^ ____ every day.
**want** đi với to V. || I ^want^ *to learn<____* the piano, and I don’t ^mind^ ____ every day.
**mind** đi với V-ing. || I ^want^ *to learn* the piano, and I don’t ^mind^ *practising<____* every day.`,
    dap: 'to learn … practising | learning … to practise | to learn … to practise | learning … practising',
    vi: '**want to do** và **mind doing**. Phải đúng cả hai chỗ.',
  },
];
