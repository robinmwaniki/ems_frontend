import { beforeEach, describe, expect, it } from 'vitest'
import { makeUser } from '@/test/fixtures'
import { useAuthStore } from './auth'

describe('auth store', () => {
    beforeEach(() => {
        useAuthStore.setState({ token: null, user: null })
    })

    it('stores the token and user when authenticated', () => {
        const user = makeUser('ROLE_ADMIN')

        useAuthStore.getState().setAuth('abc123', user)

        expect(useAuthStore.getState().token).toBe('abc123')
        expect(useAuthStore.getState().user).toEqual(user)
        expect(sessionStorage.getItem('token')).toBe('abc123')
    })

    it('clears the token and user on logout', () => {
        useAuthStore.getState().setAuth('abc123', makeUser('ROLE_ADMIN'))

        useAuthStore.getState().clearAuth()

        expect(useAuthStore.getState().token).toBeNull()
        expect(useAuthStore.getState().user).toBeNull()
        expect(sessionStorage.getItem('token')).toBeNull()
    })

    it('identifies an admin', () => {
        useAuthStore.getState().setAuth('t', makeUser('ROLE_ADMIN'))
        const state = useAuthStore.getState()

        expect(state.isAdmin()).toBe(true)
        expect(state.isHr()).toBe(false)
        expect(state.isStaff()).toBe(true)
    })

    it('identifies an HR manager as staff but not admin', () => {
        useAuthStore.getState().setAuth('t', makeUser('ROLE_HR_MANAGER'))
        const state = useAuthStore.getState()

        expect(state.isAdmin()).toBe(false)
        expect(state.isHr()).toBe(true)
        expect(state.isStaff()).toBe(true)
    })

    it('does not treat an employee as staff', () => {
        useAuthStore.getState().setAuth('t', makeUser('ROLE_EMPLOYEE'))
        const state = useAuthStore.getState()

        expect(state.isAdmin()).toBe(false)
        expect(state.isHr()).toBe(false)
        expect(state.isStaff()).toBe(false)
    })

    it('checks effective permissions without granting access when the field is absent', () => {
        useAuthStore.getState().setAuth('t', makeUser('ROLE_HR_MANAGER', {
            permissions: ['employee.read', 'leave.approve'],
        }))
        const state = useAuthStore.getState()

        expect(state.hasPermission('employee.read')).toBe(true)
        expect(state.hasPermission('payroll.manage')).toBe(false)
        expect(state.hasAnyPermission(['payroll.manage', 'leave.approve'])).toBe(true)
        expect(state.hasAllPermissions(['employee.read', 'leave.approve'])).toBe(true)
        expect(state.hasAllPermissions(['employee.read', 'payroll.manage'])).toBe(false)
    })

    it('fails closed when no effective permissions are available', () => {
        useAuthStore.getState().setAuth('t', makeUser('ROLE_ADMIN'))
        const state = useAuthStore.getState()

        expect(state.hasPermission('employee.read')).toBe(false)
        expect(state.hasAnyPermission(['employee.read'])).toBe(false)
    })

    it('treats a signed-out visitor as having no role', () => {
        const state = useAuthStore.getState()

        expect(state.isAdmin()).toBe(false)
        expect(state.isHr()).toBe(false)
        expect(state.isStaff()).toBe(false)
    })
})