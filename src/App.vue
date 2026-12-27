<script setup lang="ts">
import { nextTick, onUnmounted } from 'vue'
import { RouterLink, RouterView, START_LOCATION, useRouter } from 'vue-router'
import ThemeToggle from './components/ThemeToggle.vue'
import { useTheme } from './composables/useTheme'
import { useUserStore } from './stores/user'

const { isDark, toggleTheme } = useTheme()
const userStore = useUserStore()
const router = useRouter()

function focusHeading() {
  document.querySelector<HTMLElement>('main h1')?.focus()
}

// После перехода между страницами фокус уходит на заголовок новой страницы (не при первой загрузке)
const stopFocus = router.afterEach(async (to, from) => {
  if (from === START_LOCATION || to.path === from.path) return
  await nextTick()
  focusHeading()
})
onUnmounted(stopFocus)

function logout() {
  userStore.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <!-- preventDefault: обычный якорь изменил бы адрес, который использует роутер -->
  <a class="skip-link" href="#content" @click.prevent="focusHeading"
    >Перейти к содержимому</a
  >

  <header class="header">
    <div class="container header__inner">
      <p class="header__title">To-Do List</p>
      <ThemeToggle :is-dark="isDark" @toggle="toggleTheme" />
    </div>
    <nav class="container nav" aria-label="Основная навигация">
      <template v-if="userStore.isAuthenticated">
        <RouterLink class="nav__link" :to="{ name: 'todo' }">Задачи</RouterLink>
      </template>
      <template v-else>
        <RouterLink class="nav__link" :to="{ name: 'login' }">Вход</RouterLink>
        <RouterLink class="nav__link" :to="{ name: 'register' }"
          >Регистрация</RouterLink
        >
      </template>
      <RouterLink class="nav__link" :to="{ name: 'about' }"
        >О приложении</RouterLink
      >

      <div v-if="userStore.isAuthenticated" class="nav__account">
        <span class="nav__email">{{ userStore.currentUser?.email }}</span>
        <button type="button" class="button" @click="logout">Выйти</button>
      </div>
    </nav>
  </header>

  <main id="content" class="container page">
    <RouterView />
  </main>
</template>
