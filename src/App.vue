<script setup>
import { computed, nextTick, reactive, ref } from 'vue';
import ThemeToggle from './components/ThemeToggle.vue';
import SearchBar from './components/SearchBar.vue';
import TodoList from './components/TodoList.vue';
import AddTodoModal from './components/AddTodoModal.vue';
import { useTodos } from './composables/useTodos.js';
import { useTheme } from './composables/useTheme.js';
import { useAnnouncer } from './composables/useAnnouncer.js';

const { tasks, query, visibleTasks, doneCount, findTask, addTask, renameTask, setDone, removeTask } = useTodos();
const { isDark, toggleTheme } = useTheme();
const { message, announce } = useAnnouncer();

const addButton = ref(null); // ссылка на кнопку «Добавить задачу»
const list = ref(null); // ссылка на компонент списка

/* ---------- Модальное окно ---------- */
const dialog = reactive({ open: false, taskId: null }); // taskId = null — новая задача
const editingTask = computed(() => (dialog.taskId ? findTask(dialog.taskId) : null));
let returnFocus = () => {}; // куда вернуть фокус после закрытия окна

function openDialog(taskId, trigger) {
  dialog.taskId = taskId;
  dialog.open = true;
  returnFocus = () => trigger.focus();
}

function saveFromDialog(title) {
  const id = dialog.taskId;
  if (id) {
    renameTask(id, title);
    // Если после переименования задача скрыта поиском, фокус уходит на «Добавить задачу»
    returnFocus = () => {
      if (!list.value.focusTask(id, 'edit')) addButton.value.focus();
    };
    announce('Задача переименована');
  } else {
    addTask(title);
    announce('Задача добавлена');
  }
  dialog.open = false;
}

function onDialogClosed() {
  dialog.open = false; // окно могли закрыть клавишей Esc
  returnFocus();
}

/* ---------- Действия над задачами ---------- */
async function toggleTask(id, done) {
  setDone(id, done);
  announce(done ? 'Задача выполнена' : 'Задача снова активна');
  await nextTick(); // ждём, пока задача переедет на новое место
  list.value.focusTask(id, 'done');
}

async function deleteTask(id) {
  const index = visibleTasks.value.findIndex((task) => task.id === id);
  const neighbour = visibleTasks.value[index + 1] ?? visibleTasks.value[index - 1];

  removeTask(id);
  announce('Задача удалена');
  await nextTick();

  if (neighbour) list.value.focusTask(neighbour.id, 'done');
  else addButton.value.focus();
}

/* ---------- Поиск ---------- */
let searchTimer;
function search(value) {
  query.value = value;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => announce(`Найдено задач: ${visibleTasks.value.length}`), 500);
}
</script>

<template>
  <a class="skip-link" href="#tasks-title">Перейти к списку задач</a>

  <header class="header">
    <div class="container header__inner">
      <h1 class="header__title">To-Do List</h1>
      <ThemeToggle :is-dark="isDark" @toggle="toggleTheme" />
    </div>
  </header>

  <main class="container tasks">
    <div class="toolbar">
      <SearchBar :model-value="query" @update:model-value="search" />
      <button ref="addButton" type="button" class="button button--primary" @click="openDialog(null, $event.currentTarget)">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" /></svg>
        Добавить задачу
      </button>
    </div>

    <TodoList
      ref="list"
      :tasks="visibleTasks"
      :total="tasks.length"
      :done-count="doneCount"
      @toggle="toggleTask"
      @edit="openDialog"
      @delete="deleteTask"
    />

    <p class="visually-hidden" role="status" aria-live="polite">{{ message }}</p>
  </main>

  <AddTodoModal :open="dialog.open" :task="editingTask" @save="saveFromDialog" @close="onDialogClosed" />
</template>
