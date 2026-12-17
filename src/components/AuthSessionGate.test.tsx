import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AuthSessionGate from './AuthSessionGate'
import { authApi } from '@/api/auth'
import { makeUser } from '@/test/fixtures'
import { useAuthStore } from '@/store/auth'

vi.mock('@/api/auth', () => ({
    authApi: { me: vi.fn() },
}))

describe('AuthSessionGate', () => {
    beforeEach(() => {
        sessionStorage.clear()
        useAuthStore.setState({ token: null, user: null })
        vi.clearAllMocks()
    })

    it('restores the user for a valid saved token', async () => {
        const user = makeUser('ROLE_ADMIN')
        useAuthStore.setState({ token: 'saved-token', user: null })
        vi.mocked(authApi.me).mockResolvedValue(user)

        render(<AuthSessionGate><div>Protected content</div></AuthSessionGate>)

        expect(screen.getByRole('status')).toHaveTextContent(/restoring/i)
        expect(await screen.findByText('Protected content')).toBeInTheDocument()
        expect(useAuthStore.getState().user).toEqual(user)
        expect(sessionStorage.getItem('token')).toBe('saved-token')
    })

    it('clears an expired session when the API returns 401', async () => {
        useAuthStore.setState({ token: 'expired-token', user: null })
        vi.mocked(authApi.me).mockRejectedValue({
            isAxiosError: true,
            response: { status: 401 },
        })

        render(<AuthSessionGate><div>Public content</div></AuthSessionGate>)

        await waitFor(() => expect(useAuthStore.getState().token).toBeNull())
        expect(useAuthStore.getState().user).toBeNull()
        expect(sessionStorage.getItem('token')).toBeNull()
        expect(screen.getByText('Public content')).toBeInTheDocument()
    })

    it('preserves a saved token and offers retry after a network failure', async () => {
        useAuthStore.setState({ token: 'saved-token', user: null })
        vi.mocked(authApi.me).mockRejectedValue(new Error('Network unavailable'))

        render(<AuthSessionGate><div>Protected content</div></AuthSessionGate>)

        expect(await screen.findByRole('alert')).toHaveTextContent(/unable to restore your session/i)
        expect(useAuthStore.getState().token).toBe('saved-token')
        expect(screen.getByText(/your saved session has not been discarded/i)).toBeInTheDocument()

        vi.mocked(authApi.me).mockResolvedValue(makeUser('ROLE_EMPLOYEE'))
        fireEvent.click(screen.getByRole('button', { name: /try again/i }))

        expect(await screen.findByText('Protected content')).toBeInTheDocument()
        expect(useAuthStore.getState().user?.role).toBe('ROLE_EMPLOYEE')
    })

    it('allows the user to discard an unrestorable session and sign in again', async () => {
        useAuthStore.setState({ token: 'saved-token', user: null })
        vi.mocked(authApi.me).mockRejectedValue(new Error('Network unavailable'))

        render(<AuthSessionGate><div>Public content</div></AuthSessionGate>)

        fireEvent.click(await screen.findByRole('button', { name: /sign in again/i }))

        await waitFor(() => expect(useAuthStore.getState().token).toBeNull())
        expect(screen.getByText('Public content')).toBeInTheDocument()
    })
})
