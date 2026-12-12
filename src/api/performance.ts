import { client } from './client'
import type { Page, PerformanceReview } from '@/types/api'

export interface PerformanceRequest {
    employeePublicId: string
    reviewDate: string
    reviewer: string
    rating: number
    comments: string
    goals: string
}

export const performanceApi = {
    list: (page = 0, size = 10) =>
        client
            .get<Page<PerformanceReview>>('/api/performance', { params: { page, size } })
            .then((r) => r.data),

    listForEmployee: (employeePublicId: string, page = 0, size = 10) =>
        client
            .get<Page<PerformanceReview>>(`/api/performance/employee/public/${employeePublicId}`, {
                params: { page, size },
            })
            .then((r) => r.data),

    get: (publicId: string) =>
        client.get<PerformanceReview>(`/api/performance/public/${publicId}`).then((r) => r.data),

    create: (data: PerformanceRequest) =>
        client.post<PerformanceReview>('/api/performance', data).then((r) => r.data),

    update: (publicId: string, data: PerformanceRequest) =>
        client.put<PerformanceReview>(`/api/performance/public/${publicId}`, data).then((r) => r.data),

    delete: (publicId: string) => client.delete(`/api/performance/public/${publicId}`),
}
