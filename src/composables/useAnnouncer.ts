import { onUnmounted, ref } from 'vue'

/** Сообщения для скринридера (область aria-live). */
export function useAnnouncer() {
  const message = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined

  function announce(text: string) {
    message.value = '' // очистка нужна, чтобы повторное такое же сообщение тоже прозвучало
    clearTimeout(timer)
    timer = setTimeout(() => {
      message.value = text
    }, 60)
  }

  onUnmounted(() => clearTimeout(timer))

  return { message, announce }
}
