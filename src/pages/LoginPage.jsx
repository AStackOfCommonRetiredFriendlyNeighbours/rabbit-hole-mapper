import { useState } from 'react'
import { Navigate, useOutletContext } from 'react-router'

const demoUsername = 'demo'
const demoPassword = 'rabbit-hole'

export default function LoginPage() {
  const { isSignedIn, signIn } = useOutletContext()
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    if (fields.get('username').trim() !== demoUsername || fields.get('password') !== demoPassword) {
      setError('Incorrect username or password. Try the demo credentials below.')
      return
    }

    signIn(demoUsername)
  }

  if (isSignedIn) return <Navigate to="/" replace />

  return (
    <section className="login-card" aria-labelledby="login-title">
      <h1 id="login-title">Login</h1>
      <p>Sign in to open your Rabbit Holes.</p>
      <form className="login-form" onSubmit={handleSubmit} onChange={() => setError('')}>
        <div className="node-field">
          <label htmlFor="login-username">Username</label>
          <input id="login-username" name="username" autoComplete="username" required />
        </div>
        <div className="node-field">
          <label htmlFor="login-password">Password</label>
          <input id="login-password" name="password" type="password" autoComplete="current-password" required />
        </div>
        {error && <p className="login-error" role="alert">{error}</p>}
        <button className="accent-action" type="submit">Sign in</button>
      </form>
      <p className="login-demo">Demo username <code>{demoUsername}</code> · Password <code>{demoPassword}</code></p>
    </section>
  )
}
