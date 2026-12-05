import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/api/auth', () => ({
    authApi: {
        login: vi.fn(),
        demoLogin: vi.fn(),
        me: vi.fn(),
    },
}))

afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
})

describe('LoginPage demo entry point', () => {
    it('offers all demo roles and signs into the selected role', async () => {
        vi.stubEnv('VITE_DEMO_MODE', 'true')
        vi.stubEnv('VITE_DEMO_API_URL', 'https://demo-api.example.com')

        const [{ default: LoginPage }, { authApi }, { useAuthStore }, { makeUser }] = await Promise.all([
            import('./Login'),
            import('@/api/auth'),
            import('@/store/auth'),
            import('@/test/fixtures'),
        ])
        const employee = makeUser('ROLE_EMPLOYEE')
        vi.mocked(authApi.demoLogin).mockResolvedValue({
            accessToken: 'demo-token',
            tokenType: 'Bearer',
        })
        vi.mocked(authApi.me).mockResolvedValue(employee)
        useAuthStore.setState({ token: null, user: null })

        render(
            <MemoryRouter initialEntries={['/login']}>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/employee/dashboard" element={<h1>Employee workspace</h1>} />
                </Routes>
            </MemoryRouter>,
        )

        expect(screen.getByRole('heading', { name: 'Explore the demo' })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /^Administrator/ })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /^HR Manager/ })).toBeInTheDocument()
        const employeeOption = screen.getByRole('button', { name: /^EmployeePersonal dashboard/ })

        fireEvent.click(employeeOption)

        expect(await screen.findByRole('heading', { name: 'Employee workspace' })).toBeInTheDocument()
        expect(authApi.demoLogin).toHaveBeenCalledWith('ROLE_EMPLOYEE')
        expect(authApi.me).toHaveBeenCalledOnce()
        expect(useAuthStore.getState().token).toBe('demo-token')
        expect(sessionStorage.getItem('token')).toBe('demo-token')
    })

    it('does not expose the demo entry point in the normal sign-in build', async () => {
        vi.stubEnv('VITE_DEMO_MODE', 'false')
        const { default: LoginPage } = await import('./Login')

        render(<MemoryRouter><LoginPage /></MemoryRouter>)

        expect(screen.queryByRole('heading', { name: 'Explore the demo' })).not.toBeInTheDocument()
    })
})
