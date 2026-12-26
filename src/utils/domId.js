/** Безопасная основа для атрибутов id элементов задачи. */
export function domId(taskId) {
  return 'task-' + taskId.replace(/[^a-zA-Z0-9_-]/g, '_');
}
