import { client } from './client'
import { downloadPdf } from './download'
import type { Page, Payroll } from '@/types/api'

export interface PayrollRequest {
    employeePublicId: string
    payrollMonth: string
    houseAllowance: number
    transportAllowance: number
    bonus: number
    deductions: number
    pensionContribution: number
    insurancePremium: number
    residentTaxpayer: boolean
}

export const payrollApi = {
    list: (page = 0, size = 10) =>
        client
            .get<Page<Payroll>>('/api/payroll', { params: { page, size } })
            .then((r) => r.data),

    get: (publicId: string) =>
        client.get<Payroll>(`/api/payroll/public/${publicId}`).then((r) => r.data),

    create: (data: PayrollRequest) =>
        client.post<Payroll>('/api/payroll', data).then((r) => r.data),

    update: (publicId: string, data: PayrollRequest) =>
        client.put<Payroll>(`/api/payroll/public/${publicId}`, data).then((r) => r.data),

    delete: (publicId: string) => client.delete(`/api/payroll/public/${publicId}`),

    // Payslip download remains numeric until the backend exposes a public UUID route.
    downloadPayslip: (id: number) =>
        downloadPdf(`/api/payslips/${id}`, `Payslip-${id}.pdf`),
}
