import { computed, ref, watch } from 'vue';
import { loadTasks, saveTasks } from '../utils/storage.js';

/** Состояние списка задач и все действия над ним. */
export function useTodos() {
  const tasks = ref(loadTasks());
  const query = ref('');

  function matches(task) {
    return task.title.toLocaleLowerCase().includes(query.value.trim().toLocaleLowerCase());
  }

  // Сначала невыполненные, затем выполненные; порядок внутри групп сохраняется
  const visibleTasks = computed(() => {
    const found = tasks.value.filter(matches);
    return [...found.filter((task) => !task.done), ...found.filter((task) => task.done)];
  });

  const doneCount = computed(() => tasks.value.filter((task) => task.done).length);

  function findTask(id) {
    return tasks.value.find((task) => task.id === id) ?? null;
  }

  function addTask(title) {
    // crypto.randomUUID() доступен не везде (например, по http://192.168.x.x), поэтому свой генератор
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const task = { id, title, done: false };
    tasks.value.push(task);
    if (!matches(task)) query.value = ''; // новая задача не должна «пропасть» из-за поиска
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
    tasks.value = tasks.value.filter((task) => task.id !== id);
  }

  // Побочный эффект: любое изменение списка (в том числе внутри задачи — deep) сохраняется
  watch(tasks, saveTasks, { deep: true });

  return { tasks, query, visibleTasks, doneCount, findTask, addTask, renameTask, setDone, removeTask };
}
