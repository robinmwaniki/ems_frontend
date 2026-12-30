import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import AccessManagementPanel from './AccessManagementPanel'

const mocks = vi.hoisted(() => ({
    permissions: ['access.read'],
    query: vi.fn(),
    mutate: vi.fn(),
}))

vi.mock('@tanstack/react-query', () => ({
    useQueryClient: () => ({ invalidateQueries: vi.fn() }),
    useQuery: (options: { queryKey: unknown[]; enabled?: boolean }) => {
        mocks.query(options)
        switch (options.queryKey[1]) {
            case 'permissions':
                return { data: [{ code: 'employee.read', domain: 'employee', description: 'Read employee records' }], isLoading: false, isError: false, refetch: vi.fn() }
            case 'bundles':
                return { data: [{ id: 1, code: 'EMPLOYEE_READ', name: 'Employee read', description: 'Read-only bundle', builtIn: false, permissionCodes: ['employee.read'] }], isLoading: false, isError: false, refetch: vi.fn() }
            case 'roles':
                return { data: [{ id: 2, code: 'READ_ONLY', name: 'Read only', description: 'Read-only role', builtIn: false, bundleIds: [1], bundleCodes: ['EMPLOYEE_READ'] }], isLoading: false, isError: false, refetch: vi.fn() }
            case 'access-assignment':
                return { data: { content: [{ publicId: 'other-user', username: 'other.user', role: 'ROLE_EMPLOYEE', employeeName: 'Other User' }] }, isLoading: false, isError: false, refetch: vi.fn() }
            case 'user-roles':
                return { data: [], isLoading: false, isError: false, refetch: vi.fn() }
            default:
                return { data: undefined, isLoading: false, isError: false, refetch: vi.fn() }
        }
    },
    useMutation: () => ({ mutate: mocks.mutate, isPending: false }),
}))

vi.mock('@/store/auth', () => ({
    useAuthStore: (selector: (state: { user: { username: string }; hasPermission: (permission: string) => boolean }) => unknown) =>
        selector({
            user: { username: 'admin.user' },
            hasPermission: (permission: string) => mocks.permissions.includes(permission),
        }),
}))
vi.mock('@/components/Button', () => ({ default: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button {...props}>{children}</button> }))
vi.mock('@/components/Card', () => ({ default: ({ children }: { children: React.ReactNode }) => <section>{children}</section> }))
vi.mock('@/components/Badge', () => ({ default: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('@/api/access', () => ({ accessApi: { permissions: vi.fn(), bundles: vi.fn(), roles: vi.fn(), createBundle: vi.fn(), updateBundle: vi.fn(), deleteBundle: vi.fn(), createRole: vi.fn(), updateRole: vi.fn(), deleteRole: vi.fn(), userRoles: vi.fn(), assignRoles: vi.fn() } }))
vi.mock('@/api/users', () => ({ usersApi: { list: vi.fn() } }))

describe('AccessManagementPanel permission-aware workflows', () => {
    beforeEach(() => {
        mocks.permissions = ['access.read']
        mocks.query.mockClear()
        mocks.mutate.mockClear()
    })

    it('renders catalogue data read-only and does not load the user directory', () => {
        render(<AccessManagementPanel />)

        expect(screen.getByText('Access bundles')).toBeInTheDocument()
        expect(screen.getAllByText('Read only').length).toBeGreaterThan(0)
        expect(screen.queryByRole('button', { name: 'Save bundle' })).not.toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Save role' })).not.toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Save role assignments' })).not.toBeInTheDocument()
        expect(screen.queryByRole('heading', { name: 'Assign custom roles' })).not.toBeInTheDocument()
        expect(screen.getAllByRole('checkbox').every(input => (input as HTMLInputElement).disabled)).toBe(true)

        const userQuery = mocks.query.mock.calls.find(([options]) => options.queryKey[1] === 'access-assignment')
        expect(userQuery?.[0].enabled).toBe(false)
    })

    it('shows mutation workflows only with access.manage and user assignment also requires user.read', () => {
        mocks.permissions = ['access.manage', 'user.read']
        render(<AccessManagementPanel />)

        expect(screen.getByRole('button', { name: 'Save bundle' })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Save role' })).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Assign custom roles' })).toBeInTheDocument()

        const userQuery = mocks.query.mock.calls.find(([options]) => options.queryKey[1] === 'access-assignment')
        expect(userQuery?.[0].enabled).toBe(true)
    })
})
