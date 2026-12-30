import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeUser } from '@/test/fixtures'
import { useAuthStore } from '@/store/auth'
import StaffLayout from './StaffLayout'
import EmployeeLayout from './EmployeeLayout'

vi.mock('@/components/ThemeToggle', () => ({
    default: () => <button type="button">Theme</button>,
}))

vi.mock('@/components/NavIcon', () => ({
    default: ({ name }: { name: string }) => <span aria-hidden="true">{name}</span>,
}))

function renderStaffWorkspace() {
    return render(
        <MemoryRouter initialEntries={['/dashboard']}>
            <Routes>
                <Route element={<StaffLayout />}>
                    <Route path="/dashboard" element={<p>Staff page</p>} />
                </Route>
            </Routes>
        </MemoryRouter>,
    )
}

function renderEmployeeWorkspace() {
    return render(
        <MemoryRouter initialEntries={['/employee/dashboard']}>
            <Routes>
                <Route element={<EmployeeLayout />}>
                    <Route path="/employee/dashboard" element={<p>Employee page</p>} />
                </Route>
            </Routes>
        </MemoryRouter>,
    )
}

describe('permission-aware workspace navigation', () => {
    beforeEach(() => {
        useAuthStore.setState({ token: 'test-token', user: null })
    })

    it('shows only staff navigation entries granted to the current user', () => {
        useAuthStore.setState({
            token: 'test-token',
            user: makeUser('ROLE_HR_MANAGER', {
                permissions: ['employee.read', 'access.read'],
            }),
        })

        renderStaffWorkspace()

        expect(screen.getByRole('link', { name: /Employees/ })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: /Users & Access/ })).toBeInTheDocument()
        expect(screen.queryByRole('link', { name: /Dashboard/ })).not.toBeInTheDocument()
        expect(screen.queryByRole('link', { name: /Payroll/ })).not.toBeInTheDocument()
        expect(screen.queryByRole('link', { name: /System Logs/ })).not.toBeInTheDocument()
    })

    it('does not render protected staff navigation when no workspace permissions are granted', () => {
        useAuthStore.setState({
            token: 'test-token',
            user: makeUser('ROLE_HR_MANAGER', { permissions: [] }),
        })

        renderStaffWorkspace()

        expect(screen.queryByRole('link', { name: /Employees/ })).not.toBeInTheDocument()
        expect(screen.queryByRole('link', { name: /Users & Access/ })).not.toBeInTheDocument()
        expect(screen.queryByRole('link', { name: /Dashboard/ })).not.toBeInTheDocument()
        expect(screen.queryByRole('heading', { name: 'Administration' })).not.toBeInTheDocument()
    })

    it('shows only employee self-service links granted to the current user', () => {
        useAuthStore.setState({
            token: 'test-token',
            user: makeUser('ROLE_EMPLOYEE', {
                permissions: ['leave.self.read'],
            }),
        })

        renderEmployeeWorkspace()

        expect(screen.getByRole('link', { name: /Dashboard/ })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: /My Leave/ })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: /Change Password/ })).toBeInTheDocument()
        expect(screen.queryByRole('link', { name: /My Profile/ })).not.toBeInTheDocument()
        expect(screen.queryByRole('link', { name: /My Payroll/ })).not.toBeInTheDocument()
        expect(screen.queryByRole('link', { name: /Notifications/ })).not.toBeInTheDocument()
    })
})
