import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  // In Electron desktop mode the app runs locally with no auth requirement
  if (process.env.ELECTRON_MODE === '1') return

  const { pathname } = req.nextUrl

  if (!req.auth && pathname !== '/login') {
    const loginUrl = new URL('/login', req.nextUrl.origin)
    return NextResponse.redirect(loginUrl)
  }

  if (req.auth && pathname === '/login') {
    const mapUrl = new URL('/map', req.nextUrl.origin)
    return NextResponse.redirect(mapUrl)
  }
})

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
