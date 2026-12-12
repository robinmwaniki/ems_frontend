import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'

interface Props {
    permission: string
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
    if (hasPermission(permission)) return <>{children}</>

    return <Navigate
        to={user.role === 'ROLE_EMPLOYEE' ? '/employee/dashboard' : '/dashboard'}
        replace
    />
}
