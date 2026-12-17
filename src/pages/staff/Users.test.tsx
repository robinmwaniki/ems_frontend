import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import UsersPage from './Users'

const mocks = vi.hoisted(() => ({
    permissions: ['user.read'],
    query: vi.fn(),
    mutate: vi.fn(),
    invalidateQueries: vi.fn(),
}))

vi.mock('@tanstack/react-query', () => ({
    useQueryClient: () => ({ invalidateQueries: mocks.invalidateQueries }),
    useQuery: (options: { queryKey: unknown[]; enabled?: boolean }) => {
        mocks.query(options)
        if (options.queryKey[0] === 'users') {
            return {
                data: {
                    content: [{
                        id: 1,
                        publicId: 'user-public-id',
                        username: 'staff.user',
                        employeeName: 'Staff User',
                        employeePublicId: 'employee-public-id',
                        role: 'ROLE_EMPLOYEE',
                        enabled: true,
                    }],
                    totalPages: 1,
                },
                isLoading: false,
                isError: false,
                refetch: vi.fn(),
            }
        }
        return { data: undefined, isLoading: false, isError: false, refetch: vi.fn() }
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

vi.mock('./AccessManagementPanel', () => ({ default: () => <div>Access management panel</div> }))
vi.mock('@/components/PageHeader', () => ({ default: ({ title, action }: { title: string; action?: React.ReactNode }) => <header><h1>{title}</h1>{action}</header> }))
vi.mock('@/components/Card', () => ({ default: ({ children }: { children: React.ReactNode }) => <section>{children}</section> }))
vi.mock('@/components/Badge', () => ({ default: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }))
vi.mock('@/components/Button', () => ({ default: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button {...props}>{children}</button> }))
vi.mock('@/components/Table', () => ({
    default: ({ children, head }: { children: React.ReactNode; head: string[] }) => <table><thead><tr>{head.map(item => <th key={item}>{item}</th>)}</tr></thead><tbody>{children}</tbody></table>,
    Td: ({ children }: { children: React.ReactNode }) => <td>{children}</td>,
}))
vi.mock('@/components/Pager', () => ({ default: () => null }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('@/api/users', () => ({ usersApi: { list: vi.fn(), create: vi.fn(), update: vi.fn(), enable: vi.fn(), disable: vi.fn(), delete: vi.fn() } }))
vi.mock('@/api/employees', () => ({ employeesApi: { list: vi.fn() } }))

describe('UsersPage permission-aware actions', () => {
    beforeEach(() => {
        mocks.permissions = ['user.read']
        mocks.query.mockClear()
        mocks.mutate.mockClear()
    })

    it('shows account data but hides all mutations without user.manage', () => {
        render(<UsersPage />)

        expect(screen.getByText('staff.user')).toBeTruthy()
        expect(screen.getByText('View only')).toBeTruthy()
        expect(screen.queryByRole('button', { name: '+ Create User' })).toBeNull()
        expect(screen.queryByRole('button', { name: 'Edit' })).toBeNull()
        expect(screen.queryByRole('button', { name: 'Disable' })).toBeNull()
        expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull()
        expect(screen.queryByRole('tab', { name: 'Roles & bundles' })).toBeNull()
    })

    it('does not request user records when user.read is absent', () => {
        mocks.permissions = ['access.manage']
        render(<UsersPage />)

        const userQuery = mocks.query.mock.calls.find(([options]) => options.queryKey[0] === 'users')
        expect(userQuery?.[0].enabled).toBe(false)
        expect(screen.queryByRole('tab', { name: 'User accounts' })).toBeNull()
        expect(screen.getByText('Access management panel')).toBeTruthy()
        expect(screen.getByRole('tab', { name: 'Roles & bundles' })).toBeTruthy()
    })

    it('shows access administration to access.read users without loading the user directory', () => {
        mocks.permissions = ['access.read']
        render(<UsersPage />)

        const userQuery = mocks.query.mock.calls.find(([options]) => options.queryKey[0] === 'users')
        expect(userQuery?.[0].enabled).toBe(false)
        expect(screen.queryByRole('tab', { name: 'User accounts' })).toBeNull()
        expect(screen.getByRole('tab', { name: 'Roles & bundles' })).toBeTruthy()
        expect(screen.getByText('Access management panel')).toBeTruthy()
    })
})
