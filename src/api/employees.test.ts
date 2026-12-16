import { beforeEach, describe, expect, it, vi } from 'vitest'
import { client } from './client'
import { employeesApi } from './employees'

vi.mock('./client', () => ({
    client: { get: vi.fn() },
}))

const mockedGet = vi.mocked(client.get)

describe('employeesApi.list', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('uses server-side search and forwards the requested page', async () => {
        const page = {
            content: [],
            number: 2,
            size: 25,
            totalElements: 61,
            totalPages: 3,
            first: false,
            last: true,
        }
        mockedGet.mockResolvedValue({ data: page } as never)

        await expect(employeesApi.list(2, 25, 'Robin')).resolves.toEqual(page)

        expect(mockedGet).toHaveBeenCalledWith('/api/employees/search', {
            params: { page: 2, size: 25, keyword: 'Robin' },
        })
    })

    it('uses the employee collection endpoint when no search term is supplied', async () => {
        const page = {
            content: [],
            number: 0,
            size: 25,
            totalElements: 0,
            totalPages: 0,
            first: true,
            last: true,
        }
        mockedGet.mockResolvedValue({ data: page } as never)

        await expect(employeesApi.list(0, 25)).resolves.toEqual(page)

        expect(mockedGet).toHaveBeenCalledWith('/api/employees', {
            params: { page: 0, size: 25 },
        })
    })
})
