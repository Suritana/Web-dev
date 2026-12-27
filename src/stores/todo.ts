import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useUserStore } from './user'
import type { Task } from '../types/todo'
import { parseTasks } from '../utils/validate'
import { createId } from '../utils/createId'
import { safeStorage } from '../utils/safeStorage'

export const useTodoStore = defineStore(
  'todo',
  () => {
    const userStore = useUserStore()
    const tasks = ref<Task[]>([]) // задачи всех пользователей

    // Единственное место, где задачи отбираются по владельцу
    const userTasks = computed(() =>
      tasks.value.filter((task) => task.userId === userStore.currentUserId)
    )
    const doneCount = computed(
      () => userTasks.value.filter((task) => task.done).length
    )

    const matches = (task: Task, query: string) =>
      task.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())

    /** Задачи текущего пользователя по запросу: сначала невыполненные, затем выполненные. */
    function search(query: string): Task[] {
      const found = userTasks.value.filter((task) => matches(task, query))
      return [
        ...found.filter((task) => !task.done),
        ...found.filter((task) => task.done)
      ]
    }

    // Чужую задачу найти нельзя, поэтому изменить или удалить её тоже нельзя
    const findTask = (id: string): Task | null =>
      userTasks.value.find((task) => task.id === id) ?? null

    function addTask(title: string): Task | null {
      const userId = userStore.currentUser?.id
      if (!userId) return null
      const task: Task = { id: createId(), userId, title, done: false }
      tasks.value.push(task)
      return task
    }

    function renameTask(id: string, title: string) {
      const task = findTask(id)
      if (task) task.title = title
    }

    function setDone(id: string, done: boolean) {
      const task = findTask(id)
      if (task) task.done = done
    }

    function removeTask(id: string) {
      const task = findTask(id)
      if (task) tasks.value.splice(tasks.value.indexOf(task), 1)
    }

    return {
      tasks,
      userTasks,
      doneCount,
      matches,
      search,
      findTask,
      addTask,
      renameTask,
      setDone,
      removeTask
    }
  },
  {
    persist: {
      key: 'todos',
      storage: safeStorage,
      pick: ['tasks'],
      afterHydrate: ({ store }) => {
        store.$state.tasks = parseTasks(store.$state.tasks)
      }
    }
  }
)
