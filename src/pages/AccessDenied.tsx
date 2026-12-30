import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'

export default function AccessDeniedPage() {
    const clearAuth = useAuthStore(state => state.clearAuth)
    const navigate = useNavigate()

    const signOut = () => {
        clearAuth()
        navigate('/login', { replace: true })
    }

    return (
        <main
            role="main"
            style={{
                minHeight: '100vh',
                display: 'grid',
                placeItems: 'center',
                padding: '2rem',
                background: 'var(--bg)',
                color: 'var(--text)',
            }}
        >
            <section
                aria-labelledby="access-denied-title"
                style={{
                    width: 'min(100%, 32rem)',
                    padding: '2rem',
                    border: '1px solid var(--border)',
                    borderRadius: '1rem',
                    background: 'var(--surface)',
                    textAlign: 'center',
                }}
            >
                <p style={{ fontWeight: 700, letterSpacing: '.12em' }}>403 · ACCESS RESTRICTED</p>
                <h1 id="access-denied-title">Access denied</h1>
                <p>Your account does not currently have permission to open this page.</p>
                <button type="button" onClick={signOut}>Sign out</button>
            </section>
        </main>
    )
}
