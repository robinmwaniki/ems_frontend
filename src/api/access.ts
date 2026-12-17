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
    bundlePublicIds: string[]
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
    updateBundle: (publicId: string, request: AccessBundleRequest) =>
        client.put<AccessBundle>(`/api/access/bundles/by-public-id/${publicId}`, request).then(response => response.data),
    deleteBundle: (publicId: string) => client.delete(`/api/access/bundles/by-public-id/${publicId}`),
    createRole: (request: AccessRoleRequest) =>
        client.post<AccessRole>('/api/access/roles', request).then(response => response.data),
    updateRole: (publicId: string, request: AccessRoleRequest) =>
        client.put<AccessRole>(`/api/access/roles/by-public-id/${publicId}`, request).then(response => response.data),
    deleteRole: (publicId: string) => client.delete(`/api/access/roles/by-public-id/${publicId}`),
    userRoles: (userPublicId: string) =>
        client.get<AccessRole[]>(`/api/access/users/${userPublicId}/roles`).then(response => response.data),
    assignRoles: (userPublicId: string, rolePublicIds: string[]) =>
        client.put(`/api/access/users/${userPublicId}/roles`, { rolePublicIds }),
}
