import { computed, ref, watch } from 'vue'

type Theme = 'light' | 'dark'

/** Светлая и тёмная темы. Начальную тему ставит скрипт в index.html ещё до запуска Vue. */
export function useTheme() {
  const theme = ref<Theme>(
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
  )
  const isDark = computed(() => theme.value === 'dark')

  // Без immediate: системная тема не записывается, пока пользователь сам не нажал переключатель
  watch(theme, (value) => {
    document.documentElement.dataset.theme = value
    try {
      window.localStorage.setItem('theme', value)
    } catch {
      // тема сменится, но не сохранится
    }
  })

  function toggleTheme() {
    theme.value = isDark.value ? 'light' : 'dark'
  }

  return { isDark, toggleTheme }
}
