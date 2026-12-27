<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import FormField from '../components/FormField.vue'
import { useUserStore } from '../stores/user'

const userStore = useUserStore()
const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    if (await userStore.login(email.value, password.value))
      router.push({ name: 'todo' })
    else error.value = 'Неверный email или пароль.'
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Не удалось войти.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="card" aria-labelledby="page-title">
    <h1 id="page-title" class="card__title" tabindex="-1">Вход</h1>
    <p v-if="route.query.registered" class="notice" role="status">
      Аккаунт создан. Теперь войдите.
    </p>

    <form class="form" novalidate @submit.prevent="submit">
      <FormField
        id="login-email"
        v-model="email"
        label="Email"
        type="email"
        autocomplete="username"
      />
      <FormField
        id="login-password"
        v-model="password"
        label="Пароль"
        type="password"
        autocomplete="current-password"
      />
      <p class="form__error" role="alert">{{ error }}</p>
      <button type="submit" class="button button--primary">Войти</button>
    </form>

    <p class="card__note">
      Нет аккаунта?
      <RouterLink class="link" :to="{ name: 'register' }"
        >Зарегистрируйтесь</RouterLink
      >
    </p>
    <p class="card__note">
      Авторизация учебная: используйте выдуманный email и пароль, которого нет
      нигде больше.
    </p>
  </section>
</template>
