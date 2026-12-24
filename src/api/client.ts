import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuthStore } from '@/store/auth'
import type { MeResponse } from '@/types/api'

let permissionRefresh: { token: string; promise: Promise<void> } | null = null

export const client = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? '',
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000,
})

client.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem('token')

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        return config
    },
    (error) => Promise.reject(error),
)

client.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
        if (!axios.isAxiosError(error)) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'An unexpected error occurred.',
            )

            return Promise.reject(error)
        }

        const status = error.response?.status
        const responseData = error.response?.data

        let message = 'An error occurred. Please try again.'

        if (typeof responseData === 'string') {
            message = responseData
        } else if (responseData && typeof responseData === 'object') {
            const data = responseData as {
                message?: string
                error?: string
                detail?: string
            }

            message =
                data.message ??
                data.detail ??
                data.error ??
                error.message ??
                message
        } else {
            message = error.message || message
        }

        const requestUrl = error.config?.url ?? ''
        const isLoginRequest = /\/api\/auth\/login(?:\?|$)/.test(requestUrl)
        const isMeRequest = /\/api\/auth\/me(?:\?|$)/.test(requestUrl)

        if (status === 401 && !isLoginRequest) {
            // Clear both persisted and in-memory credentials. RequireAuth
            // observes the store change and redirects without a page reload.
            useAuthStore.getState().clearAuth()
        } else if (status === 403 && !isLoginRequest && !isMeRequest) {
            // A forbidden response may mean an administrator revoked a grant.
            // Refresh the authoritative identity once per token so route and
            // navigation guards stop using stale permissions without logging
            // out users who are still authenticated.
            const token = useAuthStore.getState().token
            if (token) {
                if (permissionRefresh?.token !== token) {
                    const promise = client.get<MeResponse>('/api/auth/me')
                        .then(({ data }) => {
                            if (useAuthStore.getState().token === token) {
                                useAuthStore.getState().setAuth(token, data)
                            }
                        })
                        .catch(() => undefined)
                        .finally(() => {
                            if (permissionRefresh?.promise === promise) {
                                permissionRefresh = null
                            }
                        })
                    permissionRefresh = { token, promise }
                }
                await permissionRefresh.promise
            }
        } else if (status !== 403 && !isLoginRequest) {
            toast.error(message)
        }

        return Promise.reject(error)
    },
)
