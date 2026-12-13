import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const path = req.nextUrl.pathname

    // Root redirect to dashboard
    if (path === '/') {
      return NextResponse.redirect(new URL('/dashboard', req.url))
    }

    // Allow access to login page
    if (path === '/login') {
      if (token) {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }
      return NextResponse.next()
    }

    // Protect dashboard routes
    if (path.startsWith('/dashboard')) {
      if (!token) {
        const loginUrl = new URL('/login', req.url)
        loginUrl.searchParams.set('callbackUrl', path)
        return NextResponse.redirect(loginUrl)
      }
    }

    // Protect API routes (except auth)
    if (path.startsWith('/api/') && !path.startsWith('/api/auth/')) {
      if (!token) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname

        // Allow login page without token
        if (path === '/login') return true

        // Root redirect handled in middleware function
        if (path === '/') return true

        // Allow auth API routes without token
        if (path.startsWith('/api/auth/')) return true

        // Require token for dashboard and API routes
        if (path.startsWith('/dashboard') || (path.startsWith('/api/') && !path.startsWith('/api/auth/'))) {
          return !!token
        }

        return true
      },
    },
  }
)

export const config = {
  matcher: [
    '/',
    '/dashboard/:path*',
    '/api/((?!auth).)*',  // Exclude /api/auth/*
    '/login',
  ],
}
