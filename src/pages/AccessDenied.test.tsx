import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeUser } from '@/test/fixtures'
import { useAuthStore } from '@/store/auth'
import AccessDeniedPage from './AccessDenied'

describe('AccessDeniedPage', () => {
    beforeEach(() => {
        useAuthStore.setState({
            token: 'test-token',
            user: makeUser('ROLE_HR_MANAGER', { permissions: ['employee.read'] }),
        })
        sessionStorage.setItem('token', 'test-token')
    })

    it('explains the restriction and allows the user to sign out', () => {
        render(
            <MemoryRouter initialEntries={['/access-denied']}>
                <Routes>
                    <Route path="/access-denied" element={<AccessDeniedPage />} />
                    <Route path="/login" element={<p>Login page</p>} />
                </Routes>
            </MemoryRouter>,
        )

        expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument()
        expect(screen.getByText(/does not currently have permission/i)).toBeInTheDocument()

        fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))

        expect(screen.getByText('Login page')).toBeInTheDocument()
        expect(useAuthStore.getState().token).toBeNull()
        expect(useAuthStore.getState().user).toBeNull()
        expect(sessionStorage.getItem('token')).toBeNull()
    })
})
