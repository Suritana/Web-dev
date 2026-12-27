<script setup lang="ts">
import { computed } from 'vue'
import type { Task } from '../types/todo'
import { domId } from '../utils/domId'

const props = defineProps<{ task: Task }>()
const emit = defineEmits<{
  toggle: [id: string, done: boolean]
  edit: [id: string, trigger: HTMLElement]
  delete: [id: string]
}>()

function onToggle(event: Event) {
  if (event.target instanceof HTMLInputElement)
    emit('toggle', props.task.id, event.target.checked)
}

function onEdit(event: MouseEvent) {
  if (event.currentTarget instanceof HTMLElement)
    emit('edit', props.task.id, event.currentTarget)
}

const base = computed(() => domId(props.task.id))
</script>

<template>
  <li class="task" :data-done="task.done">
    <input
      :id="`${base}-done`"
      class="task__checkbox"
      type="checkbox"
      :checked="task.done"
      @change="onToggle"
    />
    <label :id="`${base}-title`" class="task__title" :for="`${base}-done`">{{
      task.title
    }}</label>
    <div class="task__actions">
      <!-- Доступное имя кнопки = её скрытый текст + название задачи -->
      <button
        :id="`${base}-edit`"
        type="button"
        class="icon-button"
        :aria-labelledby="`${base}-edit ${base}-title`"
        @click="onEdit"
      >
        <span class="visually-hidden">Редактировать задачу</span>
        <svg
          class="icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      </button>
      <button
        :id="`${base}-delete`"
        type="button"
        class="icon-button icon-button--danger"
        :aria-labelledby="`${base}-delete ${base}-title`"
        @click="$emit('delete', task.id)"
      >
        <span class="visually-hidden">Удалить задачу</span>
        <svg
          class="icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="M19 6l-1 14H6L5 6" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
        </svg>
      </button>
    </div>
  </li>
</template>
