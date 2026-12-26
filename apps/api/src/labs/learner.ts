import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';

const COOKIE = 'simbook_learner';
const PATTERN = new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:;|$)`);
const YEAR = 365 * 24 * 60 * 60 * 1000;

/** Mã người học ẩn danh. Ai có mã thì đọc được bài, nên nó chỉ nằm trong cookie httpOnly, không trả về trong nội dung. */
export const learnerOf = (req: Request): string | null => PATTERN.exec(req.headers.cookie ?? '')?.[1] ?? null;

/** Như trên nhưng cấp mã mới nếu chưa có, và gia hạn cookie */
export function ensureLearner(req: Request, res: Response): string {
  const id = learnerOf(req) ?? randomUUID();
  res.cookie(COOKIE, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: req.headers['x-forwarded-proto'] === 'https',
    maxAge: YEAR,
    path: '/api/v1/labs',
  });
  return id;
}
