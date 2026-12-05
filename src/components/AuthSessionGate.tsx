import { useEffect, useState, type ReactNode } from 'react'
import axios from 'axios'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/store/auth'

interface Props {
    children: ReactNode
}

export default function AuthSessionGate({ children }: Props) {
    const token = useAuthStore((state) => state.token)
    const user = useAuthStore((state) => state.user)
    const setAuth = useAuthStore((state) => state.setAuth)
    const clearAuth = useAuthStore((state) => state.clearAuth)
    const [attempt, setAttempt] = useState(0)
    const [restoreError, setRestoreError] = useState<{ token: string; attempt: number } | null>(null)

    useEffect(() => {
        if (!token || user) return

        let active = true

        authApi.me()
            .then((me) => {
                if (active) setAuth(token, me)
            })
            .catch((error: unknown) => {
                if (!active) return
                if (axios.isAxiosError(error) && error.response?.status === 401) {
                    clearAuth()
                    return
                }
                setRestoreError({ token, attempt })
            })

        return () => {
            active = false
        }
    }, [token, user, setAuth, clearAuth, attempt])

    const hasRestoreError =
        token !== null &&
        restoreError?.token === token &&
        restoreError.attempt === attempt

    if (token && !user) {
        if (hasRestoreError) {
            return (
                <main role="alert" style={{ minHeight: '50vh', display: 'grid', placeContent: 'center', gap: 12, textAlign: 'center', padding: 24 }}>
                    <h1>Unable to restore your session</h1>
                    <p>Your connection may be unavailable. Your saved session has not been discarded.</p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                        <button type="button" onClick={() => setAttempt((value) => value + 1)}>Try again</button>
                        <button type="button" onClick={clearAuth}>Sign in again</button>
                    </div>
                </main>
            )
        }

        return (
            <div role="status" aria-live="polite" style={{ minHeight: '50vh', display: 'grid', placeItems: 'center' }}>
                Restoring your account…
            </div>
        )
    }

    return <>{children}</>
}
