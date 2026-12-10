import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ClerkProvider } from '@clerk/react'
import './index.css'
import App from './App.jsx'

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
const root = createRoot(document.getElementById('root'))

if (publishableKey) {
  root.render(
    <StrictMode>
      <ClerkProvider publishableKey={publishableKey}>
        <App />
      </ClerkProvider>
    </StrictMode>,
  )
} else {
  root.render(
    <main className="auth-page">
      <section className="auth-card">
        <span className="section-label">SETUP REQUIRED</span>
        <h1>Connect Clerk</h1>
        <p>Add <code>VITE_CLERK_PUBLISHABLE_KEY</code> to <code>Frontend/.env</code>, then restart Vite.</p>
        <p>Get the publishable key from Clerk Dashboard → API keys. Never put the secret key in the frontend.</p>
      </section>
    </main>,
  )
}
