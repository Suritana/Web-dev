<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import type { Task } from '../types/todo'

const props = defineProps<{
  open: boolean
  task: Task | null // null — добавление, объект — редактирование
}>()
const emit = defineEmits<{ save: [title: string]; close: [] }>()

const dialog = ref<HTMLDialogElement | null>(null)
const input = ref<HTMLInputElement | null>(null)
const title = ref('')
const error = ref('')

const closeDialog = () => dialog.value?.close()

// Побочный эффект: проп open управляет нативным <dialog> через его методы
watch(
  () => props.open,
  async (open) => {
    if (!open) {
      closeDialog()
      return
    }
    title.value = props.task?.title ?? ''
    error.value = ''
    await nextTick() // заголовок и значение поля должны попасть в DOM до открытия
    dialog.value?.showModal() // фокус внутри окна, фон недоступен, Esc закрывает
    input.value?.focus()
  }
)

function submit() {
  const value = title.value.trim()
  if (value === '') {
    error.value = 'Введите название задачи.'
    input.value?.focus()
    return
  }
  emit('save', value)
}

// Клик по затемнённому фону закрывает окно
function onBackdropClick(event: MouseEvent) {
  if (event.target === dialog.value) closeDialog()
}
</script>

<template>
  <dialog
    ref="dialog"
    class="modal"
    aria-labelledby="task-dialog-title"
    @click="onBackdropClick"
    @close="emit('close')"
  >
    <form
      class="modal__content"
      method="dialog"
      novalidate
      @submit.prevent="submit"
    >
      <h2 id="task-dialog-title" class="modal__title">
        {{ task ? 'Редактировать задачу' : 'Новая задача' }}
      </h2>
      <div class="modal__field">
        <label class="modal__label" for="task-title">Название</label>
        <input
          id="task-title"
          ref="input"
          v-model="title"
          class="modal__input"
          name="title"
          type="text"
          maxlength="200"
          autocomplete="off"
          autofocus
          required
          :aria-invalid="Boolean(error)"
          aria-describedby="task-title-error"
        />
        <p id="task-title-error" class="modal__error">{{ error }}</p>
      </div>
      <div class="modal__actions">
        <button type="button" class="button" @click="closeDialog">
          Отмена
        </button>
        <button type="submit" class="button button--primary">Сохранить</button>
      </div>
    </form>
  </dialog>
</template>
