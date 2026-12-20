// Задача 4. Иммутабельные операции с тегами.
export function addTag(tags: readonly string[], tag: string): string[] {
  return tags.includes(tag) ? [...tags] : [...tags, tag];
}

export function removeTag(tags: readonly string[], tag: string): string[] {
  return tags.filter((item) => item !== tag);
}

export function mergeTags(first: readonly string[], second: readonly string[]): string[] {
  const result: string[] = [];
  for (const tag of [...first, ...second]) {
    if (!result.includes(tag)) result.push(tag);
  }
  return result;
}

const original: readonly string[] = ['js', 'ts', 'js', 'Vue'];
const other: readonly string[] = ['ts', 'node', 'vue'];

console.log(addTag(original, 'node')); // [ 'js', 'ts', 'js', 'Vue', 'node' ]
console.log(addTag(original, 'ts')); // тег уже есть — копия без изменений
console.log(removeTag(original, 'js')); // [ 'ts', 'Vue' ]
console.log(mergeTags(original, other)); // [ 'js', 'ts', 'Vue', 'node', 'vue' ]
console.log('Исходные массивы:', original, other);
