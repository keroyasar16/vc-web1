'use client'

import * as React from 'react'
import { Suspense } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, AlertCircle, CheckCircle } from 'lucide-react'

function LoginForm() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error')
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard'
  const [isLoading, setIsLoading] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [isEmailLogin, setIsEmailLogin] = React.useState(false)

  React.useEffect(() => {
    if (error === 'AccessDenied') {
      setFormError('Bu e-posta adresi yönetici panelinine erişim yetkisine sahip değil.')
    } else if (error === 'OAuthSignin') {
      setFormError('Google ile giriş yapılırken bir hata oluştu. Lütfen tekrar deneyin.')
    } else if (error === 'CredentialsSignin') {
      setFormError('E-posta veya şifre hatalı.')
    } else if (error) {
      setFormError('Giriş yapılırken bir hata oluştu.')
    }
  }, [error])

  const handleGoogleSignIn = async () => {
    setIsLoading(true)
    setFormError(null)
    await signIn('google', { callbackUrl })
  }

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      setFormError('E-posta ve şifre gerekli.')
      return
    }
    setIsLoading(true)
    setFormError(null)
    const result = await signIn('credentials', {
      email,
      password,
      callbackUrl,
      redirect: false,
    })
    if (result?.error) {
      setFormError('E-posta veya şifre hatalı.')
      setIsLoading(false)
    } else if (result?.ok) {
      window.location.href = callbackUrl
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center">
              <svg className="h-7 w-7 text-primary-foreground" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="text-2xl font-bold text-foreground">VC Admin Panel</span>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Yönetici Girişi</h1>
          <p className="text-muted-foreground mt-2">Yönetici panelinize erişmek için Google hesabınızla giriş yapın</p>
        </div>

        <Card className="shadow-xl">
          <CardHeader className="text-center">
            <CardTitle>Yönetici Girişi</CardTitle>
            <CardDescription>
              Yetkili yönetici e-posta adresinizle giriş yapın
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {formError && (
              <Alert variant="destructive" className="gap-2">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-3" role="tablist">
              <div className="flex gap-2" role="tablist">
                <button
                  role="tab"
                  aria-selected={!isEmailLogin}
                  onClick={() => { setIsEmailLogin(false); setFormError(null); }}
                  className={cn(
                    'flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors',
                    !isEmailLogin
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent'
                  )}
                >
                  Google ile Giriş
                </button>
                <button
                  role="tab"
                  aria-selected={isEmailLogin}
                  onClick={() => { setIsEmailLogin(true); setFormError(null); }}
                  className={cn(
                    'flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors',
                    isEmailLogin
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent'
                  )}
                >
                  E-posta / Şifre
                </button>
              </div>

              {!isEmailLogin ? (
                <Button
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="w-full gap-2"
                  size="lg"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span>Google ile devam et</span>
                  {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                </Button>
              ) : (
                <form onSubmit={handleEmailSignIn} className="space-y-4">
                  <Input
                    label="E-posta"
                    type="email"
                    placeholder="admin@vcchats.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    disabled={isLoading}
                  />
                  <Input
                    label="Şifre"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    disabled={isLoading}
                  />
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Giriş yapılıyor...
                      </>
                    ) : (
                      'E-posta ile giriş'
                    )}
                  </Button>
                </form>
              )}
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4 text-center">
            <p className="text-sm text-muted-foreground">
              Yetkili değilsiniz? <Link href="https://vcchats.com" className="text-primary hover:underline">VC Chats</Link> ana sayfasına dönün.
            </p>
            <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
              <span>Sadece yetkili e-postalar erişebilir</span>
              <CheckCircle className="h-3 w-3 text-green-500" />
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
      <LoginForm />
    </Suspense>
  )
}
