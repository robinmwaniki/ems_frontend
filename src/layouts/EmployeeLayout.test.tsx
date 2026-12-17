import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeUser } from '@/test/fixtures'
import { useAuthStore } from '@/store/auth'
import EmployeeLayout from './EmployeeLayout'

describe('EmployeeLayout permission-aware navigation', () => {
    beforeEach(() => {
        useAuthStore.setState({ token: null, user: null })
    })

    it('shows self-service links when their specific permissions are granted', () => {
        useAuthStore.setState({
            token: 'test-token',
            user: makeUser('ROLE_EMPLOYEE', {
                permissions: ['notification.self.read', 'performance.self.read'],
            }),
        })

        render(
            <MemoryRouter initialEntries={['/employee/dashboard']}>
                <Routes>
                    <Route element={<EmployeeLayout />}>
                        <Route path="/employee/dashboard" element={<p>Employee dashboard</p>} />
                    </Route>
                </Routes>
            </MemoryRouter>,
        )

        expect(screen.getByRole('link', { name: /notifications/i })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: /my performance/i })).toBeInTheDocument()
    })

    it('does not use global staff permissions as employee self-service grants', () => {
        useAuthStore.setState({
            token: 'test-token',
            user: makeUser('ROLE_EMPLOYEE', {
                permissions: ['notification.read', 'performance.read'],
            }),
        })

        render(
            <MemoryRouter initialEntries={['/employee/dashboard']}>
                <Routes>
                    <Route element={<EmployeeLayout />}>
                        <Route path="/employee/dashboard" element={<p>Employee dashboard</p>} />
                    </Route>
                </Routes>
            </MemoryRouter>,
        )

        expect(screen.queryByRole('link', { name: /notifications/i })).not.toBeInTheDocument()
        expect(screen.queryByRole('link', { name: /my performance/i })).not.toBeInTheDocument()
    })
})
