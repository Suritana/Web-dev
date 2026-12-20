// Задача 1. Функции и перегрузки.
export function formatInput(value: number): string;
export function formatInput(value: string): string;
export function formatInput(value: Date): string;
export function formatInput(value: number | string | Date): string {
  if (value instanceof Date) {
    return value.toISOString();
  }
  switch (typeof value) {
    case 'number':
      return value.toFixed(2);
    case 'string':
      return value.trim();
    default: {
      // Проверка полноты: если добавить новый тип в объединение, здесь будет ошибка компиляции.
      const unhandled: never = value;
      return unhandled;
    }
  }
}

console.log(formatInput(3.14159));
console.log(formatInput(42));
console.log(`"${formatInput('  hello  ')}"`);
console.log(formatInput(new Date('2024-05-17T10:30:00Z')));
