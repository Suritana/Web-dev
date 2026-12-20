// Задача 9. Условные и сопоставленные типы.
export type DeepReadonly<T> = T extends readonly (infer U)[]
  ? readonly DeepReadonly<U>[]
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

export function deepFreeze<T>(obj: T): DeepReadonly<T> {
  if (typeof obj === 'object' && obj !== null) {
    const values: unknown[] = Object.values(obj);
    for (const value of values) {
      deepFreeze(value);
    }
    Object.freeze(obj);
  }
  // Утверждение типа корректно: все объекты и массивы выше заморожены рекурсивно,
  // а примитивы неизменяемы по природе.
  return obj as DeepReadonly<T>;
}

const config = deepFreeze({
  name: 'app',
  server: { host: 'localhost', ports: [80, 443] },
  users: [
    { id: 1, roles: ['admin', 'dev'] },
    { id: 2, roles: ['guest'] },
  ],
});

console.log('config заморожен:', Object.isFrozen(config));
console.log('server заморожен:', Object.isFrozen(config.server));
console.log('ports заморожен:', Object.isFrozen(config.server.ports));
console.log('users заморожен:', Object.isFrozen(config.users));
console.log('users[0] заморожен:', Object.isFrozen(config.users[0]));
console.log('users[0].roles заморожен:', Object.isFrozen(config.users[0]?.roles));

// Недопустимые присваивания (закомментированы):
// config.name = 'other';             // Ошибка: свойство name доступно только для чтения (readonly).
// config.server.host = 'example.com'; // Ошибка: вложенное поле тоже readonly благодаря DeepReadonly.
// config.server.ports.push(8080);    // Ошибка: у readonly-массива нет метода push.
// config.users[0].id = 5;            // Ошибка: элементы массива — readonly-объекты.
