/** So câu trả lời tiếng Anh: bỏ qua hoa thường, dấu câu, kiểu dấu nháy; don’t = do not */
export const plain = (s: string) =>
  s.toLowerCase().replace(/[’‘]/g, "'").replace(/n't\b/g, ' not').replace(/[^\p{L}\p{N}']+/gu, ' ').trim();
