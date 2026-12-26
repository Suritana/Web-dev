import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { useUserStore } from './user.js';
import { createId } from '../utils/createId.js';
import { safeStorage } from '../utils/safeStorage.js';

export const useTodoStore = defineStore(
  'todo',
  () => {
    const userStore = useUserStore();
    const tasks = ref([]); // задачи всех пользователей: { id, userId, title, done }

    // Единственное место, где задачи отбираются по владельцу
    const userTasks = computed(() => tasks.value.filter((task) => task.userId === userStore.currentUserId));
    const doneCount = computed(() => userTasks.value.filter((task) => task.done).length);

    const matches = (task, query) => task.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());

    /** Задачи текущего пользователя по запросу: сначала невыполненные, затем выполненные. */
    function search(query) {
      const found = userTasks.value.filter((task) => matches(task, query));
      return [...found.filter((task) => !task.done), ...found.filter((task) => task.done)];
    }

    // Чужую задачу найти нельзя, поэтому изменить или удалить её тоже нельзя
    const findTask = (id) => userTasks.value.find((task) => task.id === id) ?? null;

    function addTask(title) {
      if (!userStore.isAuthenticated) return null;
      const task = { id: createId(), userId: userStore.currentUserId, title, done: false };
      tasks.value.push(task);
      return task;
    }

    function renameTask(id, title) {
      const task = findTask(id);
      if (task) task.title = title;
    }

    function setDone(id, done) {
      const task = findTask(id);
      if (task) task.done = done;
    }

    function removeTask(id) {
      const task = findTask(id);
      if (task) tasks.value.splice(tasks.value.indexOf(task), 1);
    }

    function sanitize() {
      const seen = new Set();
      const list = Array.isArray(tasks.value) ? tasks.value : [];
      tasks.value = list.filter((task) => {
        const valid =
          typeof task?.id === 'string' &&
          typeof task.userId === 'string' &&
          typeof task.title === 'string' &&
          task.title.trim() !== '' &&
          !seen.has(task.id);
        if (valid) {
          seen.add(task.id);
          task.done = task.done === true;
        }
        return valid;
      });
    }

    return { tasks, userTasks, doneCount, matches, search, findTask, addTask, renameTask, setDone, removeTask, sanitize };
  },
  {
    persist: {
      key: 'todos',
      storage: safeStorage,
      pick: ['tasks'],
      afterHydrate: (context) => context.store.sanitize(),
    },
  },
);
