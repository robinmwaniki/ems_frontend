import { client } from './client'
import type { AccessBundle, AccessRole, Permission } from '@/types/api'

export interface AccessBundleRequest {
    code: string
    name: string
    description?: string
    permissionCodes: string[]
}

export interface AccessRoleRequest {
    code: string
    name: string
    description?: string
    bundleIds: number[]
}

export const accessApi = {
    permissions: () =>
        client.get<Permission[]>('/api/access/permissions').then(response => response.data),
    bundles: () =>
        client.get<AccessBundle[]>('/api/access/bundles').then(response => response.data),
    roles: () =>
        client.get<AccessRole[]>('/api/access/roles').then(response => response.data),
    createBundle: (request: AccessBundleRequest) =>
        client.post<AccessBundle>('/api/access/bundles', request).then(response => response.data),
    updateBundle: (id: number, request: AccessBundleRequest) =>
        client.put<AccessBundle>(`/api/access/bundles/${id}`, request).then(response => response.data),
    deleteBundle: (id: number) => client.delete(`/api/access/bundles/${id}`),
    createRole: (request: AccessRoleRequest) =>
        client.post<AccessRole>('/api/access/roles', request).then(response => response.data),
    updateRole: (id: number, request: AccessRoleRequest) =>
        client.put<AccessRole>(`/api/access/roles/${id}`, request).then(response => response.data),
    deleteRole: (id: number) => client.delete(`/api/access/roles/${id}`),
    userRoles: (userPublicId: string) =>
        client.get<AccessRole[]>(`/api/access/users/${userPublicId}/roles`).then(response => response.data),
    assignRoles: (userPublicId: string, roleIds: number[]) =>
        client.put(`/api/access/users/${userPublicId}/roles`, { roleIds }),
}
