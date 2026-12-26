const STORAGE_KEY = 'todo-tasks'; // тот же ключ, что в лабораторной №4: старые задачи не пропадут

/** Читает задачи. Пустое, повреждённое или недоступное хранилище даёт пустой список. */
export function loadTasks() {
  try {
    const data = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(data)) return [];

    const seen = new Set();
    const result = [];
    for (const item of data) {
      const valid =
        item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        item.title.trim() !== '' &&
        !seen.has(item.id);
      if (valid) {
        seen.add(item.id);
        result.push({ id: item.id, title: item.title, done: item.done === true });
      }
    }
    return result;
  } catch {
    return [];
  }
}

export function saveTasks(tasks) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // хранилище недоступно или переполнено: приложение работает без сохранения
  }
}
