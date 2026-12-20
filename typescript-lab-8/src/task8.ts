// Задача 8. Интерфейс и класс хранилища.
export interface Repository<T extends { id: string }> {
  create(item: T): T;
  findById(id: string): T | undefined;
  update(id: string, changes: Partial<Omit<T, 'id'>>): T | undefined;
  delete(id: string): boolean;
}

export class MemoryRepository<T extends { id: string }> implements Repository<T> {
  private readonly items = new Map<string, T>();

  create(item: T): T {
    if (this.items.has(item.id)) {
      throw new Error(`Сущность с id "${item.id}" уже существует`);
    }
    this.items.set(item.id, item);
    return item;
  }

  findById(id: string): T | undefined {
    return this.items.get(id);
  }

  update(id: string, changes: Partial<Omit<T, 'id'>>): T | undefined {
    const existing = this.items.get(id);
    if (existing === undefined) return undefined;
    // id берём из существующей записи, поэтому он не может измениться.
    const updated: T = { ...existing, ...changes, id: existing.id };
    this.items.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.items.delete(id);
  }
}

interface Book {
  id: string;
  title: string;
  author: string;
  year: number;
}

const books = new MemoryRepository<Book>();

console.log('create:', books.create({ id: '1', title: 'Clean Code', author: 'R. Martin', year: 2008 }));
console.log('findById:', books.findById('1'));
console.log('update:', books.update('1', { year: 2009 }));

try {
  books.create({ id: '1', title: 'Дубликат', author: 'Аноним', year: 2000 });
} catch (error) {
  if (error instanceof Error) console.log('Ошибка:', error.message);
}

console.log('update (нет записи):', books.update('404', { year: 1 })); // undefined
console.log('findById (нет записи):', books.findById('404')); // undefined
console.log('delete:', books.delete('1')); // true
console.log('delete повторно:', books.delete('1')); // false
