import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    downloadPdf: vi.fn(),
}))

vi.mock('./client', () => ({ client: mocks }))
vi.mock('./download', () => ({ downloadPdf: mocks.downloadPdf }))

import { employeesApi } from './employees'
import { payrollApi } from './payroll'
import { announcementsApi } from './announcements'
import { notificationsApi } from './notifications'
import { accessApi } from './access'
import { meApi } from './me'

const employeePublicId = '11111111-1111-4111-8111-111111111111'
const payrollPublicId = '22222222-2222-4222-8222-222222222222'
const leavePublicId = '33333333-3333-4333-8333-333333333333'
const notificationPublicId = '44444444-4444-4444-8444-444444444444'
const bundlePublicId = '55555555-5555-4555-8555-555555555555'
const rolePublicId = '66666666-6666-4666-8666-666666666666'
const userPublicId = '77777777-7777-4777-8777-777777777777'

describe('public UUID API contracts', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        mocks.get.mockResolvedValue({ data: [] })
        mocks.post.mockResolvedValue({ data: undefined })
        mocks.put.mockResolvedValue({ data: undefined })
        mocks.delete.mockResolvedValue({ data: undefined })
        mocks.downloadPdf.mockResolvedValue(undefined)
    })

    it('uses employee public UUIDs for photo upload and retrieval', async () => {
        const file = new File(['photo'], 'avatar.png', { type: 'image/png' })

        await employeesApi.uploadPhoto(employeePublicId, file)

        expect(mocks.post).toHaveBeenCalledWith(
            `/api/employees/public/${employeePublicId}/photo`,
            expect.any(FormData),
            expect.objectContaining({ headers: { 'Content-Type': 'multipart/form-data' } }),
        )
        expect(employeesApi.photoPath(employeePublicId, 'v2')).toBe(
            `/api/employees/public/${employeePublicId}/photo?v=v2`,
        )
    })

    it('uses public UUIDs for announcement and notification mutations', async () => {
        await announcementsApi.update(employeePublicId, { title: 'Updated' })
        await announcementsApi.delete(employeePublicId)
        await notificationsApi.markRead(notificationPublicId)

        expect(mocks.put).toHaveBeenCalledWith(
            `/api/announcements/public/${employeePublicId}`,
            { title: 'Updated' },
        )
        expect(mocks.delete).toHaveBeenCalledWith(`/api/announcements/public/${employeePublicId}`)
        expect(mocks.post).toHaveBeenCalledWith(`/api/notifications/public/${notificationPublicId}/read`)
    })

    it('uses public UUIDs for access bundle, role and assignment mutations', async () => {
        const bundleRequest = { code: 'EMPLOYEE_READ', name: 'Employee read', permissionCodes: ['employee.read'] }
        const roleRequest = { code: 'CUSTOM_STAFF', name: 'Custom staff', bundlePublicIds: [bundlePublicId] }

        await accessApi.updateBundle(bundlePublicId, bundleRequest)
        await accessApi.deleteBundle(bundlePublicId)
        await accessApi.updateRole(rolePublicId, roleRequest)
        await accessApi.deleteRole(rolePublicId)
        await accessApi.assignRoles(userPublicId, [rolePublicId])

        expect(mocks.put).toHaveBeenNthCalledWith(
            1,
            `/api/access/bundles/by-public-id/${bundlePublicId}`,
            bundleRequest,
        )
        expect(mocks.delete).toHaveBeenCalledWith(`/api/access/bundles/by-public-id/${bundlePublicId}`)
        expect(mocks.put).toHaveBeenNthCalledWith(
            2,
            `/api/access/roles/by-public-id/${rolePublicId}`,
            roleRequest,
        )
        expect(mocks.delete).toHaveBeenCalledWith(`/api/access/roles/by-public-id/${rolePublicId}`)
        expect(mocks.put).toHaveBeenNthCalledWith(
            3,
            `/api/access/users/${userPublicId}/roles`,
            { rolePublicIds: [rolePublicId] },
        )
    })

    it('uses public UUIDs for self-service leave, payslip and notification actions', async () => {
        await meApi.cancelLeave(leavePublicId)
        await meApi.markRead(notificationPublicId)
        await meApi.downloadPayslip(payrollPublicId)

        expect(mocks.post).toHaveBeenCalledWith(`/api/me/leave/public/${leavePublicId}/cancel`)
        expect(mocks.post).toHaveBeenCalledWith(`/api/me/notifications/public/${notificationPublicId}/read`)
        expect(mocks.downloadPdf).toHaveBeenCalledWith(
            `/api/me/payroll/public/${payrollPublicId}/payslip`,
            `Payslip-${payrollPublicId}.pdf`,
        )
    })

    it('uses public UUIDs for staff payslip downloads', async () => {
        await payrollApi.downloadPayslip(payrollPublicId)

        expect(mocks.downloadPdf).toHaveBeenCalledWith(
            `/api/payslips/public/${payrollPublicId}`,
            `Payslip-${payrollPublicId}.pdf`,
        )
    })
})
