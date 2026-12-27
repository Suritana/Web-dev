<script setup lang="ts">
import TodoItem from './TodoItem.vue'
import type { Task, TaskPart } from '../types/todo'
import { domId } from '../utils/domId'

defineProps<{
  tasks: Task[] // уже отфильтрованные и отсортированные
  total: number
  doneCount: number
}>()
defineEmits<{
  toggle: [id: string, done: boolean]
  edit: [id: string, trigger: HTMLElement]
  delete: [id: string]
}>()

/** Фокус на чекбокс ('done') или кнопку редактирования ('edit') задачи. */
function focusTask(id: string, part: TaskPart): boolean {
  const element = document.getElementById(`${domId(id)}-${part}`)
  element?.focus()
  return Boolean(element)
}

defineExpose({ focusTask })
</script>

<template>
  <section aria-labelledby="tasks-title">
    <div class="tasks__head">
      <h1 id="tasks-title" class="tasks__title" tabindex="-1">Мои задачи</h1>
      <p class="tasks__summary">Выполнено {{ doneCount }} из {{ total }}</p>
    </div>

    <p v-if="tasks.length === 0" class="tasks__empty">
      {{
        total === 0 ? 'Задач пока нет. Добавьте первую!' : 'Ничего не найдено.'
      }}
    </p>

    <ul class="tasks__list">
      <TodoItem
        v-for="task in tasks"
        :key="task.id"
        :task="task"
        @toggle="(id, done) => $emit('toggle', id, done)"
        @edit="(id, trigger) => $emit('edit', id, trigger)"
        @delete="(id) => $emit('delete', id)"
      />
    </ul>
  </section>
</template>
