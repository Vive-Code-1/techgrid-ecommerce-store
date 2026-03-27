import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Package, Eye, EyeOff, Loader2 } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Mode = 'login' | 'register' | 'forgot'

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        navigate('/dashboard')
      } else if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (data.user) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            email,
            full_name: fullName,
            role: 'customer',
          })
        }
        setSuccess('Account created! Redirecting...')
        setTimeout(() => navigate('/dashboard'), 1500)
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth?mode=reset`,
        })
        if (error) throw error
        setSuccess('Password reset email sent. Check your inbox.')
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center hero-grid-bg px-4 py-12">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <Package size={20} className="text-primary-foreground" />
            </div>
            <span className="font-heading text-2xl text-foreground">TechGrid</span>
          </Link>
        </div>

        <div
          className="p-6 squircle"
          style={{
            background: 'var(--glass-bg)',
            backdropFilter: 'blur(24px) saturate(160%)',
            WebkitBackdropFilter: 'blur(24px) saturate(160%)',
            border: '1px solid var(--glass-border-strong)',
            borderRadius: 'var(--r-2xl)',
            boxShadow: 'var(--shadow-glass)',
          }}
        >
          {/* Tabs */}
          {mode !== 'forgot' && (
            <div
            className="flex p-1 gap-1 mb-6"
            style={{ background: 'hsl(var(--secondary)/0.8)', border: '1px solid var(--glass-border)', borderRadius: 'var(--r-pill)' }}
          >
              {(['login', 'register'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => { setMode(m); setError(''); setSuccess('') }}
                  className="flex-1 py-2 text-sm font-bold transition-all capitalize"
                style={{
                  borderRadius: 'var(--r-pill)',
                  ...(mode === m
                    ? { background: 'hsl(var(--primary))', color: 'white', boxShadow: '0 2px 8px hsl(var(--primary)/0.4)' }
                    : { color: 'hsl(var(--muted-foreground))' }
                  ),
                }}
                >
                  {m === 'login' ? 'Sign In' : 'Register'}
                </button>
              ))}
            </div>
          )}

          <h2 className="font-heading text-xl text-foreground mb-5">
            {mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create account' : 'Reset Password'}
          </h2>

          {error && (
            <div className="bg-destructive/10 border border-destructive/30 text-destructive text-sm rounded-lg px-3 py-2 mb-4">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-success/10 border border-success/30 text-success text-sm rounded-lg px-3 py-2 mb-4">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                  className="input-field"
                  required
                />
              </div>
            )}
            <div>
              <label className="text-xs text-muted-foreground mb-1.5 block">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
                required
              />
            </div>
            {mode !== 'forgot' && (
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="input-field pr-10"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="text-right">
                <button type="button" onClick={() => setMode('forgot')} className="text-xs text-primary hover:underline">
                  Forgot password?
                </button>
              </div>
            )}

            <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center py-2.5 disabled:opacity-60">
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : null}
              {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Email'}
            </button>

            {mode === 'forgot' && (
              <button type="button" onClick={() => setMode('login')} className="btn-ghost w-full justify-center text-sm">
                Back to Sign In
              </button>
            )}
          </form>

          {/* Guest checkout */}
          <div className="mt-4 pt-4 border-t border-border text-center">
            <p className="text-xs text-muted-foreground mb-2">No account needed?</p>
            <Link to="/checkout" className="btn-ghost text-xs">
              Continue as Guest
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
