import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'

interface Props {
    permission: string | string[]
    children: ReactNode
}

/**
 * Client-side presentation guard only. The API must independently enforce
 * the same permission on every protected operation.
 */
export default function RequirePermission({ permission, children }: Props) {
    const user = useAuthStore(state => state.user)
    const hasPermission = useAuthStore(state => state.hasPermission)

    if (!user) return null
    const allowed = Array.isArray(permission)
        ? permission.some(item => hasPermission(item))
        : hasPermission(permission)

    if (allowed) return <>{children}</>

    return <Navigate
        to={user.role === 'ROLE_EMPLOYEE' ? '/employee/dashboard' : '/access-denied'}
        replace
    />
}
