import type { Access, FieldAccess } from 'payload'

type Role = 'admin' | 'editor'

const hasRole = (user: unknown, roles: Role[]): boolean => {
  const role = (user as { role?: Role } | null)?.role
  return Boolean(role && roles.includes(role))
}

/** Bármely bejelentkezett felhasználó (admin vagy szerkesztő). */
export const authenticated: Access = ({ req: { user } }) => Boolean(user)

/** Csak admin. */
export const adminOnly: Access = ({ req: { user } }) => hasRole(user, ['admin'])

export const adminOnlyField: FieldAccess = ({ req: { user } }) => hasRole(user, ['admin'])

/** Publikus olvasás: a látogató csak a publikált tartalmat látja, a bejelentkezett mindent. */
export const publishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}

export const anyone: Access = () => true
