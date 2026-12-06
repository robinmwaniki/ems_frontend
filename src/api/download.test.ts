import axios, { AxiosError } from 'axios'
import toast from 'react-hot-toast'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { client } from './client'
import { downloadPdf } from './download'

vi.mock('./client', () => ({
    client: { get: vi.fn() },
}))

vi.mock('react-hot-toast', () => ({
    default: { error: vi.fn() },
}))

const mockedGet = vi.mocked(client.get)

describe('payroll PDF downloads', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('rejects an empty PDF response with a visible message', async () => {
        mockedGet.mockResolvedValue({
            data: new Blob([], { type: 'application/pdf' }),
            headers: { 'content-type': 'application/pdf' },
        } as never)

        await downloadPdf('/api/payslips/12', 'Payslip-12.pdf')

        expect(toast.error).toHaveBeenCalledWith(
            'The server returned an empty file. Please try again.',
        )
    })

    it('shows the server message when the endpoint returns JSON instead of a PDF', async () => {
        mockedGet.mockResolvedValue({
            data: new Blob([JSON.stringify({ message: 'Payslip not found' })], {
                type: 'application/json',
            }),
            headers: { 'content-type': 'application/json' },
        } as never)

        await downloadPdf('/api/payslips/12', 'Payslip-12.pdf')

        expect(toast.error).toHaveBeenCalledWith('Payslip not found')
    })

    it('shows a permission message for a forbidden download', async () => {
        const error = new AxiosError('Forbidden')
        Object.assign(error, { response: { status: 403 } })
        mockedGet.mockRejectedValue(error)

        await downloadPdf('/api/payslips/12', 'Payslip-12.pdf')

        expect(axios.isAxiosError(error)).toBe(true)
        expect(toast.error).toHaveBeenCalledWith(
            'You do not have permission to download this payslip.',
        )
    })
})
