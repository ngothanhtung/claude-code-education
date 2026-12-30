import type { DataSource } from 'typeorm';

/**
 * Cấp hoặc thu hồi quyền giáo viên (GĐ-01). `who`: tên đăng nhập, hoặc mã tài khoản (người dùng Google không có tên đăng nhập).
 * Người đang ở trong lớp như học sinh thì không cấp: giáo viên của lớp đó đặt lại được mật khẩu của họ.
 */
export async function setTeacher(db: DataSource, who: string, on: boolean): Promise<'xong' | 'khong-co' | 'dang-o-lop'> {
  return db.transaction(async (tx) => {
    const [row] = await tx.query('SELECT id FROM accounts WHERE username = $1 OR id::text = $1 FOR UPDATE', [who.trim().toLowerCase()]);
    if (!row) return 'khong-co';
    if (on && (await tx.query('SELECT 1 FROM class_members WHERE account_id = $1', [row.id])).length) return 'dang-o-lop';
    await tx.query(`UPDATE accounts SET teacher_since = ${on ? 'coalesce(teacher_since, now())' : 'NULL'} WHERE id = $1`, [row.id]);
    return 'xong';
  });
}
