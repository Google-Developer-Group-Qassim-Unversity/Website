import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { getValidatedRedirectParam } from '@/lib/redirect-config'
import {
  LANGUAGE_COOKIE,
  LANGUAGE_COOKIE_MAX_AGE,
  languageFromParam,
  withoutLanguageParam,
} from '@/lib/language-param'

declare global {
  interface CustomJwtSessionClaims {
    metadata: {
      onboardingComplete?: boolean
      uni_id?: string
      fullArabicName?: string
      saudiPhone?: string
      gender?: 'male' | 'female'
      personalEmail?: string
      uniLevel?: number
      uniCollege?: string
    }
  }
}

// The sign-in/up funnel: reachable while signed out, but if someone's
// already fully authenticated there's nothing for them to do here - bounce
// them at the server, before any client JS (let alone Clerk's client SDK)
// has to load. This is what keeps these pages from ever needing a client-side
// "isLoaded" loading state for that case.
const isSignInFlow = createRouteMatcher([
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/forgot-password(.*)',
])

// /onboarding is exempt from the onboarding-completion gate below for the
// opposite reason: an authenticated-but-not-onboarded user visiting it must
// NOT be redirected back to itself (infinite loop). Its own layout already
// redirects away the other direction, once onboarding is actually complete.
const isOnboarding = createRouteMatcher(['/onboarding(.*)'])

// The policies and the support page stay readable for a signed-in visitor who has not finished onboarding: the
// member app links to them from its welcome and settings screens, and the store listings link to them.
const isPolicyPage = createRouteMatcher(['/privacy', '/terms', '/support'])

// `/app` sends a phone to the member app's store: anyone who opens the link gets there, onboarded or not.
const isAppLink = createRouteMatcher(['/app'])

export default clerkMiddleware(async (auth, req) => {
  // `?lang=ar|en` (lib/language-param.ts): remember the language, then load the same page without the parameter.
  const lang = req.nextUrl.pathname.startsWith('/api') ? null : languageFromParam(req.nextUrl.searchParams)
  if (lang) {
    const response = NextResponse.redirect(withoutLanguageParam(req.nextUrl.href))
    response.cookies.set(LANGUAGE_COOKIE, lang, { path: '/', maxAge: LANGUAGE_COOKIE_MAX_AGE, sameSite: 'lax' })
    return response
  }

  const { userId, sessionClaims } = await auth()
  const onboarded = !!sessionClaims?.metadata?.onboardingComplete

  if (isSignInFlow(req)) {
    if (userId && onboarded) {
      // An already-authenticated visitor has nothing to do on this page - bounce
      // them off. If they were sent here by another app (e.g. the admin app's
      // cross-app sign-in handoff) with a validated redirect_url, honor it
      // instead of always landing on this app's own homepage.
      const redirectParam = getValidatedRedirectParam(req.nextUrl.searchParams)
      return NextResponse.redirect(redirectParam ?? new URL('/', req.url))
    }
    return NextResponse.next()
  }

  if (isOnboarding(req) || isPolicyPage(req) || isAppLink(req)) {
    return NextResponse.next()
  }

  // Check if user is authenticated and has not completed onboarding
  if (userId && !onboarded) {
    return NextResponse.redirect(new URL('/onboarding', req.url))
  }
  return NextResponse.next()
})

export const config = {
  matcher: [
    // Skip Next.js internals, Apple Universal Links verification, and static files
    '/((?!_next|\\.well-known|apple-app-site-association$|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}
