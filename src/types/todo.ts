export interface Task {
  id: string
  userId: string
  title: string
  done: boolean
}

/** Часть задачи, к которой можно переместить фокус. */
export type TaskPart = 'done' | 'edit'
