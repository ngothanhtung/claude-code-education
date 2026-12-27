'use client';

import { useState } from 'react';

interface SeqFieldProps {
  id: string;
  label: string;
  value: string;
  /** các chữ cái được dùng: 'ATGC' cho DNA, 'AUGC' cho RNA */
  letters: string;
  min: number;
  max: number;
  /** số nucleotide phải chia hết cho số này */
  multiple?: number;
  /** trình tự phải mở đầu bằng */
  start?: string;
  onChange: (seq: string) => void;
}

/** Ô nhập trình tự nucleotide; chỉ báo giá trị khi hợp lệ, bỏ qua dấu gạch và khoảng trắng */
export default function SeqField({ id, label, value, letters, min, max, multiple = 1, start = '', onChange }: SeqFieldProps) {
  const [text, setText] = useState(value);
  const [invalid, setInvalid] = useState(false);
  const clean = (raw: string) => raw.toUpperCase().replace(/[^A-Z]/g, '');
  const ok = (s: string) =>
    s.length >= min && s.length <= max && s.length % multiple === 0 && s.startsWith(start) && [...s].every((c) => letters.includes(c));
  // Đổi bài tập: viết lại ô nhập; đang gõ thì giữ nguyên chữ của người dùng
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    if (clean(text) !== value) {
      setText(value);
      setInvalid(false);
    }
  }
  const rule = `${min} đến ${max} chữ ${[...letters].join(', ')}${multiple > 1 ? `, số chữ chia hết cho ${multiple}` : ''}${start ? `, mở đầu là ${start}` : ''}`;
  return (
    <div className="field field-t" data-own-keys>
      <div className="field-head">
        <label htmlFor={id}>{label}</label>
      </div>
      <input
        type="text"
        id={id}
        value={text}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        aria-invalid={invalid}
        aria-describedby={`${id}-hint`}
        onChange={(e) => {
          setText(e.target.value.toUpperCase());
          const s = clean(e.target.value);
          setInvalid(!ok(s));
          if (ok(s) && s !== value) onChange(s);
        }}
      />
      <p className="field-hint" id={`${id}-hint`}>{invalid ? `Chưa hợp lệ. Hãy nhập ${rule}` : `Nhập ${rule}`}</p>
    </div>
  );
}
