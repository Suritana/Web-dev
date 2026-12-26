<script setup>
import TodoItem from './TodoItem.vue';
import { domId } from '../utils/domId.js';

defineProps({
  tasks: { type: Array, required: true }, // уже отфильтрованные и отсортированные
  total: { type: Number, required: true },
  doneCount: { type: Number, required: true },
});
defineEmits(['toggle', 'edit', 'delete']);

/** Фокус на чекбокс ('done') или кнопку редактирования ('edit') задачи. */
function focusTask(id, part) {
  const element = document.getElementById(`${domId(id)}-${part}`);
  element?.focus();
  return Boolean(element);
}

defineExpose({ focusTask });
</script>

<template>
  <section aria-labelledby="tasks-title">
    <div class="tasks__head">
      <h2 id="tasks-title" class="tasks__title" tabindex="-1">Мои задачи</h2>
      <p class="tasks__summary">Выполнено {{ doneCount }} из {{ total }}</p>
    </div>

    <p v-if="tasks.length === 0" class="tasks__empty">
      {{ total === 0 ? 'Задач пока нет. Добавьте первую!' : 'Ничего не найдено.' }}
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
