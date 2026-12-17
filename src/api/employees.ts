import { client } from './client'
import type { Employee, Page } from '@/types/api'

export type EmployeeRequest = Omit<Partial<Employee>, 'departmentId'> & { departmentPublicId: string }

export const employeesApi = {
    list: (page = 0, size = 10, keyword?: string) => {
        const params = { page, size }

        const request = keyword
            ? client.get<Page<Employee>>('/api/employees/search', {
                  params: { ...params, keyword },
              })
            : client.get<Page<Employee>>('/api/employees', { params })

        return request.then((r) => r.data)
    },

    get: (publicId: string) =>
        client.get<Employee>(`/api/employees/public/${publicId}`).then((r) => r.data),

    create: (data: EmployeeRequest) =>
        client.post<Employee>('/api/employees', data).then((r) => r.data),

    update: (publicId: string, data: EmployeeRequest) =>
        client.put<Employee>(`/api/employees/public/${publicId}`, data).then((r) => r.data),

    delete: (publicId: string) => client.delete(`/api/employees/public/${publicId}`),

    // Photo endpoints remain numeric until the backend exposes UUID media routes.
    uploadPhoto: (publicId: string, file: File) => {
        const form = new FormData()
        form.append('file', file)
        return client.post(`/api/employees/public/${publicId}/photo`, form, {
            headers: { 'Content-Type': 'multipart/form-data' },
        })
    },

    photoPath: (publicId: string, version?: string | null) =>
        `/api/employees/public/${publicId}/photo${version ? `?v=${encodeURIComponent(version)}` : ''}`,
}
