// Задача 3. Брендированный тип и функция-сторож.
export type UserId = string & { readonly brand: unique symbol };

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUserId(value: unknown): value is UserId {
  return typeof value === 'string' && uuidPattern.test(value);
}

interface UserProfile {
  id: UserId;
  name: string;
}

export function getUserProfile(id: UserId): UserProfile {
  return { id, name: 'Демо-пользователь' };
}

function tryGetProfile(value: unknown): void {
  if (isUserId(value)) {
    console.log('Профиль:', getUserProfile(value));
  } else {
    console.log('Не является UserId:', value);
  }
}

tryGetProfile('123e4567-e89b-12d3-a456-426614174000'); // корректный UUID
tryGetProfile('not-a-uuid'); // некорректная строка
tryGetProfile(12345); // другой тип
