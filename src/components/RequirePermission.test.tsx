import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeUser } from '@/test/fixtures'
import { useAuthStore } from '@/store/auth'
import RequirePermission from './RequirePermission'

function renderGuard(role: 'ROLE_ADMIN' | 'ROLE_HR_MANAGER' | 'ROLE_EMPLOYEE', permissions: string[]) {
    useAuthStore.setState({
        token: 'test-token',
        user: makeUser(role, { permissions }),
    })

    return render(
        <MemoryRouter initialEntries={['/protected']}>
            <Routes>
                <Route path="/protected" element={<RequirePermission permission="payroll.read"><p>Payroll content</p></RequirePermission>} />
                <Route path="/dashboard" element={<p>Staff dashboard</p>} />
                <Route path="/access-denied" element={<p>Access denied page</p>} />
                <Route path="/employee/dashboard" element={<p>Employee dashboard</p>} />
            </Routes>
        </MemoryRouter>,
    )
}

describe('RequirePermission', () => {
    beforeEach(() => useAuthStore.setState({ token: null, user: null }))

    it('renders protected content when any permission in the allowed set is present', () => {
        useAuthStore.setState({ token: 'test-token', user: makeUser('ROLE_HR_MANAGER', { permissions: ['access.read'] }) })
        render(
            <MemoryRouter initialEntries={['/protected']}>
                <Routes>
                    <Route path="/protected" element={<RequirePermission permission={['user.read', 'access.read', 'access.manage']}><p>Access content</p></RequirePermission>} />
                    <Route path="/dashboard" element={<p>Staff dashboard</p>} />
                </Routes>
            </MemoryRouter>,
        )
        expect(screen.getByText('Access content')).toBeInTheDocument()
    })

    it('renders protected content when the permission is present', () => {
        renderGuard('ROLE_HR_MANAGER', ['payroll.read'])
        expect(screen.getByText('Payroll content')).toBeInTheDocument()
    })

    it('redirects staff without the permission to a dedicated access-denied page', () => {
        renderGuard('ROLE_HR_MANAGER', ['employee.read'])
        expect(screen.getByText('Access denied page')).toBeInTheDocument()
        expect(screen.queryByText('Payroll content')).not.toBeInTheDocument()
    })

    it('does not loop when a staff user lacks the dashboard permission', () => {
        useAuthStore.setState({
            token: 'test-token',
            user: makeUser('ROLE_HR_MANAGER', { permissions: ['employee.read'] }),
        })

        render(
            <MemoryRouter initialEntries={['/dashboard']}>
                <Routes>
                    <Route path="/dashboard" element={<RequirePermission permission="reports.read"><p>Staff dashboard</p></RequirePermission>} />
                    <Route path="/access-denied" element={<p>Access denied page</p>} />
                </Routes>
            </MemoryRouter>,
        )

        expect(screen.getByText('Access denied page')).toBeInTheDocument()
        expect(screen.queryByText('Staff dashboard')).not.toBeInTheDocument()
    })

    it('redirects employees without the permission to their dashboard', () => {
        renderGuard('ROLE_EMPLOYEE', [])
        expect(screen.getByText('Employee dashboard')).toBeInTheDocument()
        expect(screen.queryByText('Payroll content')).not.toBeInTheDocument()
    })
})
