import { LABS } from './labs';
import { GRADES, LESSONS, SUBJECTS, classHref, getGrade, getTopic, lessonHref, simulationHref, subjectHref } from './lessons';

export interface Redirect {
  source: string;
  destination: string;
  permanent: boolean;
}

/**
 * Đường dẫn cũ, giữ cho liên kết giáo viên đã lưu; nay theo mẫu /lop/<số>/<môn>/<bài>.
 */
export function redirects(): Redirect[] {
  const moved = (source: string, destination: string): Redirect => ({ source, destination, permanent: true });
  return [
    { source: '/lop', destination: '/', permanent: false },
    ...LABS.map(({ slug }) => ({ source: `/phong-thi-nghiem/${slug}`, destination: '/phong-thi-nghiem', permanent: false })),
    ...LESSONS.flatMap(({ slug }) => [
      moved(`/${slug}`, lessonHref(slug)),
      moved(`/${slug}/mo-phong`, simulationHref(slug)),
    ]),
    // Chủ đề cũ của Toán 5, nay xếp theo mục lục SGK
    moved('/lop/5/toan/chu-de/do-luong', '/lop/5/toan'),
    // Tiếng Anh: trước đây mỗi Unit là một chủ đề gồm ba bài, nay là một bài gồm ba phần
    ...LESSONS.filter((l) => getTopic(l.topic).subject === 'tieng-anh-9').flatMap(({ slug }) => [
      moved(`${subjectHref('tieng-anh-9')}/chu-de/${slug}`, lessonHref(slug)),
      ...['tu-vung', 'phat-am', 'ngu-phap'].flatMap((part) => [
        moved(`/${slug}-${part}`, `${lessonHref(slug)}#${part}`),
        moved(`${subjectHref('tieng-anh-9')}/${slug}-${part}`, `${lessonHref(slug)}#${part}`),
      ]),
    ]),
    // Các bài đã tách
    moved('/dong-nang-the-nang-co-nang', lessonHref('co-nang')),
    moved('/cong-va-cong-suat', lessonHref('cong-suat')),
    moved('/cong-suat-dien-dien-nang', lessonHref('cong-suat-dien')),
    moved('/kinh-lup-do-tieu-cu', lessonHref('kinh-lup')),
    moved('/lop/9/vat-ly/kinh-lup-do-tieu-cu', lessonHref('kinh-lup')),
    // Đường dẫn tiếng Anh trước đây
    moved('/classes', '/'),
    ...SUBJECTS.map((s) => moved(`/classes/${getGrade(s.grade).no}/subjects/${s.slug}/topics`, subjectHref(s.id))),
    ...GRADES.flatMap(({ id, no }) => [
      moved(`/classes/${no}`, classHref(id)),
      moved(`/classes/${no}/subjects`, classHref(id)),
      moved(`/classes/${no}/subjects/:subject`, `${classHref(id)}/:subject`),
      moved(`/classes/${no}/subjects/:subject/topics/:topic`, `${classHref(id)}/:subject/chu-de/:topic`),
    ]),
  ];
}
