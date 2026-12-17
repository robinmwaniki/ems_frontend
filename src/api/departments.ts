import { client } from './client'
import type { Department } from '@/types/api'

export const departmentsApi = {
    list: () =>
        client.get<Department[]>('/api/departments').then((r) => r.data),

    get: (publicId: string) =>
        client.get<Department>(`/api/departments/public/${publicId}`).then((r) => r.data),

    create: (data: { name: string; code: string }) =>
        client.post<Department>('/api/departments', data).then((r) => r.data),

    update: (publicId: string, data: { name: string; code: string }) =>
        client.put<Department>(`/api/departments/public/${publicId}`, data).then((r) => r.data),

    delete: (publicId: string) => client.delete(`/api/departments/public/${publicId}`),
}
