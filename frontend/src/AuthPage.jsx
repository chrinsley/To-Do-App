import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../authContext/authContext'
import axiosInstance from '../axios/axios'

export default function AuthPage({ mode }) {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [firstName, setFirstName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isSignup = mode === 'signup'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      if (isSignup) {
        await axiosInstance.post('/api/users/', {
          first_name: firstName,
          username,
          email,
          password,
        })
        navigate('/login', { replace: true })
      } else {
        const response = await axiosInstance.post('/api/login/', {
          username,
          password,
        })
        login(response.data.access, response.data.refresh)
        navigate('/', { replace: true })
      }
    } catch (cause) {
      const details = cause?.response?.data
      if (typeof details === 'string') {
        setError(details)
      } else if (details && typeof details === 'object') {
        setError(
          Object.entries(details)
            .map(([field, messages]) =>
              `${field}: ${Array.isArray(messages) ? messages.join(' ') : messages}`,
            )
            .join(' '),
        )
      } else {
        setError(cause instanceof Error ? cause.message : 'Something went wrong. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-showcase">
        <Link className="auth-brand" to="/" aria-label="TaskFlow home">
          <span className="nav-logo">✓</span>
          <span>TaskFlow</span>
        </Link>

        <div className="auth-showcase-content">
          <span className="auth-eyebrow">A little more focus, every day</span>
          <h1>Make room for what matters.</h1>
          <p>
            Keep your plans clear, your priorities close, and your progress in
            sight.
          </p>
          <div className="auth-preview" aria-hidden="true">
            <div className="auth-preview-header">
              <span>Today&apos;s focus</span>
              <span className="auth-preview-count">2 of 3</span>
            </div>
            <div className="auth-preview-progress">
              <span />
            </div>
            <div className="auth-preview-task">
              <span className="auth-preview-check">✓</span>
              <span className="auth-preview-done">Plan the week ahead</span>
            </div>
            <div className="auth-preview-task">
              <span className="auth-preview-check">✓</span>
              <span className="auth-preview-done">Reply to project notes</span>
            </div>
            <div className="auth-preview-task">
              <span className="auth-preview-empty" />
              <span>Take a proper lunch break</span>
            </div>
          </div>
        </div>

        <p className="auth-showcase-footer">Small steps add up.</p>
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand">
            <span className="nav-logo">✓</span>
            <span>TaskFlow</span>
          </div>
          <span className="auth-eyebrow">{isSignup ? 'Get started' : 'Welcome back'}</span>
          <h2>{isSignup ? 'Create your account' : 'Sign in to TaskFlow'}</h2>
          <p className="auth-description">
            {isSignup
              ? 'Create a space for your next great day.'
              : 'Pick up right where you left off.'}
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isSignup && (
              <label className="auth-field">
                <span>Full name</span>
                <input
                  type="text"
                  name="first_name"
                  placeholder="Your name"
                  autoComplete="name"
                  required
                  onChange={(event) => setFirstName(event.target.value)}
                />
              </label>
            )}
            {isSignup && (
              <label className="auth-field">
                <span>Email address</span>
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
            )}
            <label className="auth-field">
              <span>Username</span>
              <input
                type="text"
                name="username"
                placeholder="Your username"
                autoComplete="username"
                required
                onChange={(event) => setUsername(event.target.value)}
              />
            </label>
            <label className="auth-field">
              <span>Password</span>
              <input
                type="password"
                name="password"
                placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                minLength={isSignup ? 8 : undefined}
                required
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>

            {error && <p className="error" role="alert">{error}</p>}

            {isSignup ? (
              <label className="auth-terms">
                <input type="checkbox" required />
                <span>
                  I agree to the <a href="#terms">Terms of Service</a> and{' '}
                  <a href="#privacy">Privacy Policy</a>
                </span>
              </label>
            ) : (
              <div className="auth-form-options">
                <label className="auth-remember">
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>
                <a href="#forgot-password">Forgot password?</a>
              </div>
            )}

            <button type="submit" className="auth-submit" disabled={isSubmitting}>
              {isSubmitting ? 'Please wait...' : isSignup ? 'Create account' : 'Sign in'}
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <div className="auth-divider"><span>or continue with</span></div>
          <button type="button" className="auth-google">
            <span className="auth-google-mark" aria-hidden="true">G</span>
            Google
          </button>

          <p className="auth-switch">
            {isSignup ? 'Already have an account?' : 'New to TaskFlow?'}{' '}
            <Link to={isSignup ? '/login' : '/signup'}>
              {isSignup ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </div>
        <p className="auth-legal">© 2026 TaskFlow. Your day, your way.</p>
      </section>
    </main>
  )
}
