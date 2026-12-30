import { client } from './client'
import type { Attendance, Page } from '@/types/api'

export const attendanceApi = {
    list: (page = 0, size = 10) =>
        client
            .get<Page<Attendance>>('/api/attendance', { params: { page, size } })
            .then((r) => r.data),

    listForEmployee: (employeePublicId: string, page = 0, size = 10) =>
        client
            .get<Page<Attendance>>(`/api/attendance/employee/public/${employeePublicId}`, {
                params: { page, size },
            })
            .then((r) => r.data),

    get: (publicId: string) =>
        client.get<Attendance>(`/api/attendance/public/${publicId}`).then((r) => r.data),

    checkIn: (employeePublicId: string) =>
        client
            .post<Attendance>('/api/attendance/check-in', { employeePublicId })
            .then((r) => r.data),

    checkOut: (employeePublicId: string) =>
        client
            .put<Attendance>(`/api/attendance/check-out/public/${employeePublicId}`)
            .then((r) => r.data),
}
