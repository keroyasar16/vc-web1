import { NextAuthOptions, getServerSession } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import { JWT } from 'next-auth/jwt'
import { PanelUser } from '@/types'

const ADMIN_EMAILS = process.env.ADMIN_EMAILS?.split(',').map(e => e.trim().toLowerCase()) || []
console.log('[AUTH] ADMIN_EMAILS loaded:', ADMIN_EMAILS)

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: 'openid email profile',
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      const email = user.email?.toLowerCase()
      const emailInList = email ? ADMIN_EMAILS.includes(email) : false
      console.log('[AUTH] signIn callback - email:', email, 'in list:', emailInList)
      if (!email || !emailInList) {
        console.log('[AUTH] signIn REJECTED:', email)
        return false
      }
      console.log('[AUTH] signIn ALLOWED:', email)
      return true
    },
    async jwt({ token, user, account, trigger, session }) {
      console.log('[AUTH] jwt callback - token:', token?.email, 'user:', user?.email, 'trigger:', trigger)
      if (user) {
        token.id = user.id
        token.email = user.email ?? ''
        token.name = user.name ?? ''
        token.image = user.image ?? ''
        token.role = 'admin'
        token.permissions = ['*']
      }
      if (account) {
        token.accessToken = account.access_token
        token.refreshToken = account.refresh_token
        token.expiresAt = account.expires_at
      }
      return token
    },
    async session({ session, token }) {
      console.log('[AUTH] session callback - token:', token?.email, 'session.user:', session?.user?.email)
      if (session.user) {
        session.user.id = token.id as string
        session.user.email = token.email as string
        session.user.name = token.name as string
        session.user.image = token.image as string
        ;(session.user as PanelUser).role = token.role as PanelUser['role']
        ;(session.user as PanelUser).permissions = token.permissions as string[]
      }
      return session
    },
    async redirect({ url, baseUrl }) {
      console.log('[AUTH] redirect callback - url:', url, 'baseUrl:', baseUrl)
      if (url.startsWith('/') || url.startsWith(baseUrl)) {
        return url
      }
      return `${baseUrl}/dashboard`
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60,
    updateAge: 24 * 60 * 60,
  },
  // Explicit cookie config for localhost
  useSecureCookies: false,
  cookies: {
    sessionToken: {
      name: 'next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: false,
      },
    },
    callbackUrl: {
      name: 'next-auth.callback-url',
      options: {
        sameSite: 'lax',
        path: '/',
        secure: false,
      },
    },
    csrfToken: {
      name: 'next-auth.csrf-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: false,
      },
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
}

export async function getAuthSession() {
  const session = await getServerSession(authOptions)
  return session
}

export function requireAuth(session: Awaited<ReturnType<typeof getAuthSession>>) {
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  return session
}

export function hasPermission(session: Awaited<ReturnType<typeof getAuthSession>>, permission: string): boolean {
  if (!session?.user) return false
  const permissions = (session.user as PanelUser).permissions || []
  return permissions.includes('*') || permissions.includes(permission)
}

export function isSuperAdmin(session: Awaited<ReturnType<typeof getAuthSession>>): boolean {
  if (!session?.user) return false
  return (session.user as PanelUser).role === 'superadmin'
}

declare module 'next-auth' {
  interface Session {
    user: PanelUser & {
      id: string
      email: string
      name: string
      image?: string
    }
  }
  interface User extends PanelUser {}
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    email: string
    name: string
    image?: string
    role: PanelUser['role']
    permissions: string[]
    accessToken?: string
    refreshToken?: string
    expiresAt?: number
  }
}
