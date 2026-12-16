// Front-end only: stands in for the auth API.
export const EXISTING_EMAIL = 'santosh@example.com'
export const DEMO_PASSWORD = 'Passw0rd!'
export const WRONG_CODE = '000000'
export const TAKEN_USERNAMES = ['admin', 'support', 'creator']

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
export const isStrongPassword = (v: string) => v.length >= 8 && /[a-z]/i.test(v) && /\d/.test(v) && /[^a-z0-9]/i.test(v)

export interface Flow {
  email?: string
  phone?: string
}
