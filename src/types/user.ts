export interface User {
  id: string
  email: string
  salt: string
  passwordHash: string
}

export type RegistrationErrors = Partial<
  Record<'email' | 'password' | 'confirmation', string>
>
