/** Trang mở sau khi đăng nhập: chỉ nhận trang của chính SimBook, không theo địa chỉ lạ trong đường dẫn */
export function backTo(raw: string | null, origin: string = location.origin): string {
  if (!raw || !URL.canParse(raw, origin)) return '/';
  const url = new URL(raw, origin);
  // "//ten-mien" ở đầu đường dẫn bị trình duyệt hiểu là địa chỉ khác
  return url.origin === origin && !url.pathname.startsWith('//') ? url.pathname + url.search : '/';
}
