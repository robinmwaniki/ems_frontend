import { client } from './client'
import type { Page, User, Role } from '@/types/api'

export interface UserRequest {
    employeePublicId: string
    username: string
    password?: string
    role: Role
}

export const usersApi = {
    list: (page = 0, size = 10) =>
        client.get<Page<User>>('/api/users', { params: { page, size } }).then((r) => r.data),
    get: (publicId: string) =>
        client.get<User>(`/api/users/public/${publicId}`).then((r) => r.data),
    create: (data: UserRequest) =>
        client.post<User>('/api/users', data).then((r) => r.data),
    update: (publicId: string, data: UserRequest) =>
        client.put<User>(`/api/users/public/${publicId}`, data).then((r) => r.data),
    enable: (publicId: string) =>
        client.post<User>(`/api/users/public/${publicId}/enable`).then((r) => r.data),
    disable: (publicId: string) =>
        client.post<User>(`/api/users/public/${publicId}/disable`).then((r) => r.data),
    delete: (publicId: string) => client.delete(`/api/users/public/${publicId}`),
}
