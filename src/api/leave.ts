import { client } from './client'
import type { Leave, Page } from '@/types/api'

export const leaveApi = {
    list: (page = 0, size = 10) =>
        client
            .get<Page<Leave>>('/api/leaves', { params: { page, size } })
            .then((r) => r.data),

    listForEmployee: (employeePublicId: string, page = 0, size = 10) =>
        client
            .get<Page<Leave>>(`/api/leaves/employee/public/${employeePublicId}`, {
                params: { page, size },
            })
            .then((r) => r.data),

    approve: (publicId: string) =>
        client.put<Leave>(`/api/leaves/public/${publicId}/approve`).then((r) => r.data),

    reject: (publicId: string) =>
        client.put<Leave>(`/api/leaves/public/${publicId}/reject`).then((r) => r.data),
}
