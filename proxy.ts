import { NextRequest, NextResponse } from 'next/server'

// Staging-Schutz: nur aktiv, wenn STAGING_AUTH_USER und STAGING_AUTH_PASSWORD gesetzt sind.
// Lokal (ohne diese Variablen) läuft alles ohne Login.
export function proxy(req: NextRequest) {
  const user = process.env.STAGING_AUTH_USER
  const pass = process.env.STAGING_AUTH_PASSWORD
  if (!user || !pass) return NextResponse.next()

  const header = req.headers.get('authorization')
  if (header?.startsWith('Basic ')) {
    try {
      const decoded = atob(header.slice(6))
      const i = decoded.indexOf(':')
      if (i > -1 && decoded.slice(0, i) === user && decoded.slice(i + 1) === pass) {
        const res = NextResponse.next()
        res.headers.set('X-Robots-Tag', 'noindex, nofollow')
        return res
      }
    } catch {
      // ungültiger Header -> unten 401
    }
  }

  return new NextResponse('Authentifizierung erforderlich', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Keller Galvanik Staging", charset="UTF-8"',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
