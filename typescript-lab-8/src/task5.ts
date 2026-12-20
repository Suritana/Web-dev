// Задача 5. Pipeline и обобщения.
export function applyPipeline<A, B>(input: A, step1: (value: A) => B): B;
export function applyPipeline<A, B, C>(input: A, step1: (value: A) => B, step2: (value: B) => C): C;
export function applyPipeline<A, B, C, D>(
  input: A,
  step1: (value: A) => B,
  step2: (value: B) => C,
  step3: (value: C) => D,
): D;
export function applyPipeline(input: unknown, ...steps: ReadonlyArray<(value: never) => unknown>): unknown {
  // Утверждение типа локально: совместимость соседних шагов (выход i-го = вход (i+1)-го)
  // гарантируют публичные перегрузки, поэтому в реализации шаги можно вызывать со значением unknown.
  return steps.reduce<unknown>((acc, step) => (step as (value: unknown) => unknown)(acc), input);
}

// number → number → string → string
const result = applyPipeline(
  5,
  (n) => n * 2,
  (n) => `значение: ${n}`,
  (s) => s.toUpperCase(),
);
console.log(result); // ЗНАЧЕНИЕ: 10

console.log(applyPipeline('  abc ', (s) => s.trim())); // abc
console.log(applyPipeline(3, (n) => n + 1, (n) => n * n)); // 16

// Несовместимый вызов (закомментирован):
// applyPipeline(5, (n) => n * 2, (s: string) => s.length);
// Ошибка типов: первый шаг возвращает number, а второй ожидает string,
// поэтому тип B не удаётся вывести одновременно как number и string.
