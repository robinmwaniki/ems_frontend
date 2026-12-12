import axios from 'axios'
import toast from 'react-hot-toast'
import { client } from './client'

async function readErrorMessage(blob: Blob): Promise<string | undefined> {
    try {
        const body = await blob.text()
        if (!body) return undefined

        try {
            const data = JSON.parse(body) as {
                message?: string
                detail?: string
                error?: string
            }
            return data.message ?? data.detail ?? data.error
        } catch {
            return body.length <= 180 ? body : undefined
        }
    } catch {
        return undefined
    }
}

async function download(path: string, filename: string, type: string): Promise<void> {
    try {
        const response = await client.get<Blob>(path, { responseType: 'blob' })
        const blob = response.data instanceof Blob
            ? response.data
            : new Blob([response.data], { type })
        const contentType = String(response.headers['content-type'] ?? '').toLowerCase()
        const fileType = type.split(';')[0]
        const fileLabel = fileType === 'application/pdf' ? 'PDF' : 'CSV'

        if (blob.size === 0) {
            toast.error('The server returned an empty file. Please try again.')
            return
        }

        if (!contentType.includes(fileType)) {
            const message = await readErrorMessage(blob)
            toast.error(message ?? `The server did not return a valid ${fileLabel}. Please try again.`)
            return
        }

        const url = window.URL.createObjectURL(blob)
        const anchor = window.document.createElement('a')
        anchor.href = url
        anchor.download = filename
        anchor.style.display = 'none'
        window.document.body.appendChild(anchor)
        anchor.click()
        anchor.remove()
        window.setTimeout(() => window.URL.revokeObjectURL(url), 1000)
    } catch (error) {
        // The shared Axios interceptor already reports other failures. It intentionally
        // suppresses 403 notifications, so surface permission failures here.
        if (axios.isAxiosError(error) && error.response?.status === 403) {
            toast.error('You do not have permission to download this payslip.')
        } else if (!axios.isAxiosError(error)) {
            toast.error(error instanceof Error ? error.message : 'Unable to download the file.')
        }
    }
}

export function downloadPdf(path: string, filename: string): Promise<void> {
    return download(path, filename, 'application/pdf')
}

export function downloadCsv(path: string, filename: string): Promise<void> {
    return download(path, filename, 'text/csv')
}
