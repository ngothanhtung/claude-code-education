/** Bản web triển khai không kèm API: không có tài khoản và nhật ký, mọi thứ khác như cũ */
export const NO_API = process.env.NEXT_PUBLIC_NO_API === '1';

/** `status` 0: không kết nối được, hoặc máy chủ đang lỗi; `retryAfter`: số giây phải chờ khi bị tạm khóa (429) */
export class ApiError extends Error {
  constructor(readonly status: number, readonly retryAfter = 0) {
    super(`API ${status}`);
  }
}

/** Gọi API cùng nguồn; trả về nội dung JSON, hoặc undefined khi API không trả nội dung */
export async function api<T = void>(path: string, method = 'GET', body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, {
      method,
      signal: AbortSignal.timeout(10_000),
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError(0);
  }
  if (!res.ok) throw new ApiError(res.status >= 500 ? 0 : res.status, Number(res.headers.get('Retry-After') ?? 0));
  return (res.status === 204 ? undefined : await res.json()) as T;
}
