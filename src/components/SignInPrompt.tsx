import { useEffect, useState, type FormEvent } from 'react'
import { signIn } from '../lib/appAuth'

type Props = {
  onClose: () => void
}

export function SignInPrompt({ onClose }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setChecking(true)
    setError('')
    try {
      const message = await signIn(email, password)
      if (message) {
        setError(message)
        return
      }
      onClose()
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="modal" role="presentation" onClick={onClose}>
      <div
        className="modal__panel gate__panel gate__panel--compact"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sign-in-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal__close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
        <h2 id="sign-in-title" className="gate__title">
          Sign in to edit
        </h2>
        <form className="gate__form" onSubmit={handleSubmit}>
          <label className="gate__label" htmlFor="sign-in-email">
            Email
          </label>
          <input
            id="sign-in-email"
            className="gate__input"
            type="email"
            autoComplete="username"
            required
            value={email}
            disabled={checking}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
          />
          <label className="gate__label" htmlFor="sign-in-password">
            Password
          </label>
          <input
            id="sign-in-password"
            className="gate__input"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            disabled={checking}
            onChange={(e) => {
              setPassword(e.target.value)
              setError('')
            }}
          />
          {error ? (
            <p className="gate__error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="gate__submit" disabled={checking}>
            {checking ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
