import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { makeUser } from '@/test/fixtures'
import LoginPage from './Login'

const authMocks = vi.hoisted(() => ({
    login: vi.fn(),
    me: vi.fn(),
}))

vi.mock('@/api/auth', () => ({
    authApi: authMocks,
}))

afterEach(() => {
    vi.clearAllMocks()
    sessionStorage.clear()
})

describe('standard login', () => {
    it('signs in an HR manager and opens the staff dashboard', async () => {
        authMocks.login.mockResolvedValue({ accessToken: 'access-token', tokenType: 'Bearer' })
        authMocks.me.mockResolvedValue(makeUser('ROLE_HR_MANAGER'))
        const user = userEvent.setup()

        render(
            <MemoryRouter initialEntries={['/login']}>
                <Routes>
                    <Route path="/login" element={(<LoginPage />)} />
                    <Route path="/dashboard" element={<p>Staff dashboard</p>} />
                </Routes>
            </MemoryRouter>,
        )

        await user.type(screen.getByLabelText(/username/i), 'hr.manager')
        await user.type(screen.getByLabelText('Password', { exact: true }), 'correct-password')
        await user.click(screen.getByRole('button', { name: 'Sign in' }))

        await waitFor(() => expect(screen.getByText('Staff dashboard')).toBeInTheDocument())
        expect(authMocks.login).toHaveBeenCalledWith('hr.manager', 'correct-password')
        expect(sessionStorage.getItem('token')).toBe('access-token')
    })

    it('opens the staff workspace for an employee-backed custom role with staff permissions', async () => {
        authMocks.login.mockResolvedValue({ accessToken: 'access-token', tokenType: 'Bearer' })
        authMocks.me.mockResolvedValue(makeUser('ROLE_EMPLOYEE', { permissions: ['employee.read'] }))
        const user = userEvent.setup()

        render(
            <MemoryRouter initialEntries={['/login']}>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/dashboard" element={<p>Staff dashboard</p>} />
                    <Route path="/employee/dashboard" element={<p>Employee dashboard</p>} />
                </Routes>
            </MemoryRouter>,
        )

        await user.type(screen.getByLabelText(/username/i), 'custom.staff')
        await user.type(screen.getByLabelText('Password', { exact: true }), 'correct-password')
        await user.click(screen.getByRole('button', { name: 'Sign in' }))

        await waitFor(() => expect(screen.getByText('Staff dashboard')).toBeInTheDocument())
        expect(screen.queryByText('Employee dashboard')).not.toBeInTheDocument()
    })

    it('shows a safe error when credentials are rejected', async () => {
        authMocks.login.mockRejectedValue(new Error('Unauthorized'))
        const user = userEvent.setup()

        render(<MemoryRouter><LoginPage /></MemoryRouter>)

        await user.type(screen.getByLabelText(/username/i), 'wrong.user')
        await user.type(screen.getByLabelText('Password', { exact: true }), 'wrong-password')
        await user.click(screen.getByRole('button', { name: 'Sign in' }))

        expect(await screen.findByRole('alert')).toHaveTextContent(/unable to sign in/i)
        expect(screen.queryByText('Unauthorized')).not.toBeInTheDocument()
    })
})
