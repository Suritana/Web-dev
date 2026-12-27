// crypto.randomUUID() доступен не везде (например, по http://192.168.x.x), поэтому свой генератор
export function createId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}
