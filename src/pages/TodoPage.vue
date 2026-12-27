<script setup lang="ts">
import { computed, nextTick, onUnmounted, reactive, ref } from 'vue'
import SearchBar from '../components/SearchBar.vue'
import TodoList from '../components/TodoList.vue'
import AddTodoModal from '../components/AddTodoModal.vue'
import { useTodoStore } from '../stores/todo'
import { useAnnouncer } from '../composables/useAnnouncer'

const todoStore = useTodoStore()
const { message, announce } = useAnnouncer()

const query = ref('') // состояние только этой страницы, поэтому не в сторе
const visibleTasks = computed(() => todoStore.search(query.value))

const addButton = ref<HTMLButtonElement | null>(null)
const list = ref<InstanceType<typeof TodoList> | null>(null)

/* ---------- Модальное окно ---------- */
const dialog = reactive<{ open: boolean; taskId: string | null }>({
  open: false,
  taskId: null
}) // taskId = null — новая задача
const editingTask = computed(() =>
  dialog.taskId ? todoStore.findTask(dialog.taskId) : null
)
let returnFocus: () => void = () => {}

function openDialog(taskId: string | null, trigger: HTMLElement) {
  dialog.taskId = taskId
  dialog.open = true
  returnFocus = () => trigger.focus()
}

function openNewTask() {
  if (addButton.value) openDialog(null, addButton.value)
}

function saveFromDialog(title: string) {
  const id = dialog.taskId
  if (id) {
    todoStore.renameTask(id, title)
    returnFocus = () => {
      if (!list.value?.focusTask(id, 'edit')) addButton.value?.focus()
    }
    announce('Задача переименована')
  } else {
    const task = todoStore.addTask(title)
    if (task && !todoStore.matches(task, query.value)) query.value = ''
    announce('Задача добавлена')
  }
  dialog.open = false
}

function onDialogClosed() {
  dialog.open = false // окно могли закрыть клавишей Esc
  returnFocus()
}

/* ---------- Действия над задачами ---------- */
async function toggleTask(id: string, done: boolean) {
  todoStore.setDone(id, done)
  announce(done ? 'Задача выполнена' : 'Задача снова активна')
  await nextTick()
  list.value?.focusTask(id, 'done')
}

async function deleteTask(id: string) {
  const index = visibleTasks.value.findIndex((task) => task.id === id)
  const neighbour =
    visibleTasks.value[index + 1] ?? visibleTasks.value[index - 1]

  todoStore.removeTask(id)
  announce('Задача удалена')
  await nextTick()

  if (neighbour) list.value?.focusTask(neighbour.id, 'done')
  else addButton.value?.focus()
}

/* ---------- Поиск ---------- */
let searchTimer: ReturnType<typeof setTimeout> | undefined
function search(value: string) {
  query.value = value
  clearTimeout(searchTimer)
  searchTimer = setTimeout(
    () => announce(`Найдено задач: ${visibleTasks.value.length}`),
    500
  )
}
onUnmounted(() => clearTimeout(searchTimer))
</script>

<template>
  <div class="toolbar">
    <SearchBar :model-value="query" @update:model-value="search" />
    <button
      ref="addButton"
      type="button"
      class="button button--primary"
      @click="openNewTask"
    >
      <svg
        class="icon"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
      Добавить задачу
    </button>
  </div>

  <TodoList
    ref="list"
    :tasks="visibleTasks"
    :total="todoStore.userTasks.length"
    :done-count="todoStore.doneCount"
    @toggle="toggleTask"
    @edit="openDialog"
    @delete="deleteTask"
  />

  <p class="visually-hidden" role="status" aria-live="polite">{{ message }}</p>

  <AddTodoModal
    :open="dialog.open"
    :task="editingTask"
    @save="saveFromDialog"
    @close="onDialogClosed"
  />
</template>
