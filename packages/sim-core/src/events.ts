/** Kênh sự kiện có kiểu; mỗi mô phỏng có một kênh riêng, không có kênh toàn cục */
export class EventBus<Events extends object> {
  private readonly handlers = new Map<keyof Events, Set<(payload: never) => void>>();

  /** Trả về hàm hủy đăng ký */
  on<K extends keyof Events>(type: K, handler: (payload: Events[K]) => void): () => void {
    const set = this.handlers.get(type) ?? new Set();
    this.handlers.set(type, set);
    set.add(handler);
    return () => void set.delete(handler);
  }

  emit<K extends keyof Events>(type: K, payload: Events[K]): void {
    for (const handler of [...(this.handlers.get(type) ?? [])]) (handler as (p: Events[K]) => void)(payload);
  }
}
