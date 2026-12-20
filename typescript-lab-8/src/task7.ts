// Задача 7. Разбиение массива.
export function chunkArray<T>(items: readonly T[], chunkSize: number): T[][] {
  if (!Number.isInteger(chunkSize) || chunkSize <= 0) {
    throw new RangeError(`Размер блока должен быть положительным целым числом, получено: ${chunkSize}`);
  }
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    chunks.push(items.slice(i, i + chunkSize));
  }
  return chunks;
}

console.log(chunkArray([1, 2, 3, 4, 5], 2)); // [ [ 1, 2 ], [ 3, 4 ], [ 5 ] ]
console.log(chunkArray(['a', 'b', 'c', 'd'], 3)); // [ [ 'a', 'b', 'c' ], [ 'd' ] ]
console.log(chunkArray([], 3)); // []

for (const size of [0, -1, 1.5, NaN, Infinity]) {
  try {
    chunkArray([1, 2, 3], size);
  } catch (error) {
    if (error instanceof RangeError) console.log('RangeError:', error.message);
  }
}
