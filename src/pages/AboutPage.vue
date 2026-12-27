<script setup lang="ts">
import { computed } from 'vue'
import { useTodoStore } from '../stores/todo'
import { useUserStore } from '../stores/user'

const todoStore = useTodoStore()
const userStore = useUserStore()

const total = computed(() => todoStore.userTasks.length)
const percent = computed(() =>
  total.value ? Math.round((todoStore.doneCount / total.value) * 100) : 0
)

const history = [
  {
    lab: 'Лабораторная 4',
    text: 'Первая версия списка задач: vanilla JS, Sass, две темы и требования доступности.'
  },
  {
    lab: 'Лабораторная 6',
    text: 'Переход на Vue 3 и Vite: интерфейс разделён на компоненты.'
  },
  {
    lab: 'Лабораторная 7',
    text: 'Pinia, маршруты и учебная регистрация: у каждого пользователя свой список.'
  },
  {
    lab: 'Лабораторная 9',
    text: 'Перенос на TypeScript, проверки ESLint и Prettier.'
  }
]

const keys = [
  { key: 'Tab', action: 'перейти к следующему элементу' },
  { key: 'Enter', action: 'нажать кнопку или ссылку' },
  { key: 'Space', action: 'отметить задачу' },
  { key: 'Esc', action: 'закрыть окно задачи' }
]
</script>

<template>
  <article class="about">
    <header class="about__hero">
      <h1 class="about__title" tabindex="-1">О приложении</h1>
      <p>
        Список дел, который вырос из одной HTML-страницы в приложение на Vue.
        Работает целиком в браузере, без сервера.
      </p>
    </header>

    <section class="card" aria-labelledby="stats-title">
      <h2 id="stats-title" class="card__title">Статистика</h2>
      <template v-if="userStore.isAuthenticated">
        <p>
          Выполнено {{ todoStore.doneCount }} из {{ total }} ваших задач ({{
            percent
          }}%).
        </p>
        <progress
          class="about__progress"
          :value="percent"
          max="100"
          aria-label="Доля выполненных задач"
        >
          {{ percent }}%
        </progress>
      </template>
      <p v-else>Войдите, чтобы увидеть, сколько задач вы выполнили.</p>
      <p class="card__note">
        Аккаунтов в этом браузере: {{ userStore.users.length }}.
      </p>
    </section>

    <section class="card" aria-labelledby="history-title">
      <h2 id="history-title" class="card__title">История разработки</h2>
      <ol class="timeline">
        <li v-for="step in history" :key="step.lab" class="timeline__item">
          <h3 class="timeline__name">{{ step.lab }}</h3>
          <p>{{ step.text }}</p>
        </li>
      </ol>
    </section>

    <section class="card" aria-labelledby="keys-title">
      <h2 id="keys-title" class="card__title">Управление с клавиатуры</h2>
      <dl class="keys">
        <div v-for="item in keys" :key="item.key" class="keys__row">
          <dt>
            <kbd class="keys__key">{{ item.key }}</kbd>
          </dt>
          <dd>{{ item.action }}</dd>
        </div>
      </dl>
    </section>

    <p class="card__note">
      Регистрация здесь учебная и не защищает данные: всё хранится в
      localStorage этого браузера.
    </p>
  </article>
</template>
