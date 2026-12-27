// TypeScript не проверяет localStorage во время работы, поэтому проверяем данные сами
import type { Task } from '../types/todo'
import type { User } from '../types/user'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function parseTasks(value: unknown): Task[] {
  if (!Array.isArray(value)) return []

  const items: unknown[] = value
  const tasks = new Map<string, Task>()
  for (const item of items) {
    if (!isRecord(item)) continue
    const { id, userId, title, done } = item
    if (typeof id !== 'string' || typeof userId !== 'string') continue
    if (typeof title !== 'string' || title.trim() === '' || tasks.has(id))
      continue
    tasks.set(id, { id, userId, title, done: done === true })
  }
  return [...tasks.values()]
}

export function parseUsers(value: unknown): User[] {
  if (!Array.isArray(value)) return []

  const items: unknown[] = value
  return items.flatMap((item) => {
    if (!isRecord(item)) return []
    const { id, email, salt, passwordHash } = item
    if (
      typeof id !== 'string' ||
      typeof email !== 'string' ||
      typeof salt !== 'string' ||
      typeof passwordHash !== 'string'
    ) {
      return []
    }
    return [{ id, email, salt, passwordHash }]
  })
}
