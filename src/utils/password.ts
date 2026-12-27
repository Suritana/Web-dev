const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

export function createSalt(): string {
  return toHex(window.crypto.getRandomValues(new Uint8Array(16)))
}

/**
 * SHA-256 от «соль + пароль»: пароль не лежит в localStorage открытым текстом.
 * Это НЕ настоящая защита: всё происходит в браузере. crypto.subtle есть только на https и localhost.
 */
export async function hashPassword(
  password: string,
  salt: string
): Promise<string> {
  if (!window.crypto?.subtle) {
    throw new Error('Откройте приложение по https или через localhost.')
  }
  const data = new TextEncoder().encode(salt + password)
  return toHex(
    new Uint8Array(await window.crypto.subtle.digest('SHA-256', data))
  )
}
